import test from "node:test"
import assert  from "node:assert/strict"

import { parseDuration } from "../../src/policies/duration.js"

//valid credentials
test("should convert milliseconds to milliseconds", () => {
    assert.equal(parseDuration("12ms"), 12)
})

test("should convert seconds to milliseconds", () => {
    assert.equal(parseDuration("20s"), 20000)
})

test("should convert minutes to milliseconds", () => {
    assert.equal(parseDuration("10m"), 600000)
})

test("should convert hour to milliseconds", () => {
    assert.equal(parseDuration("2h"), 7200000)
})

test("should convert days to milliseconds", () => {
    assert.equal(parseDuration("2d"), 172800000)
})

test("should convert compound duration", () => {
    assert.equal(parseDuration("1h30m"), 5400000);
});


//Invalid credentials
test("should reject zeroes", () => {
    assert.throws(() => parseDuration("0s"))
})

test("should reject duplicate units", () => {
    assert.throws(() => parseDuration("1s1s"));
});

test("should reject malformed duration", () => {
    assert.throws(() => parseDuration("1m30xyz"));
});

test("should reject empty duration", () => {
    assert.throws(() => parseDuration(""));
});

test("should reject unsafe duration", () => {
    assert.throws(() => parseDuration("9007199254740992s"));
});

test("should reject malformed duration" , () => {
    assert.throws(() => parseDuration("1m-30s"))
})

test("should reject whitespace in duration" , () => {
    assert.throws(() => parseDuration("1m 30s"))
})

test("should reject duration containing invalid duration units" , () => {
    assert.throws(() => parseDuration("abs1m"))
})

test("should reject malformed duration" , () => {
    assert.throws(() => parseDuration("1m30sxyz"))
})

test("should reject non-string duration" , () => {
    assert.throws(() => parseDuration(100))
})

test("should reject null duration" , () => {
    assert.throws(() => parseDuration(null))
})

test("should reject undefined duration" , () => {
    assert.throws(() => parseDuration(undefined))
})