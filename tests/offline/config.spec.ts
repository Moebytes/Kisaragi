/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {SQLQuery} from "../../structures/SQLQuery"
import {invoke} from "../mock"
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

    checkRoutes("config")
})