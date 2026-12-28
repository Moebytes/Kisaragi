/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkList} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("waifu", () => {
    it("aqua - image list and pagination", async () => {
        await checkList("aqua")
    })

    it("chino - image list and pagination", async () => {
        await checkList("chino")
    })

    it("emilia - image list and pagination", async () => {
        await checkList("emilia")
    })

    it("felt - image list and pagination", async () => {
        await checkList("felt")
    })

    it("gab - image list and pagination", async () => {
        await checkList("gab", "gabriel")
    })

    it("hibiki - image list and pagination", async () => {
        await checkList("hibiki")
    })

    it("kanna - image list and pagination", async () => {
        await checkList("kanna")
    })

    it("karen - image list and pagination", async () => {
        await checkList("karen")
    })

    it("kisaragi - image list and pagination", async () => {
        await checkList("kisaragi")
    })

    it("klee - image list and pagination", async () => {
        await checkList("klee")
    })

    it("laffey - image list and pagination", async () => {
        await checkList("laffey")
    })

    it("maika - image list and pagination", async () => {
        await checkList("maika")
    })

    it("megumin - image list and pagination", async () => {
        await checkList("megumin")
    })

    it("miku - image list and pagination", async () => {
        await checkList("miku")
    })

    it("raphi - image list and pagination", async () => {
        await checkList("raphi")
    })

    it("sagiri - image list and pagination", async () => {
        await checkList("sagiri")
    })

    it("satania - image list and pagination", async () => {
        await checkList("satania")
    })

    it("sistine - image list and pagination", async () => {
        await checkList("sistine")
    })

    it("tapris - image list and pagination", async () => {
        await checkList("tapris")
    })

    it("tohru - image list and pagination", async () => {
        await checkList("tohru")
    })

    it("uzuki - image list and pagination", async () => {
        await checkList("uzuki")
    })

    it("vigne - image list and pagination", async () => {
        await checkList("vigne")
    })

    it("yayoi - image list and pagination", async () => {
        await checkList("yayoi")
    })

    checkRoutes("waifu")
})