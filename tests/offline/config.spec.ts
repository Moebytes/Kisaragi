/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import canvas from "@napi-rs/canvas"
import {AttachmentBuilder, Message} from "discord.js"
import {EventEmitter} from "events"
import {Images} from "../../structures/Images"
import {stub} from "../stub"
import {SQLQuery} from "../../structures/SQLQuery"
import {caller, invoke, makeDiscord} from "../mock"
import {checkPermission, checkReply, grantRole} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("config", () => {
    it("auto - administrator required", async () => {
        await checkPermission("auto", /configure the server's administrator role/)
    })

    it("auto - deny with all options", async () => {
        await checkPermission("auto", /configure the server's administrator role/, ["test", "test", "test"])
    })

    it("config - administrator required", async () => {
        await checkPermission("config", /configure the server's administrator role/)
    })

    it("config - deny with all options", async () => {
        await checkPermission("config", /configure the server's administrator role/, ["test"])
    })

    it("detect - administrator required", async () => {
        await checkPermission("detect", /configure the server's administrator role/)
    })

    it("detect - deny with all options", async () => {
        await checkPermission("detect", /configure the server's administrator role/, ["test"])
    })

    it("detectignore - administrator required", async () => {
        await checkPermission("detectignore", /configure the server's administrator role/)
    })

    it("detectignore - deny with all options", async () => {
        await checkPermission("detectignore", /configure the server's administrator role/, ["test", "test"])
    })

    it("gallery - administrator required", async () => {
        await checkPermission("gallery", /configure the server's administrator role/)
    })

    it("gallery - deny with all options", async () => {
        await checkPermission("gallery", /configure the server's administrator role/, ["test", "test"])
    })

    it("leave - administrator required", async () => {
        await checkPermission("leave", /configure the server's administrator role/)
    })

    it("leave - deny with all options", async () => {
        await checkPermission("leave", /configure the server's administrator role/, ["test"])
    })

    it("logs - moderator required", async () => {
        await checkPermission("logs", /configure the server's moderator role/)
    })

    it("logs - deny with all options", async () => {
        await checkPermission("logs", /configure the server's moderator role/, ["test", "channel"])
    })

    it("pinboard - moderator required", async () => {
        await checkPermission("pinboard", /configure the server's moderator role/)
    })

    it("pinboard - deny with all options", async () => {
        await checkPermission("pinboard", /configure the server's moderator role/, ["test"])
    })

    it("prefix - administrator required", async () => {
        await checkPermission("prefix", /configure the server's administrator role/)
    })

    it("prefix - deny with all options", async () => {
        await checkPermission("prefix", /configure the server's administrator role/, ["test"])
    })

    it("prefix - save guild prefix", async () => {
        grantRole()
        const update = stub(SQLQuery, "updatePrefix")
        const {text, guild} = await invoke("prefix", ["!?"])
        assert.match(text, /changed to !\?/)
        const [[message, prefix]] = update
        assert.equal(message.guild?.id, guild.id)
        assert.equal(prefix, "!?")
    })

    it("reactionroles - moderator required", async () => {
        await checkPermission("reactionroles", /configure the server's moderator role/)
    })

    it("reactionroles - deny with all options", async () => {
        await checkPermission("reactionroles", /configure the server's moderator role/, ["test", "test", "test"])
    })

    it("selfrole - moderator required", async () => {
        await checkPermission("selfrole", /configure the server's moderator role/)
    })

    it("selfrole - deny with all options", async () => {
        await checkPermission("selfrole", /configure the server's moderator role/, ["test"])
    })

    it("selfroles - empty role list", async () => {
        await checkReply("selfroles", /Self Role List/)
    })

    it("source - administrator required", async () => {
        await checkPermission("source", /configure the server's administrator role/)
    })

    it("source - deny with all options", async () => {
        await checkPermission("source", /configure the server's administrator role/, ["test", "test"])
    })

    it("starboard - moderator required", async () => {
        await checkPermission("starboard", /configure the server's moderator role/)
    })

    it("starboard - deny with all options", async () => {
        await checkPermission("starboard", /configure the server's moderator role/, ["test", "test"])
    })

    it("welcome - administrator required", async () => {
        await checkPermission("welcome", /configure the server's administrator role/)
    })

    it("welcome - deny with all options", async () => {
        await checkPermission("welcome", /configure the server's administrator role/, ["test"])
    })

    const mockAvatar = () => {
        const png = new canvas.Canvas(8, 8).toBuffer("image/png")
        const load = canvas.loadImage
        stub(canvas, "loadImage", source => load(typeof source === "string" ? png : source))
        return png
    }

    for (const [name, file] of [["welcome", "WOYlL17.gif"], ["leave", "3KoLVtn.gif"]]) {
        it(`${name} - retries a rate-limited Imgur background through Rimgo`, async () => {
            const {client, guild, room} = makeDiscord()
            const images = new Images(client, {channel: room} as Message)
            const gif = Buffer.from("R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==", "base64")
            const get = stub(axios, "get", async url => {
                if (url === `https://i.imgur.com/${file}`) throw {response: {status: 429}}
                return {data: gif}
            })
            const raw = await images.createCanvas(guild.members.cache.get(caller.id)!, [`https://i.imgur.com/${file}`],
                "username", "rainbow", false, false, "off")
            assert(raw instanceof AttachmentBuilder)
            assert.deepEqual(raw.attachment, gif)
            assert.deepEqual(get.map(([url]) => url), [`https://i.imgur.com/${file}`, `https://ri.bcow.xyz/${file}`])
        })

        it(`${name} - renders a plain preview when the image host returns HTML`, async () => {
            mockAvatar()
            stub(SQLQuery, "run", async ({text, values}) => {
                if (text.includes("admin role")) return [[values![0]]]
                if (text.includes("bg images")) return [[["https://example.org/test.gif"]]]
                if (text.includes("bg text")) return [["username"]]
                return [["on"]]
            })
            stub(axios, "get", async url => url.startsWith("https://is.gd/") ?
                {data: {shorturl: "https://is.gd/test"}} : {data: Buffer.from("<html>Unavailable</html>")})
            const {embed, last} = await invoke(name, [], ({room}) => {
                stub(room, "createMessageCollector", () => {
                    const collector = new EventEmitter()
                    setImmediate(() => collector.emit("end"))
                    return collector
                })
            })
            assert.equal(embed?.image?.url, "attachment://welcome.jpg")
            const output = await canvas.loadImage(last.files[0])
            assert.deepEqual([output.width, output.height], [700, 250])
        })
    }

    it("welcome - uses the actual image format even for a .gif URL", async () => {
        const {client, guild, room} = makeDiscord()
        const images = new Images(client, {channel: room} as Message)
        const png = mockAvatar()
        const get = stub(axios, "get", async () => ({data: png}))
        const card = await images.createCanvas(guild.members.cache.get(caller.id)!, "https://example.org/test.gif", "username", "rainbow")
        assert(card instanceof AttachmentBuilder && Buffer.isBuffer(card.attachment))
        const output = await canvas.loadImage(card.attachment)
        assert.deepEqual([output.width, output.height], [700, 250])
        assert.equal(get.length, 1)
    })

    it("leave - never forwards signed URLs or other hosts to the proxy", async () => {
        mockAvatar()
        const {client, guild, room} = makeDiscord()
        const images = new Images(client, {channel: room} as Message)
        const get = stub(axios, "get", async () => { throw {response: {status: 429}} })
        const urls = ["https://i.imgur.com/test.gif?token=private", "https://example.org/test.gif"]
        for (const url of urls) {
            const card = await images.createCanvas(guild.members.cache.get(caller.id)!, url, "username", "rainbow")
            assert(card instanceof AttachmentBuilder)
        }
        assert.deepEqual(get.map(([url]) => url), urls)
    })

    checkRoutes("config")
})
