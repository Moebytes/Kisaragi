/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkEffect} from "./playback"
import {checkRoutes} from "./routes"
import "mocha"

describe("music 2", () => {
    it("allpass - idle player", async () => {
        await checkReply("allpass", /must be playing music/)
    })

    it("allpass - apply to queue", async () => {
        await checkEffect("allpass", [600, 100], "allPass")
    })

    it("bandpass - idle player", async () => {
        await checkReply("bandpass", /must be playing music/)
    })

    it("bandpass - apply to queue", async () => {
        await checkEffect("bandpass", [800, 120])
    })

    it("bandreject - idle player", async () => {
        await checkReply("bandreject", /must be playing music/)
    })

    it("bandreject - apply to queue", async () => {
        await checkEffect("bandreject", [500, 50])
    })

    it("bitcrush - idle player", async () => {
        await checkReply("bitcrush", /must be playing music/)
    })

    it("bitcrush - apply to queue", async () => {
        await checkEffect("bitcrush", [8])
    })

    it("chorus - idle player", async () => {
        await checkReply("chorus", /must be playing music/)
    })

    it("chorus - apply to queue", async () => {
        await checkEffect("chorus", [40, 0.3, 1, 2])
    })

    it("compress - idle player", async () => {
        await checkReply("compress", /must be playing music/)
    })

    it("compress - apply to queue", async () => {
        await checkEffect("compress", [75], "compression")
    })

    it("delay - idle player", async () => {
        await checkReply("delay", /must be playing music/)
    })

    it("delay - apply to queue", async () => {
        await checkEffect("delay", [100, 0.5])
    })

    it("distortion - idle player", async () => {
        await checkReply("distortion", /must be playing music/)
    })

    it("distortion - apply to queue", async () => {
        await checkEffect("distortion", [10, 20])
    })

    it("effects - idle player", async () => {
        await checkReply("effects", /must be playing music/)
    })

    it("equalizer - idle player", async () => {
        await checkReply("equalizer", /must be playing music/)
    })

    it("flanger - idle player", async () => {
        await checkReply("flanger", /must be playing music/)
    })

    it("flanger - apply to queue", async () => {
        await checkEffect("flanger", [3, 2, 1, 70, 0.5, "tri", 25, "lin"])
    })

    it("highpass - idle player", async () => {
        await checkReply("highpass", /must be playing music/)
    })

    it("highpass - apply to queue", async () => {
        await checkEffect("highpass", [400, 60])
    })

    it("highshelf - idle player", async () => {
        await checkReply("highshelf", /must be playing music/)
    })

    it("highshelf - apply to queue", async () => {
        await checkEffect("highshelf", [4, 500, 20])
    })

    it("lowpass - idle player", async () => {
        await checkReply("lowpass", /must be playing music/)
    })

    it("lowpass - apply to queue", async () => {
        await checkEffect("lowpass", [300, 50])
    })

    it("lowshelf - idle player", async () => {
        await checkReply("lowshelf", /must be playing music/)
    })

    it("lowshelf - apply to queue", async () => {
        await checkEffect("lowshelf", [5, 200, 25])
    })

    it("peak - idle player", async () => {
        await checkReply("peak", /must be playing music/)
    })

    it("peak - apply to queue", async () => {
        await checkEffect("peak", [500, 3, 10])
    })

    it("phaser - idle player", async () => {
        await checkReply("phaser", /must be playing music/)
    })

    it("phaser - apply to queue", async () => {
        await checkEffect("phaser", [2, 0.5, 4])
    })

    it("reverb - idle player", async () => {
        await checkReply("reverb", /must be playing music/)
    })

    it("reverb - apply to queue", async () => {
        await checkEffect("reverb", [30, 40, 50, 60, 10, 3])
    })

    it("tremolo - idle player", async () => {
        await checkReply("tremolo", /must be playing music/)
    })

    it("tremolo - apply to queue", async () => {
        await checkEffect("tremolo", [3, 80])
    })

    it("upsample - idle player", async () => {
        await checkReply("upsample", /must be playing music/)
    })

    it("upsample - apply to queue", async () => {
        await checkEffect("upsample", [2])
    })

    checkRoutes("music 2")
})