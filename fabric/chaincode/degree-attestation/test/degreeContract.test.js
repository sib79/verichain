'use strict';

const { expect } = require('chai');
const sinon = require('sinon');

const DegreeContract = require('../lib/degreeContract');

// SHA-256 hex of the string "canonical-degree-1" (64 lowercase hex chars).
const HASH_A = 'a'.repeat(64);
const HASH_B = 'b'.repeat(64);

/**
 * Builds a fake transaction context with an in-memory world state, a stub that
 * mimics the subset of the shim API used by the contract, and a configurable
 * client identity (MSP + role attribute).
 */
function makeCtx({ mspId = 'Univ1MSP', role = 'registrar', id = 'x509::CN=registrar1' } = {}) {
    const state = new Map();
    const events = {};

    const stub = {
        createCompositeKey: (objectType, attrs) => `${objectType}\u0000${attrs.join('\u0000')}\u0000`,
        splitCompositeKey: (key) => {
            const parts = key.split('\u0000').filter((p) => p !== '');
            return { objectType: parts[0], attributes: parts.slice(1) };
        },
        getState: async (key) => state.get(key) || Buffer.from(''),
        putState: async (key, value) => { state.set(key, Buffer.from(value)); },
        getTransient: () => new Map(),
        setEvent: (name, payload) => { events[name] = payload.toString(); },
        getTxTimestamp: () => ({ seconds: 1750000000, nanos: 0 }),
        getStateByPartialCompositeKey: async (objectType, attrs) => {
            const prefix = `${objectType}\u0000${attrs.join('\u0000')}\u0000`;
            const matches = [...state.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k }));
            let i = 0;
            return {
                next: async () => (i < matches.length
                    ? { value: matches[i++], done: false }
                    : { done: true }),
                close: async () => {},
            };
        },
        getHistoryForKey: async () => {
            let i = 0;
            const items = [{
                txId: 'tx1',
                timestamp: { seconds: 1750000000, nanos: 0 },
                isDelete: false,
                value: state.get(`${'degree'}\u0000DEG-1\u0000`),
            }];
            return {
                next: async () => (i < items.length
                    ? { value: items[i++], done: false }
                    : { done: true }),
                close: async () => {},
            };
        },
    };

    const clientIdentity = {
        getMSPID: () => mspId,
        getID: () => id,
        getAttributeValue: (attr) => (attr === 'degree.role' ? role : null),
    };

    return { stub, clientIdentity, _events: events, _state: state };
}

describe('DegreeContract', () => {
    let contract;

    beforeEach(() => {
        contract = new DegreeContract();
    });

    afterEach(() => sinon.restore());

    it('issues a degree as a university registrar and emits DegreeIssued', async () => {
        const ctx = makeCtx({ mspId: 'Univ1MSP', role: 'registrar' });
        const json = await contract.issueDegree(ctx, 'DEG-1', 'student-alice', HASH_A, 'commit-1', '{"field":"CS"}');
        const rec = JSON.parse(json);
        expect(rec.status).to.equal('ACTIVE');
        expect(rec.issuerMSP).to.equal('Univ1MSP');
        expect(ctx._events.DegreeIssued).to.be.a('string');
    });

    it('rejects issuance from an employer org (access denied)', async () => {
        const ctx = makeCtx({ mspId: 'Emp1MSP', role: 'verifier' });
        try {
            await contract.issueDegree(ctx, 'DEG-X', 'student-bob', HASH_A, 'commit', '{}');
            throw new Error('should have thrown');
        } catch (err) {
            expect(err.message).to.match(/AccessDenied/);
        }
    });

    it('rejects metadata containing PII', async () => {
        const ctx = makeCtx({ mspId: 'Univ1MSP', role: 'registrar' });
        try {
            await contract.issueDegree(ctx, 'DEG-2', 's', HASH_A, 'c', '{"email":"a@b.com"}');
            throw new Error('should have thrown');
        } catch (err) {
            expect(err.message).to.match(/PII/);
        }
    });

    it('verifies a matching hash as VERIFIED for an employer', async () => {
        const issueCtx = makeCtx({ mspId: 'Univ1MSP', role: 'registrar' });
        await contract.issueDegree(issueCtx, 'DEG-1', 'student-alice', HASH_A, 'commit-1', '{}');

        // Reuse the same backing state map for the employer query.
        const empCtx = makeCtx({ mspId: 'Emp1MSP', role: 'verifier' });
        empCtx._state.clear();
        issueCtx._state.forEach((v, k) => empCtx._state.set(k, v));
        empCtx.stub.getState = async (key) => empCtx._state.get(key) || Buffer.from('');

        const verdict = JSON.parse(await contract.verifyDegree(empCtx, 'DEG-1', HASH_A));
        expect(verdict.verdict).to.equal('VERIFIED');
        expect(verdict.hashMatch).to.equal(true);

        const bad = JSON.parse(await contract.verifyDegree(empCtx, 'DEG-1', HASH_B));
        expect(bad.verdict).to.equal('INVALID');
    });

    it('revokes only by the issuing university and blocks other universities', async () => {
        const ctx = makeCtx({ mspId: 'Univ1MSP', role: 'registrar' });
        await contract.issueDegree(ctx, 'DEG-1', 'student-alice', HASH_A, 'commit-1', '{}');

        const otherUniv = makeCtx({ mspId: 'Univ2MSP', role: 'registrar' });
        otherUniv._state.clear();
        ctx._state.forEach((v, k) => otherUniv._state.set(k, v));
        otherUniv.stub.getState = async (key) => otherUniv._state.get(key) || Buffer.from('');
        try {
            await contract.revokeDegree(otherUniv, 'DEG-1', 'fraud');
            throw new Error('should have thrown');
        } catch (err) {
            expect(err.message).to.match(/AccessDenied/);
        }

        const rec = JSON.parse(await contract.revokeDegree(ctx, 'DEG-1', 'issued in error'));
        expect(rec.status).to.equal('REVOKED');
        expect(ctx._events.DegreeRevoked).to.be.a('string');
    });
});
