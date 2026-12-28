/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

type Args<T> = T extends (...args: infer A) => unknown ? A : never

const restorers: (() => void)[] = []

// Record calls and restore the original method, including methods inherited from a prototype.
export const stub = <T extends object, K extends keyof T>(target: T, key: K, replace?: (...args: Args<T[K]>) => unknown) => {
    const method = target[key]
    if (typeof method !== "function") throw new TypeError(`${String(key)} is not a method`)
    const descriptor = Object.getOwnPropertyDescriptor(target, key)
    const calls: Args<T[K]>[] = []
    const value = new Proxy(method, {
        apply(original, receiver, args) {
            calls.push(args as Args<T[K]>)
            return Reflect.apply(replace ?? original, receiver, args)
        }
    })
    Object.defineProperty(target, key, {configurable: true, writable: true, value})
    restorers.push(() => {
        if (descriptor) Object.defineProperty(target, key, descriptor)
        else Reflect.deleteProperty(target, key)
    })
    return calls
}

export const restoreStubs = () => {
    for (const restore of restorers.splice(0).reverse()) restore()
}