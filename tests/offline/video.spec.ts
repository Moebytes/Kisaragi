/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkReply} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("video", () => {
    it("gifspeed - no GIF", async () => {
        await checkReply("gifspeed", /Could not find a gif/, [2])
    })

    it("reversevideo - no video", async () => {
        await checkReply("reversevideo", /Could not find a video/)
    })

    checkRoutes("video")
})