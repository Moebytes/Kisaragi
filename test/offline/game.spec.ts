/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("game", () => {
    it("azurlane - ship search", async () => {
        await checkHttp("azurlane", "Laffey", /wiki\/Laffey/i, "https://azurlane.netojuu.com/images/Laffey.png https://azurlane.netojuu.com/images/chibi.png", /Laffey/)
    })

    it("bluearchive - unknown character", async () => {
        await checkReply("bluearchive", /No results were found/, ["xyzzyxyzzy"])
    })

    it("genshin - character search", async () => {
        await checkHttp("genshin", "klee", /characters\/klee/, {name: "Klee", id: "klee", nation: "Mondstadt", release: date}, /Mondstadt/)
    })

    it("kancolle - ship gallery", async () => {
        await checkHttp("kancolle", "Kisaragi", /wiki\/Kisaragi/i, `<title>Kisaragi | Wiki</title><div class="infobox-ship-card"><a href="${image}">https://static.wikia.nocookie.net/kancolle/images/Kisaragi.png`, /Kisaragi/)
    })

    it("minesweeper - spoiler board", async () => {
        await checkReply("minesweeper", /:mineBomb:/, ["spoiler", "5", "5"])
    })

    it("osu - missing username", async () => {
        await checkReply("osu", /provide a search query/, ["user"])
    })

    checkRoutes("game")
})