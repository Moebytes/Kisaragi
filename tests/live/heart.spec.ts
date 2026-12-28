/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive} from "./provider"
import "mocha"

describe("heart", () => {
    it("cuddle - no target", async () => {
        await checkLive("cuddle", [], /Alice.*someone/)
    })

    it("hug - no target", async () => {
        await checkLive("hug", [], /Alice.*someone/)
    })

    it("kiss - no target", async () => {
        await checkLive("kiss", [], /Alice.*someone/)
    })

    it("pat - no target", async () => {
        await checkLive("pat", [], /Alice.*someone/)
    })

    it("slap - no target", async () => {
        await checkLive("slap", [], /Alice.*someone/)
    })

    it("smug - no target", async () => {
        await checkLive("smug", [], /Alice.*someone/)
    })

    it("tickle - no target", async () => {
        await checkLive("tickle", [], /Alice.*someone/)
    })
})