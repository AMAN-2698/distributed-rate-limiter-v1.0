import test from "node:test"
import assert from "node:assert/strict"

import {
    createRateLimiter,
    ConfigurationError
} from "../../src/index.js"

import { RateLimiter } from "../../src/core/rate-limiter.js"

const validStorage = {
    async consume(request) {
        return {
            allowed: true,
            remaining: 9
        }
    }
}

const validPolicies = {
    login: {
        algorithm: "token-bucket",
        key: "account",
        limit: 10,
        window: "60s"
    }
}

test("should expose createRateLimiter through public API", () => {
    assert.equal(typeof createRateLimiter, "function")
})

test("should expose ConfigurationError through public API", () => {
    assert.equal(typeof ConfigurationError, "function")
})

test("should create RateLimiter through public API", () => {
    const limiter = createRateLimiter({
        storage: validStorage,
        policies: validPolicies
    })

    assert.ok(limiter instanceof RateLimiter)
})

test("should throw ConfigurationError through public API", () => {
    assert.throws(
        () => createRateLimiter({}),
        ConfigurationError
    )
})