/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("booru", () => {
    it("danbooru - age restriction", async () => {
        await checkReply("danbooru", /age-restricted channels/)
    })

    it("gelbooru - age restriction", async () => {
        await checkReply("gelbooru", /age-restricted channels/)
    })

    it("konachan - age restriction", async () => {
        await checkReply("konachan", /age-restricted channels/)
    })

    it("moepictures - post search", async () => {
        await checkHttp("moepictures", "test", /search\/posts/, [{images: [{pixelHash: "abc"}], rating: "cute", postID: 3, slug: "test",
            title: "Flower", artist: "Iris", posted: date, commentary: "Spring"}], /Flower[\s\S]*Iris/)
    })

    it("safebooru - age restriction", async () => {
        await checkReply("safebooru", /age-restricted channels/)
    })

    it("yandere - age restriction", async () => {
        await checkReply("yandere", /age-restricted channels/)
    })

    it("zerochan - post ID", async () => {
        await checkHttp("zerochan", "123", /123\?json/, {id: 123, width: 640, height: 480, tags: ["landscape"], full: image}, /landscape/)
    })

    checkRoutes("booru")
})