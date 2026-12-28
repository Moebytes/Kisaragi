/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive} from "./provider"
import "mocha"

describe("game", () => {
    it("azurlane - Laffey", async () => {
        await checkLive("azurlane", ["Laffey"], /Laffey/i, "azurlane.koumakan.jp/")
    })

    it("genshin - klee", async () => {
        await checkLive("genshin", ["klee"], /Klee[\s\S]*Mondstadt/i, "genshin-impact.fandom.com/")
    })

    it("kancolle - Kisaragi", async () => {
        await checkLive("kancolle", ["Kisaragi"], /Kisaragi/i, "kancolle.fandom.com/")
    })
})