/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {Collection, PermissionsBitField} from "discord.js"
import canvas from "@napi-rs/canvas"
import {Functions} from "../../structures/Functions"
import {caller, invoke, target} from "../mock"
import {checkReply} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("fun", () => {
    it("8ball - answer a question", async () => {
        stub(Math, "random", () => 0)
        await checkReply("8ball", /^Uhh\.\.\. maybe\? :tohruThink:$/, ["Will it rain?"])
    })

    it("8ball - missing question", async () => {
        await checkReply("8ball", /what are you asking/)
    })

    it("ascii", async () => {
        await checkReply("ascii", /ASCII/i, ["Test"])
    })

    it("chat - join global chat", async () => {
        await checkReply("chat", /now connected to the global chat/)
    })

    it("coin", async () => {
        await checkReply("coin", /^Flipped \*\*(heads|tails)\*\*! :\1:$/)
    })

    it("dice", async () => {
        stub(Functions, "timeout", async () => {})
        await checkReply("dice", /Rolled [1-6]!/)
    })

    it("embed - missing Manage Messages", async () => {
        const result = await invoke("embed", [], ({room}) => {
            stub(room, "permissionsFor", () => new PermissionsBitField())
        })
        assert.match(result.text, /Manage Messages/)
    })

    it("emojify - lowercase letters", async () => {
        await checkReply("emojify", /<:al:.*<:bl:/, ["ab"])
    })

    it("kaomoji - no matches", async () => {
        await checkReply("kaomoji", /No kaomoji/, ["xyzzyxyzzy"])
    })

    it("lenny - shrug", async () => {
        await checkReply("lenny", /ツ/, ["shrug"])
    })

    it("lenny - tableflip", async () => {
        await checkReply("lenny", /┻━┻/, ["tableflip"])
    })

    it("number - quit", async () => {
        const result = await invoke("number", [], ({room}) => {
            stub(room, "awaitMessages", async () => new Collection([["1", {content: "quit"}]]))
        })
        assert.match(result.last.content!, /correct number was/)
    })

    it("pickle - self", async () => {
        await checkReply("pickle", /Alice.*inches.*cm/)
    })

    it("react - missing emoji", async () => {
        await checkReply("react", /What reaction/)
    })

    it("reversetext - reverse text", async () => {
        await checkReply("reversetext", /^ *dlrow olleh$/, ["hello world"])
    })

    it("reversetext - missing text", async () => {
        await checkReply("reversetext", /did not provide any text/)
    })

    it("rps - rock against rock", async () => {
        stub(Math, "random", () => 0)
        await checkReply("rps", /draw/, ["rock"])
    })

    it("rps - paper against rock", async () => {
        stub(Math, "random", () => 0)
        await checkReply("rps", /won/, ["paper"])
    })

    it("rps - scissors against rock", async () => {
        stub(Math, "random", () => 0)
        await checkReply("rps", /lost/, ["scissors"])
    })

    it("say - echo text", async () => {
        await checkReply("say", /^Hello world *$/, ["Hello world"])
    })

    it("ship - missing users", async () => {
        await checkReply("ship", /mention two users/)
    })

    it("ship - two users and combined avatar", async () => {
        const avatar = new canvas.Canvas(8, 8).toBuffer("image/png")
        const load = canvas.loadImage
        const images = stub(canvas, "loadImage", async source => load(typeof source === "string" ? avatar : source))
        const {text, last} = await invoke("ship", [caller.id, target.id])
        assert.match(text, /Shipping Name:.*Alob/)
        const urls = images.slice(0, 2).map(([url]) => String(url))
        assert(urls[0].includes(caller.id) && urls[1].includes(target.id))
        const output = await load(last.files[0])
        assert.deepEqual([output.width, output.height], [384, 128])
    })

    it("slots", async () => {
        stub(Functions, "timeout", async () => {})
        await checkReply("slots", /Slot Machine/)
    })

    checkRoutes("fun")
})