/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {invoke, target} from "../mock"
import {checkPermission, grantRole} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("mod", () => {
    it("ban - moderator required", async () => {
        await checkPermission("ban", /configure the server's moderator role/)
    })

    it("ban - deny with all options", async () => {
        await checkPermission("ban", /configure the server's moderator role/, [target.id, "test"])
    })

    it("cases - moderator required", async () => {
        await checkPermission("cases", /configure the server's moderator role/)
    })

    it("cases - deny with all options", async () => {
        await checkPermission("cases", /configure the server's moderator role/, ["test", "test"])
    })

    it("deafen - moderator required", async () => {
        await checkPermission("deafen", /configure the server's moderator role/)
    })

    it("deafen - deny with all options", async () => {
        await checkPermission("deafen", /configure the server's moderator role/, [target.id, "test"])
    })

    it("delete - moderator required", async () => {
        await checkPermission("delete", /configure the server's moderator role/)
    })

    it("delete - deny with all options", async () => {
        await checkPermission("delete", /configure the server's moderator role/, [2, "channel"])
    })

    it("kick - moderator required", async () => {
        await checkPermission("kick", /configure the server's moderator role/)
    })

    it("kick - deny with all options", async () => {
        await checkPermission("kick", /configure the server's moderator role/, [target.id, "test"])
    })

    it("mute - moderator required", async () => {
        await checkPermission("mute", /configure the server's moderator role/)
    })

    it("mute - deny with all options", async () => {
        await checkPermission("mute", /configure the server's moderator role/, [target.id, "test"])
    })

    it("nsfw - moderator required", async () => {
        await checkPermission("nsfw", /configure the server's moderator role/)
    })

    it("reason - moderator required", async () => {
        await checkPermission("reason", /configure the server's moderator role/)
    })

    it("reason - deny with all options", async () => {
        await checkPermission("reason", /configure the server's moderator role/, [2, "test"])
    })

    it("restrict - moderator required", async () => {
        await checkPermission("restrict", /configure the server's moderator role/)
    })

    it("restrict - deny with all options", async () => {
        await checkPermission("restrict", /configure the server's moderator role/, [target.id, "test"])
    })

    it("role - moderator required", async () => {
        await checkPermission("role", /configure the server's moderator role/)
    })

    it("role - deny with all options", async () => {
        await checkPermission("role", /configure the server's moderator role/, ["test", target.id, "1200000000000000004"])
    })

    it("softban - moderator required", async () => {
        await checkPermission("softban", /configure the server's moderator role/)
    })

    it("softban - deny with all options", async () => {
        await checkPermission("softban", /configure the server's moderator role/, [target.id, "test"])
    })

    it("tempban - moderator required", async () => {
        await checkPermission("tempban", /configure the server's moderator role/)
    })

    it("tempban - deny with all options", async () => {
        await checkPermission("tempban", /configure the server's moderator role/, [target.id, "10m", "test"])
    })

    it("tempmute - moderator required", async () => {
        await checkPermission("tempmute", /configure the server's moderator role/)
    })

    it("tempmute - deny with all options", async () => {
        await checkPermission("tempmute", /configure the server's moderator role/, [target.id, "10m", "test"])
    })

    it("topic - moderator required", async () => {
        await checkPermission("topic", /configure the server's moderator role/)
    })

    it("topic - deny with all options", async () => {
        await checkPermission("topic", /configure the server's moderator role/, ["test"])
    })

    it("topic - set channel topic", async () => {
        grantRole()
        const calls: (string | null)[] = []
        const {text} = await invoke("topic", ["New topic"], ({room}) => {
            stub(room, "setTopic", async topic => { calls.push(topic) })
        })
        assert.deepEqual(calls, ["New topic"])
        assert.match(text, /Set the topic.*New topic/)
    })

    it("unban - moderator required", async () => {
        await checkPermission("unban", /configure the server's moderator role/)
    })

    it("unban - deny with all options", async () => {
        await checkPermission("unban", /configure the server's moderator role/, ["test", "test"])
    })

    it("undeafen - moderator required", async () => {
        await checkPermission("undeafen", /configure the server's moderator role/)
    })

    it("undeafen - deny with all options", async () => {
        await checkPermission("undeafen", /configure the server's moderator role/, [target.id, "test"])
    })

    it("unmute - moderator required", async () => {
        await checkPermission("unmute", /configure the server's moderator role/)
    })

    it("unmute - deny with all options", async () => {
        await checkPermission("unmute", /configure the server's moderator role/, [target.id, "test"])
    })

    it("unrestrict - moderator required", async () => {
        await checkPermission("unrestrict", /configure the server's moderator role/)
    })

    it("unrestrict - deny with all options", async () => {
        await checkPermission("unrestrict", /configure the server's moderator role/, [target.id, "test"])
    })

    it("vckick - moderator required", async () => {
        await checkPermission("vckick", /configure the server's moderator role/)
    })

    it("vckick - deny with all options", async () => {
        await checkPermission("vckick", /configure the server's moderator role/, [target.id, "test"])
    })

    it("vcmute - moderator required", async () => {
        await checkPermission("vcmute", /configure the server's moderator role/)
    })

    it("vcmute - deny with all options", async () => {
        await checkPermission("vcmute", /configure the server's moderator role/, [target.id, "test"])
    })

    it("vcunmute - moderator required", async () => {
        await checkPermission("vcunmute", /configure the server's moderator role/)
    })

    it("vcunmute - deny with all options", async () => {
        await checkPermission("vcunmute", /configure the server's moderator role/, [target.id, "test"])
    })

    it("warn - moderator required", async () => {
        await checkPermission("warn", /configure the server's moderator role/)
    })

    it("warn - deny with all options", async () => {
        await checkPermission("warn", /configure the server's moderator role/, [target.id, "test"])
    })

    it("warns - moderator required", async () => {
        await checkPermission("warns", /configure the server's moderator role/)
    })

    it("warns - deny with all options", async () => {
        await checkPermission("warns", /configure the server's moderator role/, ["test", "test", "test", "test"])
    })

    checkRoutes("mod")
})