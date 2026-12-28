/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import axios from "axios"
import * as cheerio from "cheerio"

export const shipName = (input: string, defaults?: string[]) => {
    if (!input.trim() && defaults) return defaults[Math.floor(Math.random() * defaults.length)]
    const name = input.trim().replace(/^https?:\/\/(?:azurlane\.koumakan\.jp|kancolle\.fandom\.com|azur-lane\.fandom\.com)\/(?:wiki\/)?/i, "")
        .split(/[?#]/)[0].replace(/\/(Gallery\/?)?$/i, "")
    try {
        return decodeURIComponent(name).replace(/[_ ]+/g, " ").trim()
    } catch {
        return ""
    }
}

export const shipPage = async (wiki: "kancolle" | "azur-lane", page: string) => {
    const params = {action: "parse", page, prop: "text", redirects: 1, format: "json", formatversion: 2}
    const response = await axios.get(`https://${wiki}.fandom.com/api.php`, {params, timeout: 8000}).catch(() => null)
    const data = response?.data
    if (data?.error?.code === "missingtitle" || data?.error?.code === "invalidtitle") return null
    if (!data?.parse?.text) return undefined
    const $ = cheerio.load(data.parse.text)
    const trivia = $("#Trivia").parent().nextUntil("h2").text().trim()
    return {title: data.parse.title as string, $, trivia}
}