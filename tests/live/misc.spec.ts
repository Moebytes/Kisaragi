/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {checkLive, itWithKey} from "./provider"
import "mocha"

describe("misc", () => {
    it.skip("define - SDK sends the API key over HTTP")

    it("nasa - 2020-01-01", async () => {
        const reply = await checkLive("nasa", ["2020-01-01"], /Betelgeuse Imagined[\s\S]*Explanation:_ Why is Betelgeuse/i, "science.nasa.gov/image-article/")
        const url = reply.embeds?.[0].image?.url
        assert(url)
        const {data} = await axios.get(url, {responseType: "arraybuffer"})
        assert.equal(data.readUInt16BE(0), 0xffd8)
    })

    it("nasa - today", async () => {
        await checkLive("nasa", ["today"], /Explanation:_ \S+/, "science.nasa.gov/image-article/")
    })

    it("pokemon - eevee", async () => {
        await checkLive("pokemon", ["eevee"], /Eevee.*\n.*Normal/i)
    })

    itWithKey("THESAURUS_API_KEY", "thesaurus - happy", async () => {
        await checkLive("thesaurus", ["happy"], /happy/i, "merriam-webster.com/thesaurus/")
    })

    it("time - Tokyo", async () => {
        await checkLive("time", ["Tokyo"], /Tokyo[\s\S]*GMT [+-]09/i)
    })

    itWithKey("WEATHER_API_KEY", "weather - Tokyo", async () => {
        await checkLive("weather", ["Tokyo"], /Tokyo, JP/i, "openweathermap.org/city/")
    })
})