/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {invoke, Payload, withSDK} from "../mock"
import {stub} from "../stub"
import {checkReply} from "./scenario"
import {date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const chibi = "https://example.org/chibi.png"
const laffey = {
    names: {en: "Laffey"}, _gid: 10117, nationality: "Eagle Union", wikiUrl: "https://azurlane.koumakan.jp/wiki/Laffey",
    misc: {artist: {name: "Kaede", urls: {Pixiv: "https://www.pixiv.net/users/1023957", Twitter: "https://twitter.com/yumesaki_kaede"}}},
    skins: [{name: "Default", image, chibi}]
}

const checkGallery = (reply: Payload) => {
    const buttons = reply.components?.flatMap(row => row.components.map(button => button.custom_id))
    for (const id of ["left", "right", "collapse", "download"]) assert(buttons?.includes(id))
    assert.equal(reply.embeds?.[0].footer?.text, "Page 1/2")
}

const wikiPage = (title: string, text: string) => ({data: {parse: {title, text}}})

describe("game", () => {
    it("azurlane - ship, artist links and skins", async () => {
        const newer = {...laffey, id: "10117", skins: [laffey.skins[0], {name: "Lazy Days", image: "https://example.org/lazy.png"}]}
        const get = async (url: string) => ({data: url.includes("AzurAPI/azurapi-js-setup") ? [laffey] : {10117: newer}})
        stub(axios, "get", async () => wikiPage("Laffey", "<h2><span id='Trivia'>Trivia</span></h2><p>Sleepy ship</p>"))
        const {last, embed, text} = await withSDK("azurlane", "axios", {get}, ["laffey"])
        assert.equal(embed?.url, laffey.wikiUrl)
        assert.equal(embed?.thumbnail?.url, chibi)
        assert.equal(embed?.image?.url, image)
        assert.match(text, /Laffey[\s\S]*Eagle Union[\s\S]*Kaede[\s\S]*Sleepy ship/)
        for (const url of Object.values(laffey.misc.artist.urls)) assert(text.includes(url))
        checkGallery(last)
    })

    it("azurlane - wiki URL and single skin", async () => {
        const ship = {...laffey, names: {en: "Kizuna AI"}, wikiUrl: "https://azurlane.koumakan.jp/wiki/Kizuna_AI"}
        stub(axios, "get", async () => ({data: {error: {code: "missingtitle"}}}))
        const {embed, last} = await withSDK("azurlane", "axios", {get: async () => ({data: [ship]})}, [ship.wikiUrl])
        assert.match(embed?.description ?? "", /Kizuna AI[\s\S]*None available!/)
        assert.equal(last.components?.length ?? 0, 0)
    })

    it("azurlane - random ship from newer catalogue", async () => {
        stub(Math, "random", () => 0)
        const ship = {names: {en: "Kisaragi"}, nationality: "Sakura Empire", wikiUrl: "https://azurlane.koumakan.jp/wiki/Kisaragi",
            thumbnail: chibi, skins: [{name: "Kisaragi", image}]}
        const get = async (url: string) => ({data: url.includes("Lycoris") ? {30131: ship} : []})
        stub(axios, "get", async () => wikiPage("Kisaragi", "<h2><span id='Bio'>Bio</span></h2><p>Destroyer</p>"))
        const {embed, text} = await withSDK("azurlane", "axios", {get}, [])
        assert.match(text, /Kisaragi[\s\S]*Sakura Empire[\s\S]*Destroyer/)
        assert.equal(embed?.thumbnail?.url, chibi)
    })

    it("azurlane - HDN Neptune when the original catalogue is unavailable", async () => {
        const ship = {skins: laffey.skins, names: {en: "Neptune"}, wikiUrl: "https://azurlane.koumakan.jp/wiki/Neptune"}
        const get = async (url: string) => {
            if (!url.includes("Lycoris")) throw new Error("Timeout")
            return {data: [{...ship, id: "29901", nationality: "Royal Navy"}, {...ship, id: "1010001", nationality: "Neptunia"}]}
        }
        stub(axios, "get", async () => ({data: {error: {code: "missingtitle"}}}))
        const {embed, text} = await withSDK("azurlane", "axios", {get}, ["HDN Neptune"])
        assert.equal(embed?.url, ship.wikiUrl + "_(Neptunia)")
        assert.match(text, /Neptunia/)
    })

    it("azurlane - unknown ship", async () => {
        const {text} = await withSDK("azurlane", "axios", {get: async () => ({data: [laffey]})}, ["unknown"])
        assert.match(text, /No results were found/)
    })

    it("azurlane - unavailable catalogues", async () => {
        const get = async () => { throw new Error("Timeout") }
        const {text} = await withSDK("azurlane", "axios", {get}, ["Laffey"])
        assert.equal(text, "Azur Lane data is currently unavailable.")
    })

    it("bluearchive - unknown character", async () => {
        await checkReply("bluearchive", /No results were found/, ["xyzzyxyzzy"])
    })

    it("genshin - attach character artwork with detected extensions", async () => {
        const icon = Buffer.from("RIFF0000WEBPVP8 ")
        const splash = Buffer.from("89504e470d0a1a0a", "hex")
        stub(axios, "get", async url => {
            if (url.endsWith("/klee/en.json")) return {data: {name: "Klee", nation: "Mondstadt", release: date}}
            if (url.endsWith("/klee/icon-big")) return {data: icon}
            if (url.endsWith("/klee/gacha-splash")) return {data: splash}
            throw new Error("Unexpected asset")
        })
        const {embed, last, text} = await invoke("genshin", ["klee"])
        assert.match(text, /Mondstadt/)
        assert.equal(embed?.thumbnail?.url, "attachment://icon-big.webp")
        assert.equal(embed?.image?.url, "attachment://gacha-splash.png")
        assert.deepEqual(last.files, [icon, splash])
    })

    it("genshin - use portrait when splash is missing and omit invalid icon", async () => {
        const portrait = Buffer.from("89504e470d0a1a0a", "hex")
        stub(axios, "get", async url => {
            if (url.endsWith("/yaoyao/en.json")) return {data: {name: "Yaoyao", release: date}}
            if (url.endsWith("/yaoyao/icon-big")) return {data: Buffer.from("invalid")}
            if (url.endsWith("/yaoyao/portrait")) return {data: portrait}
            throw new Error("Missing asset")
        })
        const {embed, last} = await invoke("genshin", ["yaoyao"])
        assert.equal(embed?.thumbnail, undefined)
        assert.equal(embed?.image?.url, "attachment://portrait.png")
        assert.deepEqual(last.files, [portrait])
    })

    it("kancolle - wiki URL, trivia and unique gallery images", async () => {
        const base = "https://static.wikia.nocookie.net/kancolle/images/a/ab/"
        const art = ["Kisaragi_Full", "Kisaragi_Full", "Other", "Kisaragi_Kai"]
            .map(name => `<a class="image" href="${base}${name}.png/revision/latest"></a>`).join("")
        const profile = `<div class="infobox-ship-card"><a href="${image}"></a></div>
            <h2><span id="Trivia">Trivia</span></h2><ul><li>Second ship</li></ul><h2>Quotes</h2><p>Unrelated</p>`
        const get = stub(axios, "get", async (_, options) => options?.params.page === "Kisaragi" ?
            wikiPage("Kisaragi", profile) : wikiPage("Kisaragi/Gallery", art))
        const url = "https://kancolle.fandom.com/wiki/Kisaragi"
        const {embed, last} = await invoke("kancolle", [url])
        assert.deepEqual(get.map(([, options]) => options?.params.page), ["Kisaragi", "Kisaragi/Gallery"])
        assert.equal(embed?.url, url)
        assert.equal(embed?.thumbnail?.url, image)
        assert.equal(embed?.image?.url, base + "Kisaragi_Full.png")
        assert.match(embed?.description ?? "", /Kisaragi[\s\S]*Second ship/)
        assert.doesNotMatch(embed?.description ?? "", /Unrelated/)
        checkGallery(last)
    })

    it("kancolle - random ship with one image", async () => {
        stub(Math, "random", () => 0)
        const art = "https://static.wikia.nocookie.net/kancolle/images/b/b8/Fubuki_Card.png"
        const get = stub(axios, "get", async () => wikiPage("Fubuki", `<a class="image" href="${art}"></a>`))
        const {embed, last} = await invoke("kancolle")
        assert.equal(get[0][1]?.params.page, "Fubuki")
        assert.equal(embed?.image?.url, art)
        assert.equal(last.components?.length ?? 0, 0)
    })

    it("kancolle - unknown ship", async () => {
        stub(axios, "get", async () => ({data: {error: {code: "missingtitle"}}}))
        await checkReply("kancolle", /No results were found/, ["unknown"])
    })

    it("kancolle - empty gallery", async () => {
        stub(axios, "get", async () => wikiPage("Kisaragi", "<p>No artwork</p>"))
        await checkReply("kancolle", /No results were found/, ["Kisaragi"])
    })

    it("kancolle - unavailable wiki", async () => {
        stub(axios, "get", async () => { throw new Error("Timeout") })
        await checkReply("kancolle", /temporarily unavailable/, ["Kisaragi"])
    })

    it("minesweeper - spoiler board", async () => {
        await checkReply("minesweeper", /:mineBomb:/, ["spoiler", "5", "5"])
    })

    it("osu - missing username", async () => {
        await checkReply("osu", /provide a search query/, ["user"])
    })

    checkRoutes("game")
})