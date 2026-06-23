'use strict';

const { Contract } = require('fabric-contract-api');
const AccessControl = require('./accessControl');
const {
    txTimestampISO,
    requireField,
    requireSha256Hex,
    parseJSON,
    assertNoPII,
} = require('./utils');

// Object type prefixes used to build composite keys in the world state.
const DEGREE_DOCTYPE = 'degree';
const IDX_STUDENT = 'student~degree';   // student-id  -> degree-id
const IDX_ISSUER = 'issuer~degree';     // issuer-msp  -> degree-id

// Private Data Collection shared only between the issuing universities (defined in
// collections_config.json). Holds issuer-sensitive metadata that must NOT reach
// employer/verifier peers. Supplied at issuance time via the transient field.
const COLLECTION_PRIVATE = 'degreePrivateDetails';

const STATUS = {
    ACTIVE: 'ACTIVE',
    REVOKED: 'REVOKED',
};

const EVENTS = {
    ISSUED: 'DegreeIssued',
    REVOKED: 'DegreeRevoked',
};

/**
 * DegreeContract — issuance, verification, history, and revocation for the
 * Degree Attestation System. Stores cryptographic commitments + minimal,
 * non-PII metadata only. PII is held off-chain by the issuing university.
 */
class DegreeContract extends Contract {
    constructor() {
        // Namespacing the contract makes multi-contract invocation explicit
        // (e.g. degree-attestation:DegreeContract:issueDegree).
        super('DegreeContract');
    }

    // ---------------------------------------------------------------------
    // Internal helpers
    // ---------------------------------------------------------------------

    _degreeKey(ctx, degreeId) {
        return ctx.stub.createCompositeKey(DEGREE_DOCTYPE, [degreeId]);
    }

    async _readDegree(ctx, degreeId) {
        const key = this._degreeKey(ctx, degreeId);
        const bytes = await ctx.stub.getState(key);
        if (!bytes || bytes.length === 0) {
            throw new Error(`NotFound: degree '${degreeId}' does not exist`);
        }
        return JSON.parse(bytes.toString());
    }

    // ---------------------------------------------------------------------
    // Issuance
    // ---------------------------------------------------------------------

    /**
     * issueDegree — create an immutable degree record.
     *
     * @param {string} degreeId      caller-supplied unique id (e.g. "DEG-UNIV1-2026-0001")
     * @param {string} studentId     opaque holder identity ref (Fabric client ID or hashed student no.)
     * @param {string} degreeHash    SHA-256 hex of the canonical off-chain credential JSON
     * @param {string} commitment    salted commitment enabling selective disclosure
     * @param {string} metadataJSON  JSON string of non-PII metadata (programme, field, conferralDate)
     * @returns {string} JSON of the stored degree record
     */
    async issueDegree(ctx, degreeId, studentId, degreeHash, commitment, metadataJSON) {
        AccessControl.assertCanIssue(ctx);

        degreeId = requireField(degreeId, 'degreeId');
        studentId = requireField(studentId, 'studentId');
        degreeHash = requireSha256Hex(degreeHash, 'degreeHash');
        commitment = requireField(commitment, 'commitment');
        const metadata = metadataJSON ? parseJSON(metadataJSON, 'metadataJSON') : {};
        assertNoPII(metadata, 'metadataJSON');

        const key = this._degreeKey(ctx, degreeId);
        const existing = await ctx.stub.getState(key);
        if (existing && existing.length > 0) {
            throw new Error(`Conflict: degree '${degreeId}' already exists`);
        }

        const now = txTimestampISO(ctx);
        const record = {
            docType: DEGREE_DOCTYPE,
            degreeId,
            studentId,
            degreeHash,
            commitment,
            metadata,
            issuerMSP: AccessControl.getMSP(ctx),
            issuerId: ctx.clientIdentity.getID(),
            status: STATUS.ACTIVE,
            issuedAt: now,
            updatedAt: now,
            revocation: null,
        };

        await ctx.stub.putState(key, Buffer.from(JSON.stringify(record)));

        // Secondary composite-key indexes for range queries (work on LevelDB and CouchDB).
        await ctx.stub.putState(
            ctx.stub.createCompositeKey(IDX_STUDENT, [studentId, degreeId]),
            Buffer.from('\u0000')
        );
        await ctx.stub.putState(
            ctx.stub.createCompositeKey(IDX_ISSUER, [record.issuerMSP, degreeId]),
            Buffer.from('\u0000')
        );

        // Optional issuer-private metadata passed via transient data (never via args,
        // so it is never written to the public world state or the block payload args).
        const transient = ctx.stub.getTransient();
        if (transient && transient.has('private')) {
            const privateBytes = transient.get('private');
            const privateData = parseJSON(privateBytes.toString(), 'transient.private');
            assertNoPII(privateData, 'transient.private');
            privateData.degreeId = degreeId;
            await ctx.stub.putPrivateData(
                COLLECTION_PRIVATE,
                degreeId,
                Buffer.from(JSON.stringify(privateData))
            );
        }

        ctx.stub.setEvent(
            EVENTS.ISSUED,
            Buffer.from(JSON.stringify({
                degreeId,
                studentId,
                issuerMSP: record.issuerMSP,
                degreeHash,
                issuedAt: now,
            }))
        );

        return JSON.stringify(record);
    }

    /**
     * getDegreePrivateDetails — read issuer-sensitive metadata from the private
     * data collection. Restricted to issuing universities; employer peers do not
     * hold this collection and cannot read it.
     */
    async getDegreePrivateDetails(ctx, degreeId) {
        if (!AccessControl.isIssuerOrg(ctx)) {
            throw new Error(
                `AccessDenied: MSP '${AccessControl.getMSP(ctx)}' cannot read private degree details`
            );
        }
        degreeId = requireField(degreeId, 'degreeId');
        const bytes = await ctx.stub.getPrivateData(COLLECTION_PRIVATE, degreeId);
        if (!bytes || bytes.length === 0) {
            throw new Error(`NotFound: no private details for degree '${degreeId}'`);
        }
        return bytes.toString();
    }

    // ---------------------------------------------------------------------
    // Verification / queries (read-only)
    // ---------------------------------------------------------------------

    /**
     * verifyDegree — compare a presented hash against the on-chain record and
     * report status. Read-only; ideal for employer evaluateTransaction calls.
     * @returns {string} JSON verdict
     */
    async verifyDegree(ctx, degreeId, presentedHash) {
        AccessControl.assertCanVerify(ctx);
        degreeId = requireField(degreeId, 'degreeId');
        presentedHash = requireSha256Hex(presentedHash, 'presentedHash');

        const key = this._degreeKey(ctx, degreeId);
        const bytes = await ctx.stub.getState(key);
        if (!bytes || bytes.length === 0) {
            return JSON.stringify({
                degreeId,
                exists: false,
                hashMatch: false,
                statusActive: false,
                verdict: 'NOT_FOUND',
            });
        }

        const record = JSON.parse(bytes.toString());
        const hashMatch = record.degreeHash === presentedHash;
        const statusActive = record.status === STATUS.ACTIVE;
        let verdict = 'INVALID';
        if (hashMatch && statusActive) {
            verdict = 'VERIFIED';
        } else if (hashMatch && !statusActive) {
            verdict = 'REVOKED';
        }

        return JSON.stringify({
            degreeId,
            exists: true,
            hashMatch,
            statusActive,
            status: record.status,
            issuerMSP: record.issuerMSP,
            issuedAt: record.issuedAt,
            metadata: record.metadata,
            verdict,
        });
    }

    /**
     * queryDegree — return the full on-chain degree record (read-only).
     */
    async queryDegree(ctx, degreeId) {
        AccessControl.assertCanVerify(ctx);
        degreeId = requireField(degreeId, 'degreeId');
        const record = await this._readDegree(ctx, degreeId);
        return JSON.stringify(record);
    }

    /**
     * degreeExists — lightweight existence check (read-only).
     * @returns {string} "true" | "false"
     */
    async degreeExists(ctx, degreeId) {
        degreeId = requireField(degreeId, 'degreeId');
        const bytes = await ctx.stub.getState(this._degreeKey(ctx, degreeId));
        return JSON.stringify(Boolean(bytes && bytes.length > 0));
    }

    /**
     * getDegreeHistory — full immutable provenance for a degree using
     * GetHistoryForKey: every transaction that touched the key, in order.
     * @returns {string} JSON array of { txId, timestamp, isDelete, value }
     */
    async getDegreeHistory(ctx, degreeId) {
        AccessControl.assertCanVerify(ctx);
        degreeId = requireField(degreeId, 'degreeId');
        const key = this._degreeKey(ctx, degreeId);

        const iterator = await ctx.stub.getHistoryForKey(key);
        const history = [];
        try {
            let res = await iterator.next();
            while (!res.done) {
                const item = res.value;
                let value = null;
                if (item.value && item.value.length > 0) {
                    try {
                        value = JSON.parse(item.value.toString());
                    } catch (e) {
                        value = item.value.toString();
                    }
                }
                history.push({
                    txId: item.txId,
                    timestamp: this._historyTimestampISO(item.timestamp),
                    isDelete: item.isDelete,
                    value,
                });
                res = await iterator.next();
            }
        } finally {
            await iterator.close();
        }
        return JSON.stringify(history);
    }

    _historyTimestampISO(ts) {
        if (!ts) {
            return null;
        }
        const seconds = typeof ts.seconds === 'object' && ts.seconds !== null && typeof ts.seconds.toNumber === 'function'
            ? ts.seconds.toNumber()
            : Number(ts.seconds);
        return new Date(seconds * 1000 + Math.floor((ts.nanos || 0) / 1000000)).toISOString();
    }

    /**
     * getDegreesByStudent — list degree ids issued to a student via the
     * student~degree composite-key index (range query, works on any state DB).
     * Students may only query their own ids; issuers/verifiers may query any.
     */
    async getDegreesByStudent(ctx, studentId) {
        studentId = requireField(studentId, 'studentId');
        const role = AccessControl.getRole(ctx);
        if (role === AccessControl.ROLES.STUDENT) {
            AccessControl.assertSelfStudent(ctx, studentId);
        } else {
            AccessControl.assertCanVerify(ctx);
        }

        const iterator = await ctx.stub.getStateByPartialCompositeKey(IDX_STUDENT, [studentId]);
        const results = [];
        try {
            let res = await iterator.next();
            while (!res.done) {
                const { attributes } = ctx.stub.splitCompositeKey(res.value.key);
                results.push(attributes[1]); // degreeId
                res = await iterator.next();
            }
        } finally {
            await iterator.close();
        }
        return JSON.stringify(results);
    }

    // ---------------------------------------------------------------------
    // Revocation
    // ---------------------------------------------------------------------

    /**
     * revokeDegree — transition a degree to REVOKED. Only the issuing university
     * (registrar/admin) may revoke. The reason is stored as plain text, so callers
     * must pass a non-PII reason string.
     * @returns {string} JSON of the updated record
     */
    async revokeDegree(ctx, degreeId, reason) {
        degreeId = requireField(degreeId, 'degreeId');
        reason = requireField(reason, 'reason');

        const record = await this._readDegree(ctx, degreeId);
        AccessControl.assertCanRevoke(ctx, record);

        if (record.status === STATUS.REVOKED) {
            throw new Error(`Conflict: degree '${degreeId}' is already revoked`);
        }

        const now = txTimestampISO(ctx);
        record.status = STATUS.REVOKED;
        record.updatedAt = now;
        record.revocation = {
            reason,
            revokedBy: ctx.clientIdentity.getID(),
            revokedByMSP: AccessControl.getMSP(ctx),
            revokedAt: now,
        };

        await ctx.stub.putState(
            this._degreeKey(ctx, degreeId),
            Buffer.from(JSON.stringify(record))
        );

        ctx.stub.setEvent(
            EVENTS.REVOKED,
            Buffer.from(JSON.stringify({
                degreeId,
                issuerMSP: record.issuerMSP,
                revokedByMSP: record.revocation.revokedByMSP,
                revokedAt: now,
            }))
        );

        return JSON.stringify(record);
    }

    // ---------------------------------------------------------------------
    // Identity introspection (useful for the access-denied demo)
    // ---------------------------------------------------------------------

    /**
     * whoAmI — returns the caller's MSP, resolved role, and identity id.
     * Read-only; handy for debugging RBAC and demonstrating cid attributes.
     */
    async whoAmI(ctx) {
        return JSON.stringify({
            mspId: AccessControl.getMSP(ctx),
            role: AccessControl.getRole(ctx),
            id: ctx.clientIdentity.getID(),
            isIssuerOrg: AccessControl.isIssuerOrg(ctx),
            isVerifierOrg: AccessControl.isVerifierOrg(ctx),
        });
    }
}

module.exports = DegreeContract;
