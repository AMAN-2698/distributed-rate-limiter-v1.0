
import test from "node:test"
import assert from "node:assert/strict"

import { ConfigurationError } from "../../src/errors/configuration-error.js"

test("ConfigurationError should extend the native Error class", () => {
    const error = new ConfigurationError("Invalid configuration.", [])

    assert.ok(error instanceof Error)
    assert.ok(error instanceof ConfigurationError)
})

test("ConfigurationError should set the correct name", () => {
    const error = new ConfigurationError("Invalid configuration.", [])

    assert.equal(error.name, "ConfigurationError")
})

test("ConfigurationError should set the correct error code", () => {
    const error = new ConfigurationError("Invalid configuration.", [])

    assert.equal(error.code, "INVALID_CONFIGURATION")
})

test("ConfigurationError should preserve the supplied message", () => {
    const message = "Invalid rate limiter configuration."
    const error = new ConfigurationError(message, [])

    assert.equal(error.message, message)
})

test("ConfigurationError should preserve structured validation errors", () => {
    const errors = [
        {
            path: "policies.login.limit",
            code: "INVALID_LIMIT",
            message: "Limit must be a positive safe integer."
        },
        {
            path: "policies.login.window",
            code: "INVALID_WINDOW",
            message: "Window duration is invalid."
        }
    ]

    const error = new ConfigurationError("Invalid configuration.", errors)

    assert.deepEqual(error.errors, errors)
})

test("ConfigurationError should freeze the errors array", () => {
    const errors = [
        { path: "policies.login.limit", code: "INVALID_LIMIT", message: "Invalid limit." }
    ]

    const error = new ConfigurationError("Invalid configuration.", errors)

    assert.ok(Object.isFrozen(error.errors))
    assert.throws(() => error.errors.push({}), TypeError)
})

test("ConfigurationError should freeze each error object", () => {
    const errors = [
        { path: "policies.login.limit", code: "INVALID_LIMIT", message: "Invalid limit." }
    ]

    const error = new ConfigurationError("Invalid configuration.", errors)

    assert.ok(Object.isFrozen(error.errors[0]))
    assert.throws(() => {
        error.errors[0].message = "Changed message."
    }, TypeError)
})

test("ConfigurationError should not freeze the original array or its entries", () => {
    const errors = [
        { path: "policies.login.limit", code: "INVALID_LIMIT", message: "Invalid limit." }
    ]

    const error = new ConfigurationError("Invalid configuration.", errors)

    assert.equal(Object.isFrozen(errors), false)
    assert.equal(Object.isFrozen(errors[0]), false)

    errors[0].message = "Changed original message."

    assert.equal(
        error.errors[0].message,
        "Invalid limit."
    )
})

test("ConfigurationError should reject non-array errors", () => {
    assert.throws(
        () => new ConfigurationError("Invalid configuration.", {}),
        {
            name: "TypeError",
            message: "errors must be an array."
        }
    )
})

test("ConfigurationError should accept an empty errors array", () => {
    const error = new ConfigurationError("Invalid configuration.", [])

    assert.deepEqual(error.errors, [])
    assert.ok(Object.isFrozen(error.errors))
})
