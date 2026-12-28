/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {invoke} from "../mock"
import {checkPermission, checkReply, grantRole} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("admin", () => {
    it("bansync - administrator required", async () => {
        await checkPermission("bansync", /configure the server's administrator role/)
    })

    it("bansync - deny with all options", async () => {
        await checkPermission("bansync", /configure the server's administrator role/, ["test", "test"])
    })

    it("block - administrator required", async () => {
        await checkPermission("block", /configure the server's administrator role/)
    })

    it("block - deny with all options", async () => {
        await checkPermission("block", /configure the server's administrator role/, ["test"])
    })

    it("captcha - administrator required", async () => {
        await checkPermission("captcha", /configure the server's administrator role/)
    })

    it("captcha - deny with all options", async () => {
        await checkPermission("captcha", /configure the server's administrator role/, ["test"])
    })

    it("create - administrator required", async () => {
        await checkPermission("create", /configure the server's administrator role/)
    })

    it("create - deny with all options", async () => {
        await checkPermission("create", /configure the server's administrator role/, ["channel", "test", "test"])
    })

    it("create - channel", async () => {
        grantRole()
        const names: string[] = []
        const {text} = await invoke("create", ["channel", "testing"], ({guild}) => {
            stub(guild.channels, "create", async ({name}) => {
                names.push(name)
                return {id: "1200000000000000030"}
            })
        })
        assert.deepEqual(names, ["testing"])
        assert.match(text, /<#1200000000000000030>/)
    })

    it("create - role", async () => {
        grantRole()
        const names: string[] = []
        const {text} = await invoke("create", ["role", "testing"], ({guild}) => {
            stub(guild.roles, "create", async options => {
                assert(options?.name)
                names.push(options.name)
                return {id: "1200000000000000030"}
            })
        })
        assert.deepEqual(names, ["testing"])
        assert.match(text, /<@&1200000000000000030>/)
    })

    it("deletecase - administrator required", async () => {
        await checkPermission("deletecase", /configure the server's administrator role/)
    })

    it("deletecase - deny with all options", async () => {
        await checkPermission("deletecase", /configure the server's administrator role/, ["test"])
    })

    it("disable - administrator required", async () => {
        await checkPermission("disable", /configure the server's administrator role/)
    })

    it("disable - deny with all options", async () => {
        await checkPermission("disable", /configure the server's administrator role/, ["test"])
    })

    it("emojiroles - administrator required", async () => {
        await checkPermission("emojiroles", /configure the server's administrator role/)
    })

    it("emojiroles - deny with all options", async () => {
        await checkPermission("emojiroles", /configure the server's administrator role/, ["test", "test", "test"])
    })

    it("instantban - administrator required", async () => {
        await checkPermission("instantban", /configure the server's administrator role/)
    })

    it("instantban - deny with all options", async () => {
        await checkPermission("instantban", /configure the server's administrator role/, ["test"])
    })

    it("link - administrator required", async () => {
        await checkPermission("link", /configure the server's administrator role/)
    })

    it("link - deny with all options", async () => {
        await checkPermission("link", /configure the server's administrator role/, ["test", "test", "test"])
    })

    it("mention - administrator required", async () => {
        await checkPermission("mention", /configure the server's administrator role/)
    })

    it("mention - deny with all options", async () => {
        await checkPermission("mention", /configure the server's administrator role/, ["test"])
    })

    it("mod - requires guild ownership", async () => {
        await checkReply("mod", /Administrator.*owner/)
    })

    it("remove - administrator required", async () => {
        await checkPermission("remove", /configure the server's administrator role/)
    })

    it("remove - deny with all options", async () => {
        await checkPermission("remove", /configure the server's administrator role/, ["channel", "test", "test"])
    })

    it("reset - administrator required", async () => {
        await checkPermission("reset", /configure the server's administrator role/)
    })

    it("swap - administrator required", async () => {
        await checkPermission("swap", /configure the server's administrator role/)
    })

    it("unbanall - administrator required", async () => {
        await checkPermission("unbanall", /configure the server's administrator role/)
    })

    it("verify - missing verification role", async () => {
        await checkReply("verify", /Could not find the verify role/)
    })

    checkRoutes("admin")
})