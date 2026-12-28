/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkImages} from "./provider"
import "mocha"

describe("waifu", () => {
    it("aqua - image list", async () => {
        await checkImages("aqua")
    })

    it("chino - image list", async () => {
        await checkImages("chino")
    })

    it("emilia - image list", async () => {
        await checkImages("emilia")
    })

    it("felt - image list", async () => {
        await checkImages("felt")
    })

    it("gab - image list", async () => {
        await checkImages("gabriel")
    })

    it("hibiki - image list", async () => {
        await checkImages("hibiki")
    })

    it("kanna - image list", async () => {
        await checkImages("kanna")
    })

    it("karen - image list", async () => {
        await checkImages("karen")
    })

    it("kisaragi - image list", async () => {
        await checkImages("kisaragi")
    })

    it("klee - image list", async () => {
        await checkImages("klee")
    })

    it("laffey - image list", async () => {
        await checkImages("laffey")
    })

    it("maika - image list", async () => {
        await checkImages("maika")
    })

    it("megumin - image list", async () => {
        await checkImages("megumin")
    })

    it("miku - image list", async () => {
        await checkImages("miku")
    })

    it("raphi - image list", async () => {
        await checkImages("raphi")
    })

    it("sagiri - image list", async () => {
        await checkImages("sagiri")
    })

    it("satania - image list", async () => {
        await checkImages("satania")
    })

    it("sistine - image list", async () => {
        await checkImages("sistine")
    })

    it("tapris - image list", async () => {
        await checkImages("tapris")
    })

    it("tohru - image list", async () => {
        await checkImages("tohru")
    })

    it("uzuki - image list", async () => {
        await checkImages("uzuki")
    })

    it("vigne - image list", async () => {
        await checkImages("vigne")
    })

    it("yayoi - image list", async () => {
        await checkImages("yayoi")
    })
})