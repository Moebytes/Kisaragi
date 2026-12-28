/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {stub} from "../stub"
import {invoke, caller, target, withSDK} from "../mock"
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

    it("mal - top anime", async () => {
        const get = stub(axios, "get", async url => url.endsWith("topanime.php") ?
            {data: '<div class="ranking-list"><a href="https://myanimelist.net/anime/1/Cowboy_Bebop"></a></div>'} :
            {data: '<h1>Cowboy Bebop</h1><span class="ranked"><strong>#1</strong></span>'})
        const {text} = await invoke("mal")
        assert.equal(get[1][0], "https://myanimelist.net/anime/1")
        assert.match(text, /Cowboy Bebop.*#1/is)
    })

    it("mal - character search", async () => {
        const get = stub(axios, "get", async url => url.endsWith(".json") ?
            {data: {categories: [{type: "character", items: [{id: 1}]}]}} :
            {data: '<div id="content"><h1>Spike Spiegel</h1><h2 class="normal_header">Spike (スパイク)</h2>Bounty hunter<div></div>' +
                '<a href="https://myanimelist.net/anime/1">Cowboy Bebop</a>Member Favorites: 42</div>'})
        const {text, embed} = await invoke("mal", ["character", "Spike"])
        assert.deepEqual(get[0][1]?.params, {type: "character", keyword: "Spike"})
        assert.equal(embed?.url, "https://myanimelist.net/character/1")
        assert.match(text, /Spike Spiegel.*スパイク.*Cowboy Bebop.*42.*Bounty hunter/is)
    })

    it("mal - anime URL uses the ID", async () => {
        const get = stub(axios, "get", async () => ({data: '<h1>Example</h1><div><span class="dark_text">Episodes:</span> 12</div>'}))
        const {text} = await invoke("mal", ["https://myanimelist.net/anime/42/Example"])
        assert.equal(get[0][0], "https://myanimelist.net/anime/42")
        assert.match(text, /Example.*Episodes:.*12/is)
    })

    it("mal - profile URL with private fields", async () => {
        stub(axios, "get", async () => ({data: '<div class="user-status"><span class="user-status-title">Joined</span>' +
            '<span>May 1, 2021</span></div><div class="stats anime">Days: 7.4 Episodes123 Total Entries42</div>'}))
        const {text} = await invoke("mal", ["https://myanimelist.net/profile/Alice"])
        assert.match(text, /Alice.*May 1, 2021.*Birthday:.*Unknown.*7\.4.*123.*42/is)
    })

    it("mal - no matches", async () => {
        stub(axios, "get", async () => ({data: {categories: []}}))
        await checkReply("mal", /No results were found/, ["xyz"])
    })

    it("pinterest - missing username", async () => {
        await checkReply("pinterest", /specify the user/, ["user"])
    })

    for (const [label, input, part] of [
        ["own avatar", "me", caller.id], ["guild icon", "guild", "guild-icon"],
        ["user ID", target.id, target.id], ["mention", `<@${target.id}>`, target.id],
        ["image URL", "https://example.org/123456789012345678.png?a=1&b=2", "a=1&b=2"]
    ]) {
        it(`reverseimage - ${label}`, async () => {
            const get = stub(axios, "get", async () => ({data: '<div class="CbirSites-ItemTitle"><a href="https://example.org/source">Source page</a></div>'}))
            const {embed, text} = await invoke("reverseimage", [input])
            const url = get[0][1]?.params.url
            assert(url.includes(part))
            assert.equal(embed?.thumbnail?.url, url)
            assert.equal(new URL(embed!.url!).searchParams.get("url"), url)
            assert.match(text, /example.org\/source.*Source page/is)
            assert(text.includes(`[**Google**](https://lens.google.com/uploadbyurl?url=${encodeURIComponent(url)})`))
        })
    }

    it("reverseimage - last attachment with no matches", async () => {
        stub(axios, "get", async () => ({data: ""}))
        const {embed, text} = await invoke("reverseimage", [], ({client}) => {
            stub(client, "fetchLastAttachment", async () => "https://example.org/latest.png")
        })
        assert.equal(embed?.thumbnail?.url, "https://example.org/latest.png")
        assert.match(text, /No results/)
        assert(text.includes(`[**Search on Google**](${embed?.url})`))
    })

    it("reverseimage - fallback avatar", async () => {
        stub(axios, "get", async () => { throw new Error("Timeout") })
        const {embed} = await invoke("reverseimage")
        assert(embed?.thumbnail?.url.includes(caller.id))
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