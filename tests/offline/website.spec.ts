/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {withSDK} from "../mock"
import {checkReply} from "./scenario"
import {gif} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("website", () => {
    it("4chan - age restriction", async () => {
        await checkReply("4chan", /age-restricted channels/)
    })

    it("anilist - no matches", async () => {
        const sdk = class { searchEntry = {anime: async () => ({media: []})} }
        const {text} = await withSDK("anilist", "anilist-node", sdk, ["missing"])
        assert.match(text, /No results were found/)
    })

    it("bandcamp - missing query", async () => {
        await checkReply("bandcamp", /provide a search query/)
    })

    it("deviantart - age restriction", async () => {
        const sdk = {login: async () => ({})}
        const {text} = await withSDK("deviantart", "deviantart.ts", sdk, ["user"])
        assert.match(text, /age-restricted channels/)
    })

    it("giphy - GIF search", async () => {
        const sdk = () => ({search: async () => ({data: [gif]})})
        const {text} = await withSDK("giphy", "giphy-api", sdk, ["test"])
        assert.match(text, /Test GIF/)
    })

    it("google - age restriction", async () => {
        await checkReply("google", /age-restricted channels/)
    })

    it("images - age restriction", async () => {
        await checkReply("images", /age-restricted channels/)
    })

    it("mal - missing username", async () => {
        await checkReply("mal", /provide a search query/, ["user"])
    })

    it("pinterest - missing username", async () => {
        await checkReply("pinterest", /specify the user/, ["user"])
    })

    it("saucenao - missing query", async () => {
        await checkReply("saucenao", /provide a search query/)
    })

    it("soundcloud - missing query", async () => {
        await checkReply("soundcloud", /provide a search query/)
    })

    it("spotify - missing query", async () => {
        await checkReply("spotify", /provide a search query/)
    })

    it("trello - missing query", async () => {
        await checkReply("trello", /provide a search query/)
    })

    it("twitch - missing query", async () => {
        await checkReply("twitch", /provide a search query/)
    })

    it("wikipedia - age restriction", async () => {
        await checkReply("wikipedia", /age-restricted channels/)
    })

    checkRoutes("website")
})