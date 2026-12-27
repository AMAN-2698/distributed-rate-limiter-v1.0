import {ConfigurationError} from '../errors/configuration-error.js'
import {policyValidator} from './validator.js'

export const policyNormalizer = function(policies) {
    if(policies == null ||
       Array.isArray(policies) ||
       typeof policies !== 'object' ||
       Object.getPrototypeOf(policies) !== Object.prototype
    ) throw new ConfigurationError(
        "Policies must be a non-null valid object.",
        [
            {
                path: "policies",
                code: "INVALID_POLICIES",
                message: "Policies must be a non-null valid object."
            }
        ]
    )

    const policyEntries = Object.entries(policies)
    
    if(policyEntries.length === 0) {
        throw new ConfigurationError(
            "Policies cannot be an empty object.",
            [{
                path: 'policies',
                code: 'EMPTY_POLICIES',
                message: "Policies cannot be an empty object.",
            }]
        )
    }

    const normalizedPolicy = new Map()
    const errors = []

    for (const [policyName, policy] of policyEntries) {
        const result = policyValidator(policy, policyName)

        if(result.errors.length > 0) {
            errors.push(...result.errors)
        } else {
            normalizedPolicy.set(
                policyName,
                Object.freeze(result.data)
            )
        }
    }

    if(errors.length > 0) {
        throw new ConfigurationError(
            "Invalid policy configuration",
            errors
        )
    }

    return normalizedPolicy
}