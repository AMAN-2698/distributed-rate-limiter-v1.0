export class ConfigurationError extends Error {
    constructor(message, errors) {
        super(message)

        if(!Array.isArray(errors))
            throw new TypeError("errors must be an array.")

        this.name = "ConfigurationError"
        this.code = "INVALID_CONFIGURATION"
        
        this.errors = errors.map(err => Object.freeze({...err}))
        Object.freeze(this.errors)
    }
}