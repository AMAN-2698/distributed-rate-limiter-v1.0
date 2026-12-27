
export class RateLimiter {
    #storage
    #policies

    constructor(storage, policies) {
        this.#storage = storage
        this.#policies = policies
    }
}
