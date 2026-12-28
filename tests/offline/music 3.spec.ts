/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkPlayback} from "./playback"
import {checkRoutes} from "./routes"
import "mocha"

describe("music 3", () => {
    it("autoplay - idle player", async () => {
        await checkReply("autoplay", /must be playing music/)
    })

    it("bassboost - idle player", async () => {
        await checkReply("bassboost", /must be playing music/)
    })

    it("bassboost - active player", async () => {
        await checkPlayback("bassboost", [], "lowshelf", ["fixture.wav", 10, 500, 100], /bass boosting/)
    })

    it("connect - unknown channel", async () => {
        await checkReply("connect", /Could not find a channel/)
    })

    it("nightcore - idle player", async () => {
        await checkReply("nightcore", /must be playing music/)
    })

    it("nightcore - active player", async () => {
        await checkPlayback("nightcore", [], "speed", ["fixture.wav", 1.3, true], /nightcore/)
    })

    it("record - outside voice", async () => {
        await checkReply("record", /must join a voice channel/)
    })

    it("trebleboost - idle player", async () => {
        await checkReply("trebleboost", /must be playing music/)
    })

    it("trebleboost - active player", async () => {
        await checkPlayback("trebleboost", [], "highshelf", ["fixture.wav", 5, 1000, 100], /treble boosting/)
    })

    checkRoutes("music 3")
})