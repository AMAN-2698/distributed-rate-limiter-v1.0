import { ConfigurationError } from "../errors/configuration-error.js"
import { RateLimiter } from "./rate-limiter.js"
import { policyNormalizer } from "../policies/normalizer.js"

const allowedProperties = [
    "storage",
    "policies"
]

const addError = (errors, path, code, message) => {
    errors.push({
        path,
        code,
        message
    })
}
export const createRateLimiter = function(config) {
    const path = 'config'

    if(!config ||
        Array.isArray(config) || 
        typeof config !== 'object' ||
        Object.getPrototypeOf(config) !== Object.prototype
    ) throw new ConfigurationError(
        "Config must be a non-null valid object.",
        [{
            path,
            code: 'INVALID_CONFIG',
            message: "Config must be a non-null valid object.",
        }]
    )

    const configKeys = Object.keys(config)

    if(configKeys.length === 0) {
        throw new ConfigurationError(
            "Config cannot be an empty object.",
            [{
                path,
                code: 'EMPTY_CONFIG',
                message: "Config cannot be an empty object."
            }]
        )
    }

    const errors = []

    for(const prop of configKeys) {
        if(!allowedProperties.includes(prop)) {
            addError(
                errors,
                `${path}.${prop}`,
                'UNKNOWN_PROPERTY',
                `${prop} is an unknown property.`
            )
        }
    }

    const {storage, policies} = config

    if (storage === undefined) {
        addError(
            errors,
            `${path}.storage`,
            "REQUIRED_FIELD",
            "Storage is required."
        )
    } else if (
        storage === null ||
        typeof storage !== "object" ||
        typeof storage.consume !== "function"
    ) {
        addError(
            errors,
            `${path}.storage`,
            "INVALID_STORAGE",
            "Storage must be an object implementing the consume method."
        )
    }

    let normalizedPolicies = null

    if (policies === undefined) {
        addError(
            errors,
            `${path}.policies`,
            "REQUIRED_FIELD",
            "Policies are required."
        )
    } else {
        try {
            normalizedPolicies = policyNormalizer(policies)
        } catch (err) {
            if (err instanceof ConfigurationError) {
                errors.push(...err.errors)
            } else {
                throw err
            }
        }
    }

    if (errors.length > 0) {
        throw new ConfigurationError(
            "Invalid rate limiter configuration.",
            errors
        )
    }

    return new RateLimiter(storage, normalizedPolicies)

}