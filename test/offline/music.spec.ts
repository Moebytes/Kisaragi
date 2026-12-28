/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkEffect, checkPlayback} from "./playback"
import {checkRoutes} from "./routes"
import "mocha"

describe("music", () => {
    it("abloop - idle player", async () => {
        await checkReply("abloop", /must be playing music/)
    })

    it("abloop - start and end", async () => {
        await checkPlayback("abloop", ["5", "15"], "abloop", ["5", "15"], /A-B looping/)
    })

    it("clear - idle player", async () => {
        await checkReply("clear", /must be playing music/)
    })

    it("deletequeue - idle player", async () => {
        await checkReply("deletequeue", /must be playing music/)
    })

    it("deletequeue - clear all", async () => {
        await checkPlayback("deletequeue", [], "deleteQueue", [], /Deleted the queue/)
    })

    it("fastforward - idle player", async () => {
        await checkReply("fastforward", /must be playing music/)
    })

    it("loop - idle player", async () => {
        await checkReply("loop", /must be playing music/)
    })

    it("loop - active player", async () => {
        await checkPlayback("loop", [], "loop", [], /looping/)
    })

    it("nowplaying - idle player", async () => {
        await checkReply("nowplaying", /must be playing music/)
    })

    it("pause - idle player", async () => {
        await checkReply("pause", /must be playing music/)
    })

    it("pause - active player", async () => {
        await checkPlayback("pause", [], "pause", [], /Paused/)
    })

    it("pitch - idle player", async () => {
        await checkReply("pitch", /must be playing music/)
    })

    it("pitch - apply to queue", async () => {
        await checkEffect("pitch", [2])
    })

    it("play - outside voice", async () => {
        await checkReply("play", /must join a voice channel/)
    })

    it("queue - idle player", async () => {
        await checkReply("queue", /must be playing music/)
    })

    it("resume - idle player", async () => {
        await checkReply("resume", /must be playing music/)
    })

    it("resume - active player", async () => {
        await checkPlayback("resume", [], "resume", [], /Resumed/)
    })

    it("reverse - idle player", async () => {
        await checkReply("reverse", /must be playing music/)
    })

    it("reverse - apply to queue", async () => {
        await checkEffect("reverse", [])
    })

    it("rewind - idle player", async () => {
        await checkReply("rewind", /must be playing music/)
    })

    it("rewind - minutes and seconds", async () => {
        await checkPlayback("rewind", ["1m30s"], "rewind", ["1:30"], /Rewinded/)
    })

    it("scrub - idle player", async () => {
        await checkReply("scrub", /must be playing music/)
    })

    it("shuffle - idle player", async () => {
        await checkReply("shuffle", /must be playing music/)
    })

    it("shuffle - active player", async () => {
        await checkPlayback("shuffle", [], "shuffle", [], /Shuffled/)
    })

    it("skip - idle player", async () => {
        await checkReply("skip", /must be playing music/)
    })

    it("speed - idle player", async () => {
        await checkReply("speed", /must be playing music/)
    })

    it("speed - preserve pitch", async () => {
        await checkPlayback("speed", ["1.25x", "pitch"], "speed", ["fixture.wav", 1.25, true, false], /1\.25/)
    })

    it("stop - disconnected", async () => {
        await checkReply("stop", /not in a voice channel/)
    })

    it("volume - idle player", async () => {
        await checkReply("volume", /must be playing music/)
    })

    it("volume - set volume", async () => {
        await checkPlayback("volume", [1.5], "volume", [1.5], /Changed the volume/)
    })

    checkRoutes("music")
})