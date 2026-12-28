/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {withSDK} from "../mock"
import {checkReply} from "./scenario"
import {checkHttp, date, gif, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const checkComic = async (args: string[], ids: (number | undefined)[], expected: number) => {
    const comic = {num: 100, day: 1, month: 1, year: 2024, title: "Example", transcript: "[[Scene]]", img: image}
    type Callback = (result: typeof comic) => void
    const requests: (number | undefined)[] = []
    const sdk = (id: number | Callback, callback?: Callback) => {
        if (typeof id === "function") {
            requests.push(undefined)
            id(comic)
        } else {
            requests.push(id)
            callback!({...comic, num: id})
        }
    }
    const {embed} = await withSDK("xkcd", "xkcd", sdk, args)
    assert.deepEqual(requests, ids)
    assert.equal(embed?.url, `https://xkcd.com/${expected}/`)
    assert.equal(embed?.image?.url, image)
    assert.match(embed?.description ?? "", /January 1, 2024/)
    assert.match(embed?.description ?? "", /\*\*Scene\*\*/)
}

describe("website 2", () => {
    it("appstore - missing query", async () => {
        await checkReply("appstore", /provide a search query/)
    })

    it("crunchyroll - missing query", async () => {
        await checkReply("crunchyroll", /provide a search query/)
    })

    it("github - missing query", async () => {
        await checkReply("github", /provide a search query/)
    })

    it("googleplay - missing query", async () => {
        await checkReply("googleplay", /provide a search query/)
    })

    it("imdb - missing query", async () => {
        await checkReply("imdb", /provide a search query/)
    })

    it("imgur - missing query", async () => {
        await checkReply("imgur", /provide a search query/)
    })

    it("itunes - missing query", async () => {
        await checkReply("itunes", /provide a search query/)
    })

    it("mdn - missing query", async () => {
        await checkReply("mdn", /provide a search query/)
    })

    it("mdn - documentation URL", async () => {
        const path = "en-US/docs/Web/JavaScript/Reference/Global_Objects/Array"
        const doc = {title: "Array", mdn_url: path, modified: date, summary: "An <code>Array</code> stores values."}
        await checkHttp("mdn", `https://developer.mozilla.org/${path}`, /Global_Objects\/Array\/index\.json$/,
            {doc}, /Summary:.*An Array stores values/)
    })

    it("npm - missing query", async () => {
        await checkReply("npm", /provide a search query/)
    })

    it("npm - package URL", async () => {
        const url = "https://www.npmjs.com/package/example"
        const search = async (query: string, options: {sortBy: string}) => {
            assert.equal(query.trim(), "example")
            assert.equal(options.sortBy, "popularity")
            return [{name: "example", version: "1.2.3", links: {npm: url}, publisher: {username: "Alice"}, date}]
        }
        const {embed, text} = await withSDK("npm", "libnpmsearch", search, [url])
        assert.equal(embed?.url, url)
        assert.match(text, /example[\s\S]*Version:.*1\.2\.3[\s\S]*Publisher:.*Alice/)
    })

    it("patreon - age restriction", async () => {
        await checkReply("patreon", /age-restricted channels/)
    })

    it("tenor - GIF search", async () => {
        const sdk = {client: class { Search = {Query: async () => [gif]} }}
        const {text} = await withSDK("tenor", "tenorjs", sdk, ["test"])
        assert.match(text, /Test GIF/)
    })

    it("urban - age restriction", async () => {
        await checkReply("urban", /age-restricted channels/)
    })

    it("wattpad - missing query", async () => {
        await checkReply("wattpad", /provide a search query/)
    })

    it("xkcd - invalid ID", async () => {
        await checkReply("xkcd", /id is invalid/, ["invalid"])
    })

    it("xkcd - comic ID", async () => {
        await checkComic(["42"], [42], 42)
    })

    it("xkcd - comic URL", async () => {
        await checkComic(["https://xkcd.com/42/"], [42], 42)
    })

    it("xkcd - today", async () => {
        await checkComic(["today"], [undefined], 100)
    })

    it("xkcd - random comic", async () => {
        stub(Math, "random", () => 0.5)
        await checkComic([], [undefined, 50], 50)
    })

    it("youtube - missing query", async () => {
        await checkReply("youtube", /provide a search query/)
    })

    checkRoutes("website 2")
})