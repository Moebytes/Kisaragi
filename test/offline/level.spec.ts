/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {SQLQuery} from "../../structures/SQLQuery"
import {caller, invoke, target} from "../mock"
import {checkPermission, checkReply} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("level", () => {
    it("award - missing user", async () => {
        await checkReply("award", /must mention a user/)
    })

    it("leaderboard - no scores", async () => {
        await checkReply("leaderboard", /has no scores/)
    })

    it("levelchannels - moderator required", async () => {
        await checkPermission("levelchannels", /configure the server's moderator role/)
    })

    it("levelchannels - deny with all options", async () => {
        await checkPermission("levelchannels", /configure the server's moderator role/, ["test", "test"])
    })

    it("levelroles - moderator required", async () => {
        await checkPermission("levelroles", /configure the server's moderator role/)
    })

    it("levelroles - deny with all options", async () => {
        await checkPermission("levelroles", /configure the server's moderator role/, ["test", "test", "test", "test"])
    })

    it("points - moderator required", async () => {
        await checkPermission("points", /configure the server's moderator role/)
    })

    it("points - deny with all options", async () => {
        await checkPermission("points", /configure the server's moderator role/, ["test", "test", "test", "test"])
    })

    it("rank - progress bar", async () => {
        stub(SQLQuery, "run", async ({text}) => text.includes("point threshold") ? [["100"]] :
            [[[JSON.stringify({id: caller.id, score: 125, level: 1})]]])
        const {text, last} = await invoke("rank")
        assert.match(text, /125\/200[\s\S]*25\.0%/)
        assert.equal(last.files[0].subarray(1, 4).toString(), "PNG")
    })

    it("zero - no scores", async () => {
        await checkReply("zero", /has no scores/)
    })

    it("zero - another user", async () => {
        await checkReply("zero", /moderator role/, [target.id])
    })

    checkRoutes("level")
})