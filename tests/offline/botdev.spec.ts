/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkPermission} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("botdev", () => {
    it("blacklist - developer required", async () => {
        await checkPermission("blacklist", /only the bot developer/)
    })

    it("blacklist - deny with all options", async () => {
        await checkPermission("blacklist", /only the bot developer/, ["test", "test", "test"])
    })

    it("event - developer required", async () => {
        await checkPermission("event", /only the bot developer/)
    })

    it("event - deny with all options", async () => {
        await checkPermission("event", /only the bot developer/, ["test"])
    })

    it("flush - developer required", async () => {
        await checkPermission("flush", /only the bot developer/)
    })

    it("flush - deny with all options", async () => {
        await checkPermission("flush", /only the bot developer/, ["test"])
    })

    it("gcount - developer required", async () => {
        await checkPermission("gcount", /only the bot developer/)
    })

    it("guilds - developer required", async () => {
        await checkPermission("guilds", /only the bot developer/)
    })

    it("ip - developer required", async () => {
        await checkPermission("ip", /only the bot developer/)
    })

    it("leaveguild - developer required", async () => {
        await checkPermission("leaveguild", /only the bot developer/)
    })

    it("leaveguild - deny with all options", async () => {
        await checkPermission("leaveguild", /only the bot developer/, ["test", "test"])
    })

    it("noimg - developer required", async () => {
        await checkPermission("noimg", /only the bot developer/)
    })

    it("order - developer required", async () => {
        await checkPermission("order", /only the bot developer/)
    })

    it("reboot - developer required", async () => {
        await checkPermission("reboot", /only the bot developer/)
    })

    it("refresh - developer required", async () => {
        await checkPermission("refresh", /only the bot developer/)
    })

    it("set - developer required", async () => {
        await checkPermission("set", /only the bot developer/)
    })

    it("set - deny with all options", async () => {
        await checkPermission("set", /only the bot developer/, ["test"])
    })

    it("unblacklist - developer required", async () => {
        await checkPermission("unblacklist", /only the bot developer/)
    })

    it("unblacklist - deny with all options", async () => {
        await checkPermission("unblacklist", /only the bot developer/, ["test", "test", "test"])
    })

    it("voteunlock - developer required", async () => {
        await checkPermission("voteunlock", /only the bot developer/)
    })

    it("voteunlock - deny with all options", async () => {
        await checkPermission("voteunlock", /only the bot developer/, ["test"])
    })

    checkRoutes("botdev")
})