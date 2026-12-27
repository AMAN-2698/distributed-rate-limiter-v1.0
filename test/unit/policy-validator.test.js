import test from "node:test"
import assert from "node:assert/strict"

import { policyValidator } from "../../src/policies/validator.js"
const validatePolicy = policy => policyValidator(policy, "login")

//valid policies
test("should return valid policy with window in millisecond", () => {
    assert.ok(policyValidator({
        "algorithm" : "token-bucket",
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).errors.length === 0)
})



//invalide policy

//missind required fields

test("should consists every required field", () => {
    const res = policyValidator({
        algorithm:  'token-bucket',
        key: "ip",
        limit: 10
    })

    assert.ok(res.errors.every(err => err.message.includes("Window is required.")))
})

//invalid algorithms
test("should reject undefined algorithm in policy", () => {
    assert.ok(policyValidator({
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).data === null)
})

test("should reject null algorithm in policy", () => {
    assert.ok(policyValidator({
        "algorithm" : null,
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).data === null)
})

test("should reject invalid algorithm in policy", () => {
    assert.ok(policyValidator({
        "algorithm" : "ahf",
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).errors.some(error => {
        return error.message.includes('Algorithm must be a valid algorithm string.')
    }))
})


//invalid keys
test("should reject undefined key" , ( ) => {
    const res = policyValidator({
        algorithm: 'fixed-window-counte',
        limit: 10,
        window: "6h",
    })

    assert.ok(res.errors.some(error => {
        return error.message.includes('Key is required.')
    }))
})

test("should reject null key" , ( ) => {
    const res = policyValidator({
        algorithm: 'fixed-window-counte',
        key: null,
        limit: 10,
        window: "60ms",
    })

    assert.ok(res.errors.some(error => {
        return error.message.includes('Key must be a valid key string.')
    }))
})


//invalid limit
test("should reject undefined limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        key: "account",
        window: "1h"
    })

    assert.ok(res.errors.some(error => error.message.includes("Limit is required.")))
})

test("should reject null limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: null,
        key: "account",
        window: "10m"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})

test("should reject out of bound limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: Number.MAX_SAFE_INTEGER + 1,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})

test("should reject zero limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 0,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})

test("should reject negative limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: -10,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})

test("should reject decimal limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 1.2,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})

test("should reject nonsupported limit type", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: "10",
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.message.includes(`Limit must be a positive safe integer.`)))
})


//valid duration
test("should convert milliseconds to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "10ms"
    })
    assert.equal(res.data.windowMs, 10)
})

test("should convert seconds to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "20s"
    })
    assert.equal(res.data.windowMs, 20000)
})

test("should convert minutes to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "10m"
    })
    assert.equal(res.data.windowMs, 600000)
})

test("should convert hour to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "2h"
    })
    assert.equal(res.data.windowMs, 7200000)
})

test("should convert days to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 12,
        key: "account",
        window: "2d"
    })
    assert.equal(res.data.windowMs, 172800000)
})

test("should convert compound duration from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1h30m"
    })
    assert.equal(res.data.windowMs, 5400000);
});


//Invalid duration
test("should reject zeroes from window duration", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "0s"
    })
    assert.ok(res.errors.some(err => {
        return err.message.includes("Duration must be positive safe integer.")
    }))
})

test("should reject duplicate units from window", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1s1s"
    })
    assert.ok(res.errors.some(err => err.message.includes("Unit cannot be duplicate.")));
});

test("should reject malformed duration from window", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1m30xyz"
    })
    assert.ok(res.errors.some(err => err.message.includes("Duration must be valid.")));
});


test("should reject null duration" , () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: null
    })
    assert.ok(res.errors.some(err => err.message.includes('Duration cannot be null or undefined.')))
})

test("should reject undefined duration" , () => {
     const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: undefined
    })
    assert.ok(res.errors.some(err => err.message.includes("Window is required.")))
})

//valid failureMode

test("should allow valid failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: "open"
    })
    assert.equal(res.data.failureMode, 'open')
})

test("should allow undefined failureMode with closed as default value", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
    })
    assert.equal(res.data.failureMode, 'closed')
})

//invalid failureMode
test("should reject 'null' failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: null
    })
    assert.ok(res.errors.some(err => err.message.includes(`Failure mode must be either 'open' or 'closed'.`)))
})

test("should reject non-string failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: 12
    })
    assert.ok(res.errors.some(err => err.message.includes(`Failure mode must be either 'open' or 'closed'.`)))
})

test("should reject empty-string failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: ""
    })
    assert.ok(res.errors.some(err => err.message.includes(`Failure mode must be either 'open' or 'closed'.`)))
})

test("should reject invalid failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: "xyz"
    })
    assert.ok(res.errors.some(err => err.message.includes(`Failure mode must be either 'open' or 'closed'.`)))
})

//valid enabled
test("should evaluate enabled as truth when undefined", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
    })
    assert.equal(res.data.enabled, true)
})

test("should remain truth enabled as truth", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: true
    })
    assert.equal(res.data.enabled, true)
})

test("should remain falsy enabled as falsy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: false
    })
    assert.equal(res.data.enabled, false)
})

//invalid enabled
test("should reject invalid enabled value", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: "true"
    })
    assert.ok(res.errors.some(err => err.message.includes(`Enabled must be a boolean.`)))
})

test("should reject null enabled value", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: null
    })
    assert.ok(res.errors.some(err => err.message.includes(`Enabled must be a boolean.`)))
})

//unknown field
test("should reject invalid policy field only when all other fields are valid", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: true,
        name: "xyz"
    }, "login")
    assert.ok(res.errors.every(err => err.code === "UNKNOWN_PROPERTY"))
})

test("should reject invalid policy field and invalid allowed fields", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: "true",
        unknown: "unknown"
    })
    assert.ok(res.errors.some(err => err.message.includes('is an unknown field.') || err.message.includes('Enabled is invalid.')))
})

//invalid policy 
test("should reject invalid policy", () => {
    const res = policyValidator(123)
    assert.ok(res.errors.some(err => err.message.includes("Policy must be a non-null object.")))
})

test("should reject empty oject policy", () => {
    const res = policyValidator({})
    assert.ok(res.errors.some(err => err.message.includes('Policy cannot be empty')))
})

test("should reject null policy", () => {
    const res = policyValidator(null)
    assert.ok(res.errors.some(err => err.message.includes("Policy must be a non-null object.")))
})

test("should reject array policy", () => {
    const res = policyValidator([])
    assert.ok(res.errors.some(err => err.message.includes("Policy must be a non-null object.")))
})

//valid description

test("should allow description when undefined and is assigned to empty string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : undefined
    })
    assert.equal(res.data.description, "")
})

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : ""
    })
    assert.equal(res.data.description, "")
})

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : "This is description"
    })
    assert.equal(res.data.description, "This is description")
})

//invalid description

test("should reject null description", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : null
    })
    assert.ok(res.errors.some(err => err.message.includes("Description must be a string.")))
})

test("should reject numeric description", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : 123
    })
    assert.ok(res.errors.some(err => err.message.includes("Description must be a string.")))
})


//test structure of return result
test("should return data and an empty errors array for a valid policy", () => {
    const res = validatePolicy({
        algorithm: "token-bucket",
        key: "ip",
        limit: 10,
        window: "1m"
    })

    assert.ok(res.data)
    assert.deepEqual(res.errors, [])
})

test("should return null data when validation fails", () => {
    const res = validatePolicy({
        algorithm: "token-bucket",
        key: "ip",
        limit: -1,
        window: "1m"
    })

    assert.equal(res.data, null)
    assert.ok(res.errors.length > 0)
})

test("should return the expected code and path for an invalid limit", () => {
    const res = validatePolicy({
        algorithm: "token-bucket",
        key: "ip",
        limit: -1,
        window: "1m"
    })

    assert.ok(res.errors.some(error =>
        error.code === "INVALID_LIMIT" &&
        error.path === "policies.login.limit"
    ))
})

test("should return the expected code and path for an unknown property", () => {
    const res = validatePolicy({
        algorithm: "token-bucket",
        key: "ip",
        limit: 10,
        window: "1m",
        unknown: true
    })

    assert.ok(res.errors.some(error =>
        error.code === "UNKNOWN_PROPERTY" &&
        error.path === "policies.login.unknown"
    ))
})

test("should return the expected code and path for a missing required field", () => {
    const res = validatePolicy({
        key: "ip",
        limit: 10,
        window: "1m"
    })

    assert.ok(res.errors.some(error =>
        error.code === "REQUIRED_FIELD" &&
        error.path === "policies.login.algorithm"
    ))
})
