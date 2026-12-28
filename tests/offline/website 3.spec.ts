/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {stub} from "../stub"
import {invoke, target} from "../mock"
import {checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const bot = {username: "TestBot", avatarURL: image, clientId: target.id, owner: {username: "Bob"}, addedDate: date,
    owners: [target.id], tags: [], shortdesc: "Hello", prefix: "!", id: target.id, avatar: image, date}

describe("website 3", () => {
    it("bots - bot search", async () => {
        await checkHttp("bots", "test", /bots\?q=test/, {bots: [bot]}, /TestBot[\s\S]*Bob/)
    })

    it("flickr - missing username", async () => {
        await checkReply("flickr", /provide a search query/, ["user"])
    })

    it("gravatar - missing email", async () => {
        await checkReply("gravatar", /provide an email/)
    })

    it("musescore - score details and download menu", async () => {
        const url = "https://musescore.com/user/1/scores/123"
        const scores = [{title: "Example", share: {publicUrl: url}, user: {name: "Alice", url: "https://musescore.com/user/1"},
            thumbnails: {original: image}, pages_count: 4, hits: 125, comments_count: 0}]
        const store = JSON.stringify({store: {page: {data: {scores}}}})
        const get = stub(axios, "get", async () => ({data: `<div class="js-store" data-content='${store}'></div>`}))
        const {embed, text} = await invoke("musescore", ["example"])
        assert.equal(get[0][1]?.params.text, "example")
        assert.equal(embed?.url, url)
        assert.equal(embed?.image?.url, image)
        assert.match(text, /Example.*Alice.*4.*125.*Comments:.*0.*Download/is)
    })

    it("musescore - indexed score when browser verification is required", async () => {
        const url = "https://musescore.com/user/123/scores/456"
        const html = `<ol><li><a href="${url}?ref=test">Bach</a><div><span class="util-Text--sub">2024/2/2</span>
            Prelude arranged by Alice for Piano</div></li><li><a href="https://musescore.com/user/3">Unrelated</a></li></ol>`
        stub(axios, "get", async endpoint => {
            if (endpoint.startsWith("https://musescore.com")) throw new Error("403")
            return {data: html}
        })
        const {embed, text} = await invoke("musescore", ["bach"])
        assert.equal(embed?.url, url)
        assert.match(text, /Bach.*Alice.*2024.*Prelude.*Download/is)
        assert.doesNotMatch(text, /undefined|NaN|Unrelated/)
    })

    it("musescore - no matches", async () => {
        stub(axios, "get", async () => ({data: "<ol></ol>"}))
        await checkReply("musescore", /No results were found/, ["xyz"])
    })

    it("stackexchange - missing query", async () => {
        await checkReply("stackexchange", /What do you want to search/)
    })

    it("steam - no matches", async () => {
        await checkHttp("steam", "portal", /term=portal/, {items: []}, /No results were found/)
    })

    it("topgg - bot search", async () => {
        await checkHttp("topgg", "test", /search=test/, {results: [bot]}, /TestBot[\s\S]*Bob/)
    })

    it("tumblr - missing blog", async () => {
        await checkReply("tumblr", /provide a search query/, ["blog"])
    })

    it("yelp - location without results", async () => {
        await checkHttp("yelp", "tacos [Paris]", /term=tacos&location=Paris/, {businesses: []}, /No results were found/)
    })

    checkRoutes("website 3")
})