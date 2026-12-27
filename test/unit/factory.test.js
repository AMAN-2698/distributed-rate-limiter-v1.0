
import test from "node:test"
import assert from "node:assert/strict"

import { createRateLimiter } from "../../src/core/factory.js"
import { RateLimiter } from "../../src/core/rate-limiter.js"
import { ConfigurationError } from "../../src/errors/configuration-error.js"

// Mock storage adapter
const validStorage = {
    async consume(request) {
        return {
            allowed: true,
            remaining: 9
        }
    }
}

// Valid policies
const validPolicies = {
    login: {
        algorithm: "token-bucket",
        key: "account",
        limit: 10,
        window: "60s"
    }
}

// --------------------------------------------------
// Valid configuration
// --------------------------------------------------

test("should return a RateLimiter instance for valid configuration", () => {
    const limiter = createRateLimiter({
        storage: validStorage,
        policies: validPolicies
    })

    assert.ok(limiter instanceof RateLimiter)
})

// --------------------------------------------------
// Root configuration validation
// --------------------------------------------------

test("should reject null configuration", () => {
    assert.throws(
        () => createRateLimiter(null),
        ConfigurationError
    )
})

test("should reject undefined configuration", () => {
    assert.throws(
        () => createRateLimiter(undefined),
        ConfigurationError
    )
})

test("should reject primitive configuration", () => {
    assert.throws(
        () => createRateLimiter("invalid"),
        ConfigurationError
    )
})

test("should reject array configuration", () => {
    assert.throws(
        () => createRateLimiter([]),
        ConfigurationError
    )
})

test("should reject configuration with non-standard prototype", () => {
    assert.throws(
        () => createRateLimiter(new Date()),
        ConfigurationError
    )
})

test("should reject empty configuration object", () => {
    assert.throws(
        () => createRateLimiter({}),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.equal(
                err.errors[0].code,
                "EMPTY_CONFIG"
            )

            return true
        }
    )
})

// --------------------------------------------------
// Unknown properties
// --------------------------------------------------

test("should reject unknown root properties", () => {
    assert.throws(
        () => createRateLimiter({
            storage: validStorage,
            policies: validPolicies,
            timeout: 5000
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "UNKNOWN_PROPERTY" &&
                    error.path === "config.timeout"
                )
            )

            return true
        }
    )
})

// --------------------------------------------------
// Storage validation
// --------------------------------------------------

test("should reject missing storage", () => {
    assert.throws(
        () => createRateLimiter({
            policies: validPolicies
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "REQUIRED_FIELD" &&
                    error.path === "config.storage"
                )
            )

            return true
        }
    )
})

test("should reject null storage", () => {
    assert.throws(
        () => createRateLimiter({
            storage: null,
            policies: validPolicies
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "INVALID_STORAGE"
                )
            )

            return true
        }
    )
})

test("should reject storage without consume method", () => {
    assert.throws(
        () => createRateLimiter({
            storage: {},
            policies: validPolicies
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "INVALID_STORAGE"
                )
            )

            return true
        }
    )
})

test("should reject storage with non-function consume property", () => {
    assert.throws(
        () => createRateLimiter({
            storage: {
                consume: true
            },
            policies: validPolicies
        }),
        ConfigurationError
    )
})

// --------------------------------------------------
// Policy validation
// --------------------------------------------------

test("should reject missing policies", () => {
    assert.throws(
        () => createRateLimiter({
            storage: validStorage
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "REQUIRED_FIELD" &&
                    error.path === "config.policies"
                )
            )

            return true
        }
    )
})

test("should reject invalid policies", () => {
    assert.throws(
        () => createRateLimiter({
            storage: validStorage,
            policies: {
                login: {
                    algorithm: "invalid",
                    key: "account",
                    limit: 10,
                    window: "60s"
                }
            }
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "INVALID_ALGORITHM"
                )
            )

            return true
        }
    )
})

// --------------------------------------------------
// Error aggregation
// --------------------------------------------------

test("should aggregate independent root and storage errors", () => {
    assert.throws(
        () => createRateLimiter({
            storage: {},
            policies: validPolicies,
            timeout: 5000
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "INVALID_STORAGE"
                )
            )

            assert.ok(
                err.errors.some(error =>
                    error.code === "UNKNOWN_PROPERTY"
                )
            )

            return true
        }
    )
})
