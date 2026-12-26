const durationToMs = {
    ms: (duration) => Number(duration) ,
    s: (duration) => Number(duration) * 1000, 
    m: (duration) => Number(duration) * 60  * 1000,
    h: (duration) => Number(duration) * 60 * 60 * 1000, 
    d: (duration) => Number(duration) * 24 * 60 * 60 * 1000, 
}

const validUnit = (unit) =>  (
        unit === "ms" || unit === "s" ||
        unit === "m" || unit === "h" || unit === "d"
)

export const parseDuration = function(duration) {
    if(duration == null) throw new Error("duration cannot be null or undefined")
    if(typeof duration != 'string') throw new Error("duration must be a string")

    let i = 0
    let sz = duration.length
    let totMs = 0
    
    const values = [...duration.matchAll(/(\d+)(ms|s|m|h|d)/g)]
    
    if(values.length === 0) throw new Error("duration is required")

    const st = new Set()
    
    for(const val of values) {
        if(val.index !== i) throw new Error("duration must be valid")

        const dur = Number(val[1])
        const unit = val[2]
        
        if(st.has(unit)) throw new Error("unit cannot be duplicate")
        
        if(!Number.isSafeInteger(dur)) throw new Error("duration must be safe Integer")
        // if(dur == undefined) throw new Error("duration cannot be undefined")
        if(dur <= 0) throw new Error("duration cannot be zero or negative")
        
        if(!validUnit(unit)) throw new Error(`${unit} is not valid unit`)
        
        totMs += durationToMs[unit](dur)
        if(!Number.isSafeInteger(totMs)) throw new Error("duration must be safe")
       
        st.add(unit)
        i += val[0].length
    }
    
    if(i !== sz || sz === 0) throw new Error("duration must be valid")
    if(!Number.isSafeInteger(totMs)) throw new Error("duration must be safe")
    else return totMs
}

// console.log(parseDuration("1h30m"))