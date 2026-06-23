'use strict';

/**
 * Deterministic helpers. NONE of these use Date.now(), Math.random(), or any other
 * non-deterministic source — every endorsing peer must compute identical results or
 * the transaction will fail MVCC/endorsement validation.
 */

/**
 * Returns the transaction timestamp as an ISO-8601 string.
 * Derived from the orderer-independent, client-supplied tx proposal timestamp,
 * which is identical across all endorsers for a given transaction.
 */
function txTimestampISO(ctx) {
    const ts = ctx.stub.getTxTimestamp();
    // ts.seconds may be a protobuf Long (with toNumber) or a plain number depending on shim version.
    const seconds = typeof ts.seconds === 'object' && ts.seconds !== null && typeof ts.seconds.toNumber === 'function'
        ? ts.seconds.toNumber()
        : Number(ts.seconds);
    const millis = seconds * 1000 + Math.floor((ts.nanos || 0) / 1000000);
    return new Date(millis).toISOString();
}

/** Throws if value is null/undefined/empty-string. */
function requireField(value, name) {
    if (value === undefined || value === null || String(value).trim() === '') {
        throw new Error(`ValidationError: '${name}' is required`);
    }
    return String(value);
}

/** Validates a lowercase hex SHA-256 digest (64 hex chars). */
function requireSha256Hex(value, name) {
    const v = requireField(value, name);
    if (!/^[0-9a-f]{64}$/.test(v)) {
        throw new Error(`ValidationError: '${name}' must be a 64-char lowercase hex SHA-256 digest`);
    }
    return v;
}

/** Safely parses a JSON string argument, throwing a clean error on failure. */
function parseJSON(value, name) {
    try {
        return JSON.parse(value);
    } catch (err) {
        throw new Error(`ValidationError: '${name}' must be valid JSON (${err.message})`);
    }
}

/**
 * Reject obvious PII keys to keep the ledger privacy-safe. The world state must
 * only carry non-identifying degree metadata (programme, field, conferral date).
 */
const FORBIDDEN_PII_KEYS = ['name', 'fullname', 'email', 'phone', 'dob', 'dateofbirth', 'nationalid', 'ssn', 'address'];

function assertNoPII(obj, name) {
    if (obj === null || typeof obj !== 'object') {
        return;
    }
    for (const key of Object.keys(obj)) {
        if (FORBIDDEN_PII_KEYS.includes(key.toLowerCase())) {
            throw new Error(`ValidationError: '${name}' must not contain PII field '${key}' (keep PII off-chain)`);
        }
    }
}

module.exports = {
    txTimestampISO,
    requireField,
    requireSha256Hex,
    parseJSON,
    assertNoPII,
    FORBIDDEN_PII_KEYS,
};
