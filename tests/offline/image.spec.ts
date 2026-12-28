/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {Collection} from "discord.js"
import sharp from "sharp"
import {catalog, instantiate, invoke, makeDiscord, Value} from "../mock"
import {checkReply} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

const url = "https://example.org/test.png"
const raw = Buffer.from(Array.from({length: 16 * 12 * 3}, (_, i) => i * 31 % 251))
let png: Buffer

const checkModal = async (name: string) => {
    const item = catalog.get(name)!
    const {client, interaction, submit, modals, replies} = makeDiscord()
    const input = interaction(item.context.name, [], undefined, item.context.type)
    const id = `${name}-modal`
    const response = submit(id, "2")
    stub(input, "awaitModalSubmit", async ({filter}) => {
        assert(filter)
        assert(await filter(response, new Collection()))
        return response
    })
    stub(globalThis, "fetch", async requested => {
        assert.equal(requested, url)
        return new Response(new Uint8Array(png))
    })
    await instantiate(client, name, input).run([name, String(input.options.data[0].value)])
    assert.equal(modals[0].custom_id, id)
    assert.equal(modals[0].components[0].components[0].custom_id, "factor-input")
    assert(response.replied)
    assert.equal(replies[0].files.length, 1)
}

const checkImage = async (name: string, args: Value[], width = 16, height = 12) => {
    const fetch = stub(globalThis, "fetch", async () => new Response(new Uint8Array(png)))
    const {last, input} = await invoke(name, [...args, url])
    assert.deepEqual(fetch.map(([url]) => url), [url])
    assert(input.deferred)
    assert.equal(last.files.length, 1)
    const {data, info} = await sharp(last.files[0]).ensureAlpha().raw().toBuffer({resolveWithObject: true})
    assert.deepEqual([info.width, info.height], [width, height])
    assert.notDeepEqual(data, await sharp(png).ensureAlpha().raw().toBuffer())
    if (name === "greyscale") assert.equal(data[0], data[1])
    if (name === "invert") assert.equal(data[0], 255 - raw[0])
    if (name === "flip") assert.equal(data[0], raw[3 * (args[0] === "vertical" ? 16 * 11 : 15)])
}

describe("image", () => {
    before(async () => {
        png = await sharp(raw, {raw: {width: 16, height: 12, channels: 3}}).png().toBuffer()
    })

    it("blur - with URL", async () => {
        await checkImage("blur", [2])
    })

    it("blur - without URL", async () => {
        await checkReply("blur", /Could not find an image/, [2])
    })

    it("brightness - with URL", async () => {
        await checkImage("brightness", [50])
    })

    it("brightness - without URL", async () => {
        await checkReply("brightness", /Could not find an image/, [50])
    })

    it("brightness - context menu modal", async () => {
        await checkModal("brightness")
    })

    it("contrast - with URL", async () => {
        await checkImage("contrast", [30])
    })

    it("contrast - without URL", async () => {
        await checkReply("contrast", /Could not find an image/, [30])
    })

    it("contrast - context menu modal", async () => {
        await checkModal("contrast")
    })

    it("crop - with URL", async () => {
        await checkImage("crop", [2, 3, 5, 7], 5, 7)
    })

    it("crop - without URL", async () => {
        await checkReply("crop", /Could not find an image/, [2, 3, 5])
    })

    it("flip - horizontal", async () => {
        await checkImage("flip", ["horizontal"])
    })

    it("flip - vertical", async () => {
        await checkImage("flip", ["vertical"])
    })

    it("flip - without URL", async () => {
        await checkReply("flip", /Could not find an image/, [])
    })

    it("greyscale - with URL", async () => {
        await checkImage("greyscale", [])
    })

    it("greyscale - without URL", async () => {
        await checkReply("greyscale", /Could not find an image/, [])
    })

    it("hue - with URL", async () => {
        await checkImage("hue", [120])
    })

    it("hue - without URL", async () => {
        await checkReply("hue", /Could not find an image/, [120])
    })

    it("invert - with URL", async () => {
        await checkImage("invert", [])
    })

    it("invert - without URL", async () => {
        await checkReply("invert", /Could not find an image/, [])
    })

    it("lightness - with URL", async () => {
        await checkImage("lightness", [20])
    })

    it("lightness - without URL", async () => {
        await checkReply("lightness", /Could not find an image/, [20])
    })

    it("opacity - with URL", async () => {
        await checkImage("opacity", [40])
    })

    it("opacity - without URL", async () => {
        await checkReply("opacity", /Could not find an image/, [40])
    })

    it("photoshop - no image", async () => {
        await checkReply("photoshop", /Could not find an image/)
    })

    it("pixelate - with URL", async () => {
        await checkImage("pixelate", [4])
    })

    it("pixelate - without URL", async () => {
        await checkReply("pixelate", /Could not find an image/, [4])
    })

    it("pixelate - context menu modal", async () => {
        await checkModal("pixelate")
    })

    it("posterize - with URL", async () => {
        await checkImage("posterize", [4])
    })

    it("posterize - without URL", async () => {
        await checkReply("posterize", /Could not find an image/, [4])
    })

    it("resize - with URL", async () => {
        await checkImage("resize", [6, 8], 6, 8)
    })

    it("resize - without URL", async () => {
        await checkReply("resize", /Could not find an image/, [6])
    })

    it("rotate - with URL", async () => {
        await checkImage("rotate", [90], 12, 16)
    })

    it("rotate - without URL", async () => {
        await checkReply("rotate", /Could not find an image/, [90])
    })

    it("saturation - with URL", async () => {
        await checkImage("saturation", [-80])
    })

    it("saturation - without URL", async () => {
        await checkReply("saturation", /Could not find an image/, [-80])
    })

    it("saturation - context menu modal", async () => {
        await checkModal("saturation")
    })

    it("scale - with URL", async () => {
        await checkImage("scale", [1.5], 24, 18)
    })

    it("scale - without URL", async () => {
        await checkReply("scale", /Could not find an image/, [1.5])
    })

    it("sepia - with URL", async () => {
        await checkImage("sepia", [])
    })

    it("sepia - without URL", async () => {
        await checkReply("sepia", /Could not find an image/, [])
    })

    it("sharpen - with URL", async () => {
        await checkImage("sharpen", [2])
    })

    it("sharpen - without URL", async () => {
        await checkReply("sharpen", /Could not find an image/, [])
    })

    it("sharpen - context menu modal", async () => {
        await checkModal("sharpen")
    })

    it("tint - with URL", async () => {
        await checkImage("tint", ["#ff3300"])
    })

    it("tint - without URL", async () => {
        await checkReply("tint", /Could not find an image/, ["#ff3300"])
    })

    it("waifu2x - no image", async () => {
        await checkReply("waifu2x", /must post an image/)
    })

    checkRoutes("image")
})