/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {checkLive} from "./provider"
import "mocha"

describe("website", () => {
    it("anilist - user Cake", async () => {
        await checkLive("anilist", ["user", "Cake"], /Cake/i, "anilist.co/user/")
    })

    it.skip("giphy - SDK sends the API key over HTTP")

    it("mal - Cowboy Bebop", async () => {
        await checkLive("mal", ["Cowboy Bebop"], /Cowboy Bebop/i, "myanimelist.net/anime/")
    })

    it("mal - top anime", async () => {
        await checkLive("mal", [], /Rank:.*#1\b/, "myanimelist.net/anime/")
    })

    it("mal - character", async () => {
        await checkLive("mal", ["character", "Satania"], /Satanichia.*Gabriel DropOut/is, "myanimelist.net/character/")
    })

    it("mal - user profile", async () => {
        await checkLive("mal", ["user", "Kineta"], /Kineta.*Episodes Watched:.*\d/is, "myanimelist.net/profile/")
    })

    it("reverseimage - matching pages and Google Lens link", async () => {
        const url = "https://upload.wikimedia.org/wikipedia/commons/3/3f/Fronalpstock_big.jpg"
        await checkLive("reverseimage", [url], /Link:_ https?:\/\/.*Description:_ .+.*Google/is, "lens.google.com/uploadbyurl")
    })
})