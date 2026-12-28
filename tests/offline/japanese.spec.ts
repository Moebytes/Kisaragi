/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {withSDK} from "../mock"
import {checkReply} from "./scenario"
import {checkHttp} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

describe("japanese", () => {
    it("furigana - convert 猫", async () => {
        await checkReply("furigana", /猫.*ねこ/, ["猫"])
    })

    it("hiragana - convert 猫", async () => {
        await checkReply("hiragana", /ねこ/, ["猫"])
    })

    it("jisho - kanji reading and definition", async () => {
        await checkHttp("jisho", "猫", /search\/words/, {data: [{is_common: true, jlpt: ["jlpt-n5"], japanese: [{reading: "ねこ", word: "猫"}],
            senses: [{english_definitions: ["cat"], tags: []}]}]}, /N5[\s\S]*猫[\s\S]*cat/)
    })

    it("katakana - convert 猫", async () => {
        await checkReply("katakana", /ネコ/, ["猫"])
    })

    it("romaji - convert 猫", async () => {
        await checkReply("romaji", /neko/i, ["猫"])
    })

    it("translate - target language", async () => {
        const sdk = {translate: async (query: string, {to}: {to: string}) => {
            assert.equal(query.trim(), "hello")
            assert.equal(to, "ja")
            return {text: "こんにちは"}
        }}
        const {text} = await withSDK("translate", "@vitalets/google-translate-api", sdk, ["ja", "hello"])
        assert.match(text, /Japanese[\s\S]*こんにちは/)
    })

    checkRoutes("weeb")
})