/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import axios from "axios"
import {checkLive, itWithKey} from "./provider"
import "mocha"

describe("website 2", () => {
    it("appstore - Discord", async () => {
        await checkLive("appstore", ["Discord"], /Discord/i, "apps.apple.com/")
    })

    it("crunchyroll - One Piece", async () => {
        await checkLive("crunchyroll", ["One Piece"], /One Piece/i, "crunchyroll.com/series/")
    })

    it("crunchyroll - One Piece series URL", async () => {
        await checkLive("crunchyroll", ["https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece"], /One Piece/i, "/series/GRMG8ZQZR")
    })

    it("crunchyroll - series URL without a title", async () => {
        await checkLive("crunchyroll", ["https://www.crunchyroll.com/series/GYE5K3GQR"], /KONOSUBA/i, "/series/GYE5K3GQR")
    })

    it("github - user octocat", async () => {
        await checkLive("github", ["user", "octocat"], /octocat/i, "github.com/octocat")
    })

    it("googleplay - Discord", async () => {
        await checkLive("googleplay", ["Discord"], /Discord/i, "play.google.com/")
    })

    itWithKey("IMDB_API_KEY", "imdb - Inception", async () => {
        await checkLive("imdb", ["Inception"], /Inception/, "imdb.com/title/")
    })

    it("itunes - Mozart", async () => {
        await checkLive("itunes", ["Mozart"], /Mozart/i, "apple.com/")
    })

    it("mdn - Array", async () => {
        await checkLive("mdn", ["Array"], /Array[\s\S]*Summary:.*array/i, "developer.mozilla.org/")
    })

    it("npm - typescript", async () => {
        await checkLive("npm", ["typescript"], /Version:.*\d+\.\d+/i, "npmjs.com/package/")
    })

    it("tenor - wave", async () => {
        await checkLive("tenor", ["wave"], /Tenor Gif/, "tenor.com/")
    })

    it("tenor - featured GIFs", async () => {
        await checkLive("tenor", [], /Creation Date:.*20\d\d/, "tenor.com/view/")
    })

    it("tenor - GIF URL", async () => {
        const reply = await checkLive("tenor", ["https://tenor.com/view/forrest-gump-wave-hello-hi-sup-gif-16159238468026206620"],
            /Forrest Gump/i, "16159238468026206620")
        const url = reply.embeds?.[0].image?.url
        assert(url)
        assert.equal((await axios.head(url)).headers["content-type"], "image/gif")
        const {data} = await axios.get(url, {responseType: "arraybuffer"})
        assert.equal(data.toString("ascii", 0, 3), "GIF")
    })

    it("xkcd - 353", async () => {
        await checkLive("xkcd", ["353"], /Python/i, "xkcd.com/353/")
    })

    itWithKey("GOOGLE_API_KEY", "youtube - NASA", async () => {
        await checkLive("youtube", ["NASA"], /NASA/i, "youtube.com/")
    })
})