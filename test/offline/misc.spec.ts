/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {Functions} from "../../structures/Functions"
import {caller, instantiate, invoke, withSDK} from "../mock"
import {checkPermission, checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const holiday = "https://www.daysoftheyear.com/days/test-day/"

describe("misc", () => {
    it("calc - operator precedence", async () => {
        await checkReply("calc", /14/, ["2+3*4"])
    })

    it("chain - missing command", async () => {
        await checkReply("chain", /provide a search query/)
    })

    it("define - missing query", async () => {
        await checkReply("define", /provide a search query/)
    })

    it("download - no attachments", async () => {
        stub(Functions, "timeout", async () => {})
        await checkReply("download", /no images|could not find|couldn't find/i)
    })

    it("holiday - holiday URL", async () => {
        await checkHttp("holiday", holiday, /days\/test-day/, `<meta name="description" content="Special day" /><meta name="image" content="${image}" />`, /Special day/)
    })

    it("nasa - today", async () => {
        const sdk = {setNasaApiKey() {}, APOD: {fetch: async () => ({date, title: "Nebula", explanation: "Stars", url: image})}}
        const {text} = await withSDK("nasa", "nasa-sdk", sdk, ["today"])
        assert.match(text, /Nebula[\s\S]*Stars/)
    })

    it("pokemon - missing query", async () => {
        await checkReply("pokemon", /provide a search query/)
    })

    it("random - coin command", async () => {
        const {text} = await invoke("random", [], ({client}) => {
            instantiate(client, "coin").options.random = "none"
            instantiate(client, "helpInfo")
        })
        assert.match(text, /Flipped/)
    })

    it("screenshot - developer only", async () => {
        await checkPermission("screenshot", /only the bot developer/)
    })

    it("screenshot - deny two URLs", async () => {
        await checkPermission("screenshot", /only the bot developer/, ["https://example.org", "https://example.net"])
    })

    it("snowflake - decode timestamp", async () => {
        await checkReply("snowflake", /Date:_ \*\*[^\n]*2024/, [caller.id])
    })

    it("thesaurus - missing query", async () => {
        await checkReply("thesaurus", /provide a search query/)
    })

    it("time - missing city", async () => {
        await checkReply("time", /What city/)
    })

    it("weather - missing city", async () => {
        await checkReply("weather", /What city/)
    })

    it("weather - city with spaces", async () => {
        await checkHttp("weather", "New York", /weather\?q=New%20York/, {name: "New York", id: 123, sys: {country: "US"},
            weather: [{main: "Clear", icon: "01d"}], coord: {lat: 40, lon: -74}, main: {humidity: 55}, wind: {}}, /New York, US[\s\S]*Clear[\s\S]*55%/)
    })

    it("weather - unknown city", async () => {
        await checkHttp("weather", "unknown", /weather\?q=unknown/, {cod: "404"}, /No results were found/)
    })

    checkRoutes("misc")
})