/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {target} from "../mock"
import {checkReply} from "./scenario"
import {checkHttp, date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const bot = {username: "TestBot", avatarURL: image, clientId: target.id, owner: {username: "Bob"}, addedDate: date,
    owners: [target.id], tags: [], shortdesc: "Hello", prefix: "!", id: target.id, avatar: image, date}

describe("website 3", () => {
    it("bots - bot search", async () => {
        await checkHttp("bots", "test", /bots\?q=test/, {bots: [bot]}, /TestBot[\s\S]*Bob/)
    })

    it("flickr - missing username", async () => {
        await checkReply("flickr", /provide a search query/, ["user"])
    })

    it("gravatar - missing email", async () => {
        await checkReply("gravatar", /provide an email/)
    })

    it("stackexchange - missing query", async () => {
        await checkReply("stackexchange", /What do you want to search/)
    })

    it("steam - no matches", async () => {
        await checkHttp("steam", "portal", /term=portal/, {items: []}, /No results were found/)
    })

    it("topgg - bot search", async () => {
        await checkHttp("topgg", "test", /search=test/, {results: [bot]}, /TestBot[\s\S]*Bob/)
    })

    it("tumblr - missing blog", async () => {
        await checkReply("tumblr", /provide a search query/, ["blog"])
    })

    it("yelp - location without results", async () => {
        await checkHttp("yelp", "tacos [Paris]", /term=tacos&location=Paris/, {businesses: []}, /No results were found/)
    })

    checkRoutes("website 3")
})