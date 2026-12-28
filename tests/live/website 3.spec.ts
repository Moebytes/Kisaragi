/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive, itWithKey} from "./provider"
import "mocha"

describe("website 3", () => {
    itWithKey("DISCORD_BOTS_TOKEN", "bots - MEE6", async () => {
        await checkLive("bots", ["MEE6"], /MEE6/i, "discord.bots.gg/bots/")
    })

    it("musescore - Bach scores", async () => {
        await checkLive("musescore", ["bach"], /Bach.*Download/is, "/scores/")
    })

    it("stackexchange - stackoverflow typescript", async () => {
        await checkLive("stackexchange", ["stackoverflow", "typescript"], /typescript/i, "stackoverflow.com/questions/")
    })

    it("steam - Portal 2", async () => {
        await checkLive("steam", ["Portal 2"], /Portal/i, "store.steampowered.com/app/")
    })

    itWithKey("TOP_GG_TOKEN", "topgg - MEE6", async () => {
        await checkLive("topgg", ["MEE6"], /MEE6/i, "top.gg/bot/")
    })

    itWithKey("YELP_API_KEY", "yelp - pizza [Chicago]", async () => {
        await checkLive("yelp", ["pizza [Chicago]"], /Chicago/i, "yelp.com/")
    })
})