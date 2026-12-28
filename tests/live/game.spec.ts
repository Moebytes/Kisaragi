/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {Payload} from "../mock"
import {checkLive} from "./provider"
import "mocha"

const checkGallery = (reply: Payload) => {
    const embed = reply.embeds?.[0]
    assert.match(embed?.image?.url ?? "", /^https:\/\//)
    assert.match(embed?.thumbnail?.url ?? "", /^https:\/\//)
    const buttons = reply.components?.flatMap(row => row.components.map(button => button.custom_id))
    for (const id of ["left", "right", "collapse", "download"]) assert(buttons?.includes(id), `Missing ${id} button`)
}

describe("game", () => {
    it("azurlane - Laffey", async () => {
        const reply = await checkLive("azurlane", ["laffey"], /Laffey.*Eagle Union.*pixiv\.net.*twitter\.com/is,
            "azurlane.koumakan.jp/wiki/Laffey")
        checkGallery(reply)
    })

    it("azurlane - Neptune", async () => {
        const reply = await checkLive("azurlane", ["Neptune"], /Neptune.*Royal Navy/is)
        assert.equal(reply.embeds?.[0].url, "https://azurlane.koumakan.jp/wiki/Neptune")
    })

    it("azurlane - HDN Neptune", async () => {
        await checkLive("azurlane", ["HDN Neptune"], /Neptune.*Neptunia/is, "Neptune_(Neptunia)")
    })

    it("azurlane - newer ship by wiki link", async () => {
        const url = "https://azurlane.koumakan.jp/wiki/Kearsarge"
        checkGallery(await checkLive("azurlane", [url], /Kearsarge.*Eagle Union/is, url))
    })

    it("genshin - klee", async () => {
        const reply = await checkLive("genshin", ["klee"], /Klee[\s\S]*Mondstadt/i, "genshin-impact.fandom.com/")
        assert.equal(reply.files.length, 2)
        assert.match(reply.embeds?.[0].thumbnail?.url ?? "", /^attachment:\/\/icon-big\./)
        assert.match(reply.embeds?.[0].image?.url ?? "", /^attachment:\/\/gacha-splash\./)
    })

    it("kancolle - Kisaragi", async () => {
        const reply = await checkLive("kancolle", ["kisaragi"], /Kisaragi.*1941/is, "kancolle.fandom.com/wiki/Kisaragi")
        checkGallery(reply)
    })

    it("kancolle - Fubuki wiki link", async () => {
        const url = "https://kancolle.fandom.com/wiki/Fubuki"
        checkGallery(await checkLive("kancolle", [url], /Fubuki/i, url))
    })
})