/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import bcrypt from "bcrypt"
import {invoke, withSDK} from "../mock"
import {checkReply} from "./scenario"
import {date, image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("misc 2", () => {
    it("base64 - encode", async () => {
        const {replies, last} = await invoke("base64", ["hello"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "aGVsbG8=")
    })

    it("base64 - decode", async () => {
        const {replies, last} = await invoke("base64", ["aGVsbG8="])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "hello")
    })

    it("bcrypt - verify hash", async () => {
        const {last} = await invoke("bcrypt", ["test string"])
        assert(await bcrypt.compare("test string", last.content!))
    })

    it("binary - encode", async () => {
        const {replies, last} = await invoke("binary", ["A"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "01000001")
    })

    it("binary - decode", async () => {
        const {replies, last} = await invoke("binary", ["01000001"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "A")
    })

    it("hastebin - missing text", async () => {
        await checkReply("hastebin", /What do you want to post/)
    })

    it("hexadecimal - encode", async () => {
        const {replies, last} = await invoke("hexadecimal", ["255"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "ff")
    })

    it("hexadecimal - decode", async () => {
        const {replies, last} = await invoke("hexadecimal", ["ff"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "255")
    })

    it("json - invalid ID", async () => {
        await checkReply("json", /No JSON found/, ["invalid"])
    })

    it("md5 - hash text", async () => {
        const {replies, last} = await invoke("md5", ["hello"])
        assert.equal(replies.length, 2)
        assert.equal(last.content, "5d41402abc4b2a76b9719d911017c592")
    })

    it("pastebin - missing text", async () => {
        await checkReply("pastebin", /What do you want to post/)
    })

    it("ping - edit latency", async () => {
        await checkReply("ping", /Ping is \*\*\d+ms/)
    })

    it("pwned - breach details", async () => {
        const sdk = {breach: async () => ({Name: "Example", LogoPath: image, BreachDate: date, PwnCount: 42,
            DataClasses: ["Emails"], Description: "<b>Example incident</b>"})}
        const {text} = await withSDK("pwned", "hibp", sdk, ["Example"])
        assert.match(text, /42[\s\S]*Emails[\s\S]*Example incident/)
    })

    it("shorten - missing query", async () => {
        await checkReply("shorten", /provide a search query/)
    })

    checkRoutes("misc 2")
})