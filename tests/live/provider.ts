/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {invoke} from "../mock"
import config from "../../config.json"

axios.defaults.timeout = 17000
const image = /^https?:\/\/.+/

// Never print an SDK error body, headers, request URL, or credentials.
class ResponseError extends Error {}

const probe = async <T>(check: () => Promise<T>) => {
    try {
        return await check()
    } catch (error: any) {
        if (error instanceof ResponseError) throw error
        const status = error?.response?.status ?? error?.status
        const code = String(error?.cause?.code ?? error?.code ?? "")
        const detail = Number.isInteger(status) ? `HTTP ${status}` :
            /^E[A-Z_]+$/.test(code) && code !== "ERR_ASSERTION" ? code :
            error instanceof assert.AssertionError ? "unexpected response" : "provider or handler error"
        const location = String(error?.stack).match(/commands\/[^\n()]+\.ts:\d+:\d+/)?.[0]
        throw new Error(`${detail} (${error?.name ?? "Error"})${location ? " at " + location : ""}`)
    }
}

export const itWithKey = (key: string, title: string, run: () => Promise<void>) => {
    if (process.env[key]) it(title, run)
    else it.skip(`${title} (needs ${key})`)
}

export const checkLive = async (name: string, args: string[], expected: RegExp, link?: string) => {
    return probe(async () => {
        const {text, embed, last} = await invoke(name, args)
        const failure = text.match(/no (?:search )?results|\bundefined\b|Invalid Date|\bNaN\b|token expired|something went wrong/i)
        if (failure) {
            const line = text.split("\n").find(l => l.includes(failure[0]))
            const field = line?.match(/_([A-Za-z /]+):?_/)?.[1]
            throw new ResponseError(`Command returned "${failure[0]}"${field ? " in " + field : ""}`)
        }
        if (!expected.test(text)) throw new ResponseError(`Missing expected result ${expected}`)
        if (link && !embed?.url?.includes(link)) throw new ResponseError(`Expected a link to ${link}`)
        if (!link && !["translate", "time"].includes(name) && !image.test(embed?.image?.url ?? "")) {
            throw new ResponseError("Missing result image")
        }
        return last
    })
}

export const checkImages = async (endpoint: string) => {
    await probe(async () => {
        const {data} = await axios.get(`${config.animePictures}/${endpoint}/files.json`)
        assert(Array.isArray(data) && data.length > 0)
        for (const url of data) assert.match(url, image)
    })
}