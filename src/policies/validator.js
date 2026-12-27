import { parseDuration } from "./duration.js"

const validAlgorithm = [
    "token-bucket",
    "fixed-window-counter",
    "sliding-window-log",
    "sliding-window-counter"
]

const validKey = [
    "ip",
    "global",
    "account",
    "user",
    "apiKey"
]

const allowedField = [
    "algorithm",
    "key",
    "limit",
    "window",
    "description",
    "failureMode",
    "enabled"
]

const addError = (errors, path, code, message) => {
    errors.push({
        path,
        code, 
        message
    })
}

export const policyValidator = function(policy, policyName) {
    const errors = []
    const path = `policies.${policyName}`

    let windowMs = null

    if( !policy || 
        typeof policy !== 'object' || 
        Array.isArray(policy)) 
    {
        addError(
            errors, 
            `${path}`,
            'INVALID_POLICY',
            "Policy must be a non-null object."
        )
        return {
            data: null,
            errors
        }
    } 

    const policyKeys = Object.keys(policy)
    
    if(policyKeys.length === 0) {
        addError(
            errors, 
            `${path}`,
            'EMPTY_POLICY',
            "Policy cannot be empty."
        )
        return {
            data: null,
            errors
        }
    }
        
    for(const field of policyKeys) {
        if(!allowedField.includes(field)) {
            addError(
                errors, 
                `${path}.${field}`,
                'UNKNOWN_PROPERTY',
                `${field} is an unknown field.`
            )
        }
    }

    let {
        algorithm,
        key,
        limit,
        window,
        failureMode,
        description,
        enabled,
    } = policy

    if(algorithm === undefined) 
        addError(
            errors, 
            `${path}.algorithm`,
            'REQUIRED_FIELD',
            `Algorithm is required.`
        )
    else if(typeof algorithm !== 'string' || !validAlgorithm.includes(algorithm)) 
        addError(
            errors, 
            `${path}.algorithm`,
            'INVALID_ALGORITHM',
            `Algorithm must be a valid algorithm string.`
        )
    
    if(key === undefined) 
        addError(
            errors, 
            `${path}.key`,
            'REQUIRED_FIELD',
            "Key is required."
        )
    else if(typeof key !== 'string' || !validKey.includes(key)) 
        addError(
            errors, 
            `${path}.key`,
            'INVALID_KEY',
            `Key must be a valid key string.`
        )

    
    if(limit === undefined) {
        addError(
            errors, 
            `${path}.limit`,
            'REQUIRED_FIELD',
            "Limit is required."
        )
    } else if(typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit <= 0)  {
        addError(
            errors, 
            `${path}.limit`,
            'INVALID_LIMIT',
            `Limit must be a positive safe integer.`
        )
    }

    if(window === undefined) 
        addError(
            errors, 
            `${path}.window`,
            'REQUIRED_FIELD',
            "Window is required."
        )
    else {
        try {
            windowMs = parseDuration(window)
        } catch(err) {
            addError(
                errors, 
                `${path}.window`,
                'INVALID_WINDOW',
                err.message
            )
        }
    }

    failureMode = failureMode === undefined ? "closed" : failureMode
    if( typeof failureMode !== 'string' || 
        !["open", "closed"].includes(failureMode)
    ) {
        addError(
            errors, 
            `${path}.failureMode`,
            'INVALID_FAILURE_MODE',
            `Failure mode must be either 'open' or 'closed'.`
        )
    }

    enabled = enabled === undefined ? true : enabled
    if(typeof enabled !== 'boolean')
        addError(
            errors, 
            `${path}.enabled`,
            'INVALID_ENABLED',
            `Enabled must be a boolean.`
        )

    description = description === undefined ? "" : description
    if(typeof description !== 'string')
        addError(
            errors, 
            `${path}.description`,
            'INVALID_DESCRIPTION',
            `Description must be a string.`
        )

    if(errors.length === 0) return {
        data : {
            algorithm,
            key,
            limit,
            windowMs,
            description,
            failureMode,
            enabled
        },
        errors
    }

    return {
        data: null,
        errors
    }
}