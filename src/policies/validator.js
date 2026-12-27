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

export const policyValidator = function(policy) {
    const problem = {
        errors:[]
    }

    let windowMs = null

    if( !policy || 
        typeof policy !== 'object' || 
        Array.isArray(policy)) 
    {
        problem.errors.push("Policy is Invalid.")
        return problem
    } 

    const policyKeys = Object.keys(policy)
    
    if(policyKeys.length === 0) {
        problem.errors.push("Policy cannot be empty.")
    }
        
    for(const field of policyKeys) {
        if(!allowedField.includes(field))
            problem.errors.push(`${field} is not valid field.`)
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
        problem.errors.push("Algorithm is required.")
    else if(typeof algorithm !== 'string' || !validAlgorithm.includes(algorithm)) 
        problem.errors.push(`Algorithm must be a valid algorithm string.`)
    
    if(key === undefined) 
        problem.errors.push("Key is required.")
    else if(typeof key !== 'string' || !validKey.includes(key)) 
        problem.errors.push(`Key must be a valid key string.`)

    
    if(limit === undefined) {
         problem.errors.push("Limit is required.")
    } else if(typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit <= 0)  {
        problem.errors.push(`limit should be safe positive integer.`)
    }

    if(window === undefined) 
            problem.errors.push("Window is required.")
    else {
        try {
            windowMs = parseDuration(window)
        } catch(err) {
            problem.errors.push(err.message)
    }
    }

    failureMode = failureMode === undefined ? "closed" : failureMode
    if( typeof failureMode !== 'string' || 
        !["open", "closed"].includes(failureMode)
    ) {
        problem.errors.push(`${failureMode} failureMode is invalid.`)
    }

    enabled = enabled === undefined ? true : enabled
    if(typeof enabled !== 'boolean')
        problem.errors.push("enabled is invalid.")

    description = description === undefined ? "" : description
    if(typeof description !== 'string')
        problem.errors.push("description is invalid.")

    if(problem.errors.length === 0) return {
        algorithm,
        key,
        limit,
        windowMs,
        description,
        failureMode,
        enabled
    }

    return problem
}