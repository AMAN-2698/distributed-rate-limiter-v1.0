import test from "node:test"
import assert from "node:assert/strict"

import { policyValidator } from "../../src/policies/validator.js"

//valid policies
test("should return valid policy with window in millisecond", () => {
    assert.deepStrictEqual(policyValidator({
        "algorithm" : "token-bucket",
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }), {
        "algorithm": "token-bucket",
        "key" : "ip",
        "windowMs" : 60000,
        "limit" : 10,
        "enabled" : true,
        "description" : "",
        "failureMode" : "closed"
    })
})



//invalide policy

//missind required fields

test("should consists every required field", () => {
    const res = policyValidator({
        algorithm:  'token-bucket',
        key: "ip",
        limit: 10
    })

    assert.ok(res.errors.every(err => err.includes("Window is required.")))
})

//invalid algorithms
test("should reject undefined algorithm in policy", () => {
    assert.ok(policyValidator({
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).errors.length > 0)
})

test("should reject null algorithm in policy", () => {
    assert.ok(policyValidator({
        "algorithm" : null,
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).errors.length > 0)
})

test("should reject invalid algorithm in policy", () => {
    assert.ok(policyValidator({
        "algorithm" : "ahf",
        "key" : "ip",
        "limit" : 10,
        "window": "1m",
    }).errors.some(error => {
        return error.includes('Algorithm must be a valid algorithm string.')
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
        return error.includes('Key is required.')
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
        return error.includes('Key must be a valid key string.')
    }))
})


//invalid limit
test("should reject undefined limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        key: "account",
        window: "1h"
    })

    assert.ok(res.errors.some(error => error.includes('is required.')))
})

test("should reject null limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: null,
        key: "account",
        window: "10m"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})

test("should reject out of bound limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: Number.MAX_SAFE_INTEGER + 1,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})

test("should reject zero limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 0,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})

test("should reject negative limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: -10,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})

test("should reject decimal limit", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 1.2,
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})

test("should reject nonsupported limit type", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: "10",
        key: "account",
        window: "10s"
    })

    assert.ok(res.errors.some(error => error.includes('limit should be safe positive integer.')))
})


//valid duration
test("should convert milliseconds to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "10ms"
    })
    assert.equal(res.windowMs, 10)
})

test("should convert seconds to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "20s"
    })
    assert.equal(res.windowMs, 20000)
})

test("should convert minutes to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "10m"
    })
    assert.equal(res.windowMs, 600000)
})

test("should convert hour to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "2h"
    })
    assert.equal(res.windowMs, 7200000)
})

test("should convert days to milliseconds from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 12,
        key: "account",
        window: "2d"
    })
    assert.equal(res.windowMs, 172800000)
})

test("should convert compound duration from policy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1h30m"
    })
    assert.equal(res.windowMs, 5400000);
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
        return err.includes('duration cannot be zero')
    }))
})

test("should reject duplicate units from window", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1s1s"
    })
    assert.ok(res.errors.some(err => err.includes('duplicate')));
});

test("should reject malformed duration from window", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: "1m30xyz"
    })
    assert.ok(res.errors.some(err => err.includes('must be valid')));
});


test("should reject null duration" , () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: null
    })
    assert.ok(res.errors.some(err => err.includes('duration cannot be null or undefined')))
})

test("should reject undefined duration" , () => {
     const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "account",
        window: undefined
    })
    assert.ok(res.errors.some(err => err.includes('is required')))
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
    assert.equal(res.failureMode, 'open')
})

test("should allow undefined failureMode with closed as default value", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
    })
    assert.equal(res.failureMode, 'closed')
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
    assert.ok(res.errors.some(err => err.includes(`null failureMode is invalid.`)))
})

test("should reject non-string failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: 12
    })
    assert.ok(res.errors.some(err => err.includes('is invalid.')))
})

test("should reject empty-string failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: ""
    })
    assert.ok(res.errors.some(err => err.includes('is invalid.')))
})

test("should reject invalid failureMode", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        failureMode: "xyz"
    })
    assert.ok(res.errors.some(err => err.includes('is invalid.')))
})

//valid enabled
test("should evaluate enabled as truth when undefined", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
    })
    assert.equal(res.enabled, true)
})

test("should remain truth enabled as truth", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: true
    })
    assert.equal(res.enabled, true)
})

test("should remain falsy enabled as falsy", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: false
    })
    assert.equal(res.enabled, false)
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
    assert.ok(res.errors.some(err => err.includes('enabled is invalid.')))
})

test("should reject null enabled value", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        enabled: null
    })
    assert.ok(res.errors.some(err => err.includes('enabled is invalid.')))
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
    })
    assert.ok(res.errors.every(err => err.includes('is not valid field.')))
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
    assert.ok(res.errors.some(err => err.includes('is not valid field.') || err.includes('enable is invalid.')))
})

//invalid policy 
test("should reject invalid policy", () => {
    const res = policyValidator(123)
    assert.ok(res.errors.some(err => err.includes('Policy is Invalid.')))
})

test("should reject empty oject policy", () => {
    const res = policyValidator({})
    assert.ok(res.errors.some(err => err.includes('Policy cannot be empty')))
})

test("should reject null policy", () => {
    const res = policyValidator(null)
    assert.ok(res.errors.some(err => err.includes('Policy is Invalid.')))
})

test("should reject array policy", () => {
    const res = policyValidator([])
    assert.ok(res.errors.some(err => err.includes('Policy is Invalid.')))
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
    assert.equal(res.description, "")
})

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : ""
    })
    assert.equal(res.description, "")
})

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : "This is description"
    })
    assert.equal(res.description, "This is description")
})

//invalid description

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : null
    })
    assert.ok(res.errors.some(err => err.includes("description is invalid.")))
})

test("should allow valid description with type string", () => {
    const res = policyValidator({
        algorithm: 'token-bucket',
        limit: 10,
        key: "ip",
        window: "1s",
        description : 123
    })
    assert.ok(res.errors.some(err => err.includes("description is invalid.")))
})
