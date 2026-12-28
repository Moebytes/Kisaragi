/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import axios from "axios"
import {Functions} from "../../structures/Functions"
import {caller, instantiate, invoke} from "../mock"
import {checkPermission, checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const holiday = "https://www.daysoftheyear.com/days/test-day/"

const apod = "https://science.nasa.gov/wp-json/wp/v2/apod-basic"
const picture = {date, title: "Nebula", explanation: "<strong>Explanation:</strong> Stars &amp; dust",
    permalink: "https://science.nasa.gov/image-article/nebula/", hdurl: image}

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
        const get = stub(axios, "get", async () => ({data: [picture]}))
        const {text, embed} = await invoke("nasa", ["today"])
        assert.equal(get[0][0], apod + "?per_page=1")
        assert.equal(embed?.url, picture.permalink)
        assert.equal(embed?.image?.url, image)
        assert.match(text, /Nebula[\s\S]*Explanation:_ Stars & dust/)
    })

    it("nasa - use a resized preview for full-resolution NASA images", async () => {
        const hdurl = "https://assets.science.nasa.gov/content/dam/science/cds/apod/nebula.jpg"
        stub(axios, "get", async () => ({data: {...picture, hdurl, basic_html: `<img src="${hdurl}">`}}))
        const {embed} = await invoke("nasa", [date])
        assert.equal(embed?.image?.url, "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/nebula.jpg")
    })

    it("nasa - use the inline picture when HD is missing", async () => {
        stub(axios, "get", async () => ({data: {...picture, hdurl: "", basic_html: `<img src="${image}">`}}))
        const {embed} = await invoke("nasa", [date])
        assert.equal(embed?.image?.url, image)
    })

    it("nasa - specific date", async () => {
        const get = stub(axios, "get", async () => ({data: picture}))
        const {text} = await invoke("nasa", ["2024-01-01"])
        assert.equal(get[0][0], apod + "/240101")
        assert.match(text, /January 1, 2024/)
    })

    it("nasa - random date", async () => {
        stub(Functions, "randomDate", () => new Date("2024-01-01"))
        const get = stub(axios, "get", async () => ({data: picture}))
        await checkReply("nasa", /Nebula/)
        assert.equal(get[0][0], apod + "/240101")
    })

    it("nasa - video without a featured image", async () => {
        stub(axios, "get", async () => ({data: {...picture, media_type: "video", hdurl: ""}}))
        const {embed} = await invoke("nasa", [date])
        assert.equal(embed?.url, picture.permalink)
        assert.equal(embed?.image, undefined)
    })

    it("nasa - invalid date format", async () => {
        await checkReply("nasa", /YYYY-MM-DD/, ["01-01-2020"])
    })

    it("nasa - unavailable date", async () => {
        stub(axios, "get", async () => ({status: 404, data: {code: "not_found"}}))
        await checkReply("nasa", /Could not find a picture/, ["1995-01-01"])
    })

    it("nasa - service unavailable", async () => {
        stub(axios, "get", async () => { throw new Error("Timeout") })
        await checkReply("nasa", /temporarily unavailable/, ["today"])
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

    it("time - Tokyo offset", async () => {
        await checkReply("time", /Tokyo[\s\S]*GMT \+09:00/, ["Tokyo"])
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