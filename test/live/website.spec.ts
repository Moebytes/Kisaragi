/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive} from "./provider"
import "mocha"

describe("website", () => {
    it("anilist - user Josh", async () => {
        await checkLive("anilist", ["user", "Josh"], /Josh/i, "anilist.co/user/")
    })

    it.skip("giphy - SDK sends the API key over HTTP")

    it("mal - Cowboy Bebop", async () => {
        await checkLive("mal", ["Cowboy Bebop"], /Cowboy Bebop/i, "myanimelist.net/anime/")
    })
})