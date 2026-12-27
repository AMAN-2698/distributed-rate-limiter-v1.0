import { policyNormalizer } from "../../src/policies/normalizer.js";

import test from "node:test"
import assert from "node:assert/strict"
import { ConfigurationError } from "../../src/errors/configuration-error.js";

// --------------------------------------------------
// Valid policy normalization

test("should return map for valid policies" , () => {
    const res = policyNormalizer({
        login: {
            algorithm: 'token-bucket',
            key: "account",
            limit: 20,
            window: "60s"
        }
    })

    assert.ok(res instanceof Map)
    assert.ok(res.size , 1)

    const policy = res.get("login")

    assert.equal(policy.algorithm, 'token-bucket')
    assert.equal(policy.key, 'account')
    assert.equal(policy.limit, 20)
    assert.equal(policy.windowMs, 60000)
    assert.equal(policy.failureMode, 'closed')
    assert.equal(policy.description, '')
    assert.equal(policy.enabled, true)
}) 

test("should preserve policy names as Map keys", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        },
        global: {
            algorithm: "fixed-window-counter",
            key: "global",
            limit: 100,
            window: "1m"
        }
    })

    assert.ok(result.has("login"))
    assert.ok(result.has("global"))
})

test("should convert duration into milliseconds", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "2m"
        }
    })

    assert.equal(result.get("login").windowMs, 120000)
})

test("should apply default policy values", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        }
    })

    const policy = result.get("login")

    assert.equal(policy.failureMode, "closed")
    assert.equal(policy.enabled, true)
    assert.equal(policy.description, "")
})

test("should preserve explicitly provided optional values", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s",
            failureMode: "open",
            enabled: false,
            description: "Login rate limit"
        }
    })

    const policy = result.get("login")

    assert.equal(policy.failureMode, "open")
    assert.equal(policy.enabled, false)
    assert.equal(policy.description, "Login rate limit")
})

test("should normalize multiple valid policies", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        },
        global: {
            algorithm: "fixed-window-counter",
            key: "global",
            limit: 100,
            window: "1m"
        }
    })

    assert.equal(result.size, 2)
    assert.ok(result.has("login"))
    assert.ok(result.has("global"))
})

test("should preserve policy insertion order", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        },
        global: {
            algorithm: "fixed-window-counter",
            key: "global",
            limit: 100,
            window: "1m"
        }
    })

    assert.deepEqual(
        [...result.keys()],
        ["login", "global"]
    )
})

// --------------------------------------------------
// Top-level input validation
// --------------------------------------------------

test("should reject empty policies object" , () => {

    assert.throws(() => policyNormalizer({}), ConfigurationError)
}) 

test("should reject invlid policies", () => {
    
    assert.throws( () => policyNormalizer({
            login : {
                algorithm: 'token-bucket',
                limit: 0,
                key: "account",
                window: "10s"
            },
            global : {
                algorithm: 'token-bucket',
                limit: 10,
                key: "account",
                window: "10s",
                name: "aman"
            }
        }),
        (res) =>  {
            assert.ok(res instanceof ConfigurationError)
            assert.ok(res.errors.length > 1)
            assert.ok(res.errors.some(er => (
                er.code === 'INVALID_LIMIT' || er.code === 'UNKNOWN_PROPERTY'
            )))
            assert.ok(res.errors.some(er => er.path.startsWith('policies.login')))
            assert.ok(res.errors.some(er => er.path.startsWith('policies.global')))
            return true
    })
}) 

test("should reject null policies", () => {
    assert.throws(
        () => policyNormalizer(null),
        ConfigurationError
    )
})

test("should reject undefined policies", () => {
    assert.throws(
        () => policyNormalizer(undefined),
        ConfigurationError
    )
})

test("should reject primitive policies", () => {
    assert.throws(
        () => policyNormalizer("invalid"),
        ConfigurationError
    )

    assert.throws(
        () => policyNormalizer(123),
        ConfigurationError
    )
})

test("should reject an array as policies", () => {
    assert.throws(
        () => policyNormalizer([]),
        ConfigurationError
    )
})

test("should reject Date objects as policies", () => {
    assert.throws(
        () => policyNormalizer(new Date()),
        ConfigurationError
    )
})

test("should reject Map objects as policies", () => {
    assert.throws(
        () => policyNormalizer(new Map()),
        ConfigurationError
    )
})

test("should reject Set objects as policies", () => {
    assert.throws(
        () => policyNormalizer(new Set()),
        ConfigurationError
    )
})

test("should reject objects with a non-standard prototype", () => {
    const policies = Object.create(null)
    policies.login = {
        algorithm: "token-bucket",
        key: "account",
        limit: 20,
        window: "60s"
    }

    assert.throws(
        () => policyNormalizer(policies),
        ConfigurationError
    )
})

// --------------------------------------------------
// Individual policy validation
// --------------------------------------------------

test("should reject invalid policy configuration", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "invalid",
                key: "account",
                limit: 20,
                window: "60s"
            }
        }),
        ConfigurationError
    )
})

test("should reject zero limit", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "token-bucket",
                key: "account",
                limit: 0,
                window: "60s"
            }
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "INVALID_LIMIT"
                )
            )

            return true
        }
    )
})

test("should reject unknown policy properties", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "token-bucket",
                key: "account",
                limit: 20,
                window: "60s",
                name: "login"
            }
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(
                err.errors.some(error =>
                    error.code === "UNKNOWN_PROPERTY"
                )
            )

            return true
        }
    )
})

// --------------------------------------------------
// Error aggregation
// --------------------------------------------------

test("should aggregate errors from multiple invalid policies", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "invalid",
                key: "account",
                limit: 0,
                window: "60s"
            },
            global: {
                algorithm: "invalid",
                key: "invalid",
                limit: -1,
                window: "invalid"
            }
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            assert.ok(err.errors.length > 1)

            assert.ok(
                err.errors.some(error =>
                    error.path.startsWith("policies.login")
                )
            )

            assert.ok(
                err.errors.some(error =>
                    error.path.startsWith("policies.global")
                )
            )

            return true
        }
    )
})

test("should include structured validation errors", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "invalid",
                key: "account",
                limit: 0,
                window: "60s"
            }
        }),
        (err) => {
            assert.ok(err instanceof ConfigurationError)

            for (const error of err.errors) {
                assert.equal(typeof error.path, "string")
                assert.equal(typeof error.code, "string")
                assert.equal(typeof error.message, "string")
            }

            return true
        }
    )
})

// --------------------------------------------------
// Immutability
// --------------------------------------------------

test("should freeze normalized policy objects", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        }
    })

    assert.ok(Object.isFrozen(result.get("login")))
})

test("should prevent modification of normalized policy properties", () => {
    const result = policyNormalizer({
        login: {
            algorithm: "token-bucket",
            key: "account",
            limit: 20,
            window: "60s"
        }
    })

    const policy = result.get("login")

    assert.throws(() => {
        policy.limit = 500
    }, TypeError)

    assert.equal(policy.limit, 20)
})

// --------------------------------------------------
// No partial result
// --------------------------------------------------

test("should throw instead of returning partially normalized policies", () => {
    assert.throws(
        () => policyNormalizer({
            login: {
                algorithm: "token-bucket",
                key: "account",
                limit: 20,
                window: "60s"
            },
            invalid: {
                algorithm: "invalid",
                key: "account",
                limit: 20,
                window: "60s"
            }
        }),
        ConfigurationError
    )
})
