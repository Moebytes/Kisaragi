/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {Functions} from "../../structures/Functions"
import {instantiate, invoke, target} from "../mock"
import {checkReply} from "./scenario"
import {checkRoutes} from "./routes"
import "mocha"

describe("info", () => {
    it("avatar - self", async () => {
        await checkReply("avatar", /Alice's Profile Picture/)
    })

    it("avatar - selected user", async () => {
        await checkReply("avatar", /Bob's Profile Picture/, [target.id])
    })

    it("banner", async () => {
        await checkReply("banner", /Test Guild's Banner/)
    })

    it("changelog - first release", async () => {
        await checkReply("changelog", /initial release/, [1])
    })

    it("channels", async () => {
        await checkReply("channels", /general/)
    })

    it("emoji - unknown emoji", async () => {
        await checkReply("emoji", /Could not find that emoji/, ["missing"])
    })

    it("emojis", async () => {
        await checkReply("emojis", /wave/)
    })

    it("feedback - missing message", async () => {
        await checkReply("feedback", /What is the feedback/)
    })

    it("gettingstarted", async () => {
        stub(Functions, "timeout", async () => {})
        await checkReply("gettingstarted", /Getting Started/)
    })

    it("guild", async () => {
        await checkReply("guild", /Test Guild/)
    })

    it("help - coin command", async () => {
        const {text} = await invoke("help", ["coin"], ({client}) => {
            instantiate(client, "coin").options.random = "none"
            instantiate(client, "helpInfo")
        })
        assert.match(text, /Flips a coin/)
    })

    it("helpInfo - coin command", async () => {
        const {text} = await invoke("helpInfo", ["coin"], ({client}) => {
            instantiate(client, "coin").options.random = "none"
            instantiate(client, "helpInfo")
        })
        assert.match(text, /Flips a coin/)
    })

    it("icon", async () => {
        await checkReply("icon", /Test Guild's Icon/)
    })

    it("info", async () => {
        await checkReply("info", /Kisaragi Bot Info/)
    })

    it("inrole - unknown role", async () => {
        await checkReply("inrole", /Could not find this role/, ["111111111111111111"])
    })

    it("invite", async () => {
        await checkReply("invite", /Invite Links/)
    })

    it("privacy", async () => {
        await checkReply("privacy", /Privacy Policy/)
    })

    it("rgb - hex color", async () => {
        await checkReply("rgb", /RGB Color/, ["#ff0000"])
    })

    it("roles", async () => {
        await checkReply("roles", /everyone/)
    })

    it("splash", async () => {
        await checkReply("splash", /Test Guild's Splash/)
    })

    it("tos", async () => {
        await checkReply("tos", /Terms of Service/)
    })

    it("usage - coin command", async () => {
        const {text} = await invoke("usage", ["coin"], ({client}) => {
            instantiate(client, "coin").options.random = "none"
            instantiate(client, "helpInfo")
        })
        assert.match(text, /coin.*0.*times/)
    })

    it("user - selected user", async () => {
        await checkReply("user", /Bob[\s\S]*1200000000000000002/, [target.id])
    })

    it("user - self", async () => {
        await checkReply("user", /Alice/)
    })

    it("users", async () => {
        await checkReply("users", /Alice/)
    })

    checkRoutes("info")
})