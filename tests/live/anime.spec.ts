/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkImages, checkLive} from "./provider"
import "mocha"

describe("anime", () => {
    it("anime - Cowboy Bebop", async () => {
        await checkLive("anime", ["Cowboy Bebop"], /Cowboy Bebop/i, "kitsu.io/anime/")
    })

    it("animebooks - python", async () => {
        await checkLive("animebooks", ["python"], /Programming Books/)
    })

    it("chibi - image list", async () => {
        await checkImages("chibi")
    })

    it("kawaii - image list", async () => {
        await checkImages("kawaii")
    })

    it("kitsune - image", async () => {
        await checkLive("kitsune", [], /Kitsune/i)
    })

    it("manga - One Piece", async () => {
        await checkLive("manga", ["One Piece"], /One Piece/i, "kitsu.io/manga/")
    })

    it("neko - gif", async () => {
        await checkLive("neko", ["gif"], /Neko/i)
    })

    it("stockings - image list", async () => {
        await checkImages("stockings")
    })
})