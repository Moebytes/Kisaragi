/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import axios from "axios"
import {invoke, withSDK} from "../mock"
import config from "../../config.json"

export const image = "https://example.org/Sunrise(Artist).png"
export const date = "2024-01-01"
export const gif = {title: "Test GIF", url: image, itemurl: image, import_datetime: date, created: date,
    images: {original: {url: image}}, media_formats: {gif: {url: image}}}

export const checkList = async (name: string, endpoint = name) => {
    const get = stub(axios, "get", async () => ({data: [image]}))
    const {last, embed} = await invoke(name)
    assert.deepEqual(get.map(([url]) => url), [`${config.animePictures}/${endpoint}/files.json`])
    assert.equal(embed?.image?.url, image)
    assert(last.components?.some(row => row.components.some(button => button.custom_id === "right")))
}

export const checkNeko = async (name: string, method = name, args: string[] = []) => {
    class Neko {
        [method]() {
            return {url: image}
        }
    }
    const {embed} = await withSDK(name, "nekos.life", Neko, args)
    assert.equal(embed?.image?.url, image)
    if (method === name) assert.match(embed?.description ?? "", args.length ? /Alice.*Bob/ : /Alice.*someone/)
}

export const checkHttp = async (name: string, query: string, url: RegExp, data: unknown, expected: RegExp) => {
    const get = stub(axios, "get", async () => ({data}))
    const {text} = await invoke(name, [query])
    assert.match(String(get[0]?.[0]), url)
    assert.match(text, expected)
}