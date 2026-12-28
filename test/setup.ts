/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import fs from "fs"
import net from "net"
import childProcess from "child_process"
import {restoreStubs} from "./stub"
import {parse} from "dotenv"

const blocked: string[] = []
const block = (operation: string) => () => {
    blocked.push(operation)
    throw new Error(`Unexpected ${operation} during a command test`)
}

const loadProviderKeys = () => {
    const env = fs.existsSync(".env") ? parse(fs.readFileSync(".env")) : {}
    for (const key of ["WEATHER_API_KEY", "NASA_API_KEY", "THESAURUS_API_KEY", "GOOGLE_API_KEY",
        "IMDB_API_KEY", "CRUNCHYROLL_TOKEN", "TOP_GG_TOKEN", "YELP_API_KEY", "DISCORD_BOTS_TOKEN"]) {
        if (env[key]) process.env[key] ??= env[key]
    }
}

export const setup = (live = false) => {
    process.env.TESTING = "yes"
    process.env.REDIS = "off"
    delete process.env.OWNER_ID
    delete process.env.REDIS_URL

    if (live) {
        if (process.env.PROVIDER_KEYS === "yes") loadProviderKeys()
    } else {
        net.Socket.prototype.connect = block("network access")
        global.fetch = block("fetch")
        process.env.SAUCENAO_API_KEY = "a".repeat(40)
        for (const key of ["PINTEREST_SEARCH_ID", "GOOGLE_API_KEY", "IMDB_API_KEY", "IMGUR_CLIENT_ID",
            "TUMBLR_API_KEY", "FLICKR_API_KEY", "SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET",
            "TWITCH_ACCESS_TOKEN", "TWITCH_REFRESH_TOKEN", "TRELLO_API_KEY", "TRELLO_TOKEN",
            "DEVIANTART_CLIENT_ID", "DEVIANTART_CLIENT_SECRET"]) process.env[key] = "test"
    }
    for (const method of ["exec", "execSync", "execFile", "execFileSync", "spawn", "spawnSync", "fork"]) {
        Object.assign(childProcess, {[method]: block(method)})
    }

    const {exit} = process
    const {log, warn, error, debug} = console
    beforeEach(() => {
        console.log = console.warn = console.error = console.debug = () => {}
        process.exit = block("process.exit")
    })
    afterEach(() => {
        restoreStubs()
        Object.assign(console, {log, warn, error, debug})
        process.exit = exit
        if (blocked.length) throw new Error(`Blocked ${blocked.splice(0).join(", ")}`)
    })
}