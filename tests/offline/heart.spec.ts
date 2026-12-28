/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {target} from "../mock"
import {checkNeko} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("heart", () => {
    it("cuddle - no target", async () => {
        await checkNeko("cuddle")
    })

    it("cuddle - selected user", async () => {
        await checkNeko("cuddle", "cuddle", [target.id])
    })

    it("hug - no target", async () => {
        await checkNeko("hug")
    })

    it("hug - selected user", async () => {
        await checkNeko("hug", "hug", [target.id])
    })

    it("kiss - no target", async () => {
        await checkNeko("kiss")
    })

    it("kiss - selected user", async () => {
        await checkNeko("kiss", "kiss", [target.id])
    })

    it("pat - no target", async () => {
        await checkNeko("pat")
    })

    it("pat - selected user", async () => {
        await checkNeko("pat", "pat", [target.id])
    })

    it("slap - no target", async () => {
        await checkNeko("slap")
    })

    it("slap - selected user", async () => {
        await checkNeko("slap", "slap", [target.id])
    })

    it("smug - no target", async () => {
        await checkNeko("smug")
    })

    it("smug - selected user", async () => {
        await checkNeko("smug", "smug", [target.id])
    })

    it("tickle - no target", async () => {
        await checkNeko("tickle")
    })

    it("tickle - selected user", async () => {
        await checkNeko("tickle", "tickle", [target.id])
    })

    checkRoutes("heart")
})