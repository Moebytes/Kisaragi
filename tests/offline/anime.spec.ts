/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {withSDK} from "../mock"
import {checkReply} from "./scenario"
import {checkHttp, checkList, checkNeko, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const checkKitsu = async (name: string) => {
    const attributes = {slug: "test-title", titles: {en_jp: "Test Title", ja_jp: "日本語"}, posterImage: {original: image},
        startDate: date, endDate: date, synopsis: "A short synopsis", episodeCount: 12, chapterCount: 36}
    const url = `https://kitsu.io/${name}/test-title`
    const lookup = async (query: string) => {
        assert.equal(query.trim(), "test title")
        return JSON.stringify({data: [{attributes}]})
    }
    const {embed, text} = await withSDK(name, "node-weeb", {[name]: lookup}, [url])
    assert.equal(embed?.url, url)
    assert.equal(embed?.image?.url, image)
    assert.match(text, /Test Title[\s\S]*日本語[\s\S]*A short synopsis/)
}

describe("anime", () => {
    it("anime - missing query", async () => {
        await checkReply("anime", /provide a search query/)
    })

    it("anime - Kitsu URL", async () => {
        await checkKitsu("anime")
    })

    it("anime - no results", async () => {
        const lookup = async () => JSON.stringify({data: []})
        const {text} = await withSDK("anime", "node-weeb", {anime: lookup}, ["unknown"])
        assert.match(text, /No results were found/)
    })

    it("animebooks - Python books", async () => {
        await checkHttp("animebooks", "python", /language\/python/, [image], /Programming Books/)
    })

    it("animequote", async () => {
        await checkReply("animequote", /Quote/i)
    })

    it("chibi - image list and pagination", async () => {
        await checkList("chibi")
    })

    it("kawaii - image list and pagination", async () => {
        await checkList("kawaii")
    })

    it("kitsune - fox image", async () => {
        await checkNeko("kitsune", "foxGirl")
    })

    it("manga - missing query", async () => {
        await checkReply("manga", /provide a search query/)
    })

    it("manga - Kitsu URL", async () => {
        await checkKitsu("manga")
    })

    it("manga - no results", async () => {
        const lookup = async () => JSON.stringify({data: []})
        const {text} = await withSDK("manga", "node-weeb", {manga: lookup}, ["unknown"])
        assert.match(text, /No results were found/)
    })

    it("neko - GIF", async () => {
        await checkNeko("neko", "nekoGif", ["gif"])
    })

    it("pixiv - age restriction", async () => {
        await checkReply("pixiv", /age-restricted channels/)
    })

    it("stockings - image list and pagination", async () => {
        await checkList("stockings")
    })

    it("trace - no image", async () => {
        await checkReply("trace", /What image do you want to trace/)
    })

    it("ugoira - age restriction", async () => {
        await checkReply("ugoira", /age-restricted channels/)
    })

    checkRoutes("anime")
})