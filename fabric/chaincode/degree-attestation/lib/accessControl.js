'use strict';

/**
 * AccessControl — reusable RBAC module guarding every privileged chaincode call.
 *
 * Authorization is layered:
 *   1. MSP membership   -> ctx.clientIdentity.getMSPID()   (which organization)
 *   2. Role attribute   -> cid attribute "degree.role"     (registrar|admin|verifier|student)
 *   3. OU (fallback)    -> X.509 OU embedded by Fabric CA   (admin|client|peer)
 *
 * The "degree.role" attribute is injected by the org's Fabric CA at registration time
 * (e.g. `fabric-ca-client register --id.attrs 'degree.role=registrar:ecert'`). Because it
 * is marked `:ecert`, it is embedded in the signing certificate and is therefore visible to
 * chaincode through the Client Identity (cid) library on every transaction.
 */

// Canonical role names carried in the "degree.role" cid attribute.
const ROLES = {
    REGISTRAR: 'registrar', // university staff allowed to issue/revoke
    ADMIN: 'admin',         // platform/university admin: revoke + governance
    VERIFIER: 'verifier',   // employer staff allowed to verify/query
    STUDENT: 'student',     // credential holder: query own degrees
};

// MSP IDs that are recognised as degree-issuing universities.
const ISSUER_MSPS = ['Univ1MSP', 'Univ2MSP'];

// MSP IDs that are recognised as verifying employers.
const VERIFIER_MSPS = ['Emp1MSP', 'Emp2MSP'];

const ATTR_ROLE = 'degree.role';

class AccessControl {
    /**
     * Returns the caller's role, resolving the explicit cid attribute first and
     * falling back to the X.509 OU when the attribute is absent.
     */
    static getRole(ctx) {
        const attr = ctx.clientIdentity.getAttributeValue(ATTR_ROLE);
        if (attr) {
            return attr;
        }
        // Fallback: map the certificate OU onto a coarse role.
        const ou = ctx.clientIdentity.getAttributeValue('hf.Type'); // client | peer | orderer | admin
        if (ou === 'admin') {
            return ROLES.ADMIN;
        }
        return ou || 'unknown';
    }

    static getMSP(ctx) {
        return ctx.clientIdentity.getMSPID();
    }

    /** True when the caller belongs to a recognised issuing university. */
    static isIssuerOrg(ctx) {
        return ISSUER_MSPS.includes(ctx.clientIdentity.getMSPID());
    }

    /** True when the caller belongs to a recognised verifying employer. */
    static isVerifierOrg(ctx) {
        return VERIFIER_MSPS.includes(ctx.clientIdentity.getMSPID());
    }

    /**
     * Guard for issuance: caller must be in a university MSP AND hold the
     * registrar (or admin) role. Throws on failure.
     */
    static assertCanIssue(ctx) {
        if (!this.isIssuerOrg(ctx)) {
            throw new Error(
                `AccessDenied: MSP '${this.getMSP(ctx)}' is not an authorized issuing university`
            );
        }
        const role = this.getRole(ctx);
        if (role !== ROLES.REGISTRAR && role !== ROLES.ADMIN) {
            throw new Error(
                `AccessDenied: role '${role}' cannot issue degrees (requires registrar or admin)`
            );
        }
    }

    /**
     * Guard for revocation: the caller must belong to the SAME university MSP that
     * issued the degree (registrar/admin), enforcing issuer-only revocation.
     */
    static assertCanRevoke(ctx, record) {
        if (!this.isIssuerOrg(ctx)) {
            throw new Error(
                `AccessDenied: MSP '${this.getMSP(ctx)}' is not an authorized issuing university`
            );
        }
        const role = this.getRole(ctx);
        if (role !== ROLES.REGISTRAR && role !== ROLES.ADMIN) {
            throw new Error(
                `AccessDenied: role '${role}' cannot revoke degrees (requires registrar or admin)`
            );
        }
        if (this.getMSP(ctx) !== record.issuerMSP) {
            throw new Error(
                `AccessDenied: '${this.getMSP(ctx)}' cannot revoke a degree issued by '${record.issuerMSP}'`
            );
        }
    }

    /**
     * Guard for verification/query: employers, universities, and the holding
     * student may all read. Effectively any enrolled identity on the channel,
     * but we keep an explicit allow-list of orgs for clarity and future tightening.
     */
    static assertCanVerify(ctx) {
        const msp = this.getMSP(ctx);
        if (!this.isIssuerOrg(ctx) && !this.isVerifierOrg(ctx)) {
            throw new Error(
                `AccessDenied: MSP '${msp}' is not permitted to verify degrees`
            );
        }
    }

    /**
     * Guard for a student reading their own degrees: caller must hold the student
     * role and the requested studentId must match the caller's own identity ref.
     */
    static assertSelfStudent(ctx, studentId) {
        const role = this.getRole(ctx);
        if (role !== ROLES.STUDENT) {
            throw new Error(`AccessDenied: role '${role}' is not a student`);
        }
        const callerId = ctx.clientIdentity.getID();
        if (studentId !== callerId) {
            throw new Error('AccessDenied: students may only read their own degrees');
        }
    }
}

AccessControl.ROLES = ROLES;
AccessControl.ISSUER_MSPS = ISSUER_MSPS;
AccessControl.VERIFIER_MSPS = VERIFIER_MSPS;
AccessControl.ATTR_ROLE = ATTR_ROLE;

module.exports = AccessControl;
