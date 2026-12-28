/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive} from "./provider"
import "mocha"

describe("japanese", () => {
    it("jisho - 猫", async () => {
        await checkLive("jisho", ["猫"], /cat/i, "jisho.org/search/")
    })

    it("translate - en こんにちは", async () => {
        await checkLive("translate", ["en", "こんにちは"], /hello|good (day|afternoon)/i)
    })
})