/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {withSDK} from "../mock"
import {checkReply} from "./scenario"
import {image} from "./providers"
import {checkRoutes} from "./routes"
import "mocha"

const checkPost = async (name: string, sub: string, sort = "hot") => {
    const method = sort === "search" ? sort : "get" + sort[0].toUpperCase() + sort.slice(1)
    class Reddit {
        getSubreddit = (value: string) => {
            assert.equal(value, sub)
            return {[method]: () => [{id: "abc"}]}
        }
        getSubmission = (id: string) => {
            assert.equal(id, "abc")
            return {fetch: async () => ({
                title: "Test post", subreddit: {display_name: sub}, author: {name: "Alice"},
                permalink: `r/${sub}/comments/abc`, comments: [], ups: 5, upvote_ratio: 1,
                url: image, thumbnail: image, subreddit_subscribers: 100
            })}
        }
    }
    const {embed} = await withSDK(name, "snoowrap", Reddit, name === "reddit" ? [sub, sort] : [],
        ({room}) => { room.nsfw = true })
    assert.equal(embed?.url, `https://www.reddit.com/r/${sub}/comments/abc`)
    assert.match(embed?.title ?? "", /Test post/)
    assert.equal(embed?.image?.url, image)
}

describe("reddit", () => {
    it("2dgirlseatingcutely - age restriction", async () => {
        await checkReply("2dgirlseatingcutely", /age-restricted channels/)
    })

    it("2dgirlseatingcutely - hot posts", async () => {
        await checkPost("2dgirlseatingcutely", "2dgirlseatingcutely")
    })

    it("animeblush - age restriction", async () => {
        await checkReply("animeblush", /age-restricted channels/)
    })

    it("animeblush - hot posts", async () => {
        await checkPost("animeblush", "animeblush")
    })

    it("animegifs - age restriction", async () => {
        await checkReply("animegifs", /age-restricted channels/)
    })

    it("animegifs - hot posts", async () => {
        await checkPost("animegifs", "animegifs")
    })

    it("animegirlsinkimonos - age restriction", async () => {
        await checkReply("animegirlsinkimonos", /age-restricted channels/)
    })

    it("animegirlsinkimonos - hot posts", async () => {
        await checkPost("animegirlsinkimonos", "animegirlsinkimonos")
    })

    it("animeirl - age restriction", async () => {
        await checkReply("animeirl", /age-restricted channels/)
    })

    it("animeirl - hot posts", async () => {
        await checkPost("animeirl", "anime_irl")
    })

    it("animelegs - age restriction", async () => {
        await checkReply("animelegs", /age-restricted channels/)
    })

    it("animelegs - hot posts", async () => {
        await checkPost("animelegs", "animelegs")
    })

    it("animemes - age restriction", async () => {
        await checkReply("animemes", /age-restricted channels/)
    })

    it("animemes - hot posts", async () => {
        await checkPost("animemes", "animemes")
    })

    it("animenocontext - age restriction", async () => {
        await checkReply("animenocontext", /age-restricted channels/)
    })

    it("animenocontext - hot posts", async () => {
        await checkPost("animenocontext", "animenocontext")
    })

    it("animeponytails - age restriction", async () => {
        await checkReply("animeponytails", /age-restricted channels/)
    })

    it("animeponytails - hot posts", async () => {
        await checkPost("animeponytails", "animeponytails")
    })

    it("animesnowscapes - age restriction", async () => {
        await checkReply("animesnowscapes", /age-restricted channels/)
    })

    it("animesnowscapes - hot posts", async () => {
        await checkPost("animesnowscapes", "animesnowscapes")
    })

    it("animewallpaper - age restriction", async () => {
        await checkReply("animewallpaper", /age-restricted channels/)
    })

    it("animewallpaper - hot posts", async () => {
        await checkPost("animewallpaper", "animewallpaper")
    })

    it("awwnime - age restriction", async () => {
        await checkReply("awwnime", /age-restricted channels/)
    })

    it("awwnime - hot posts", async () => {
        await checkPost("awwnime", "awwnime")
    })

    it("moestash - age restriction", async () => {
        await checkReply("moestash", /age-restricted channels/)
    })

    it("moestash - hot posts", async () => {
        await checkPost("moestash", "moestash")
    })

    it("programmeranimemes - age restriction", async () => {
        await checkReply("programmeranimemes", /age-restricted channels/)
    })

    it("programmeranimemes - hot posts", async () => {
        await checkPost("programmeranimemes", "programmeranimemes")
    })

    it("ranime - age restriction", async () => {
        await checkReply("ranime", /age-restricted channels/)
    })

    it("ranime - hot posts", async () => {
        await checkPost("ranime", "anime")
    })

    it("reddit - age restriction", async () => {
        await checkReply("reddit", /age-restricted channels/)
    })

    it("reddit - hot posts", async () => {
        await checkPost("reddit", "typescript", "hot")
    })

    it("reddit - new posts", async () => {
        await checkPost("reddit", "typescript", "new")
    })

    it("reddit - top posts", async () => {
        await checkPost("reddit", "typescript", "top")
    })

    it("reddit - rising posts", async () => {
        await checkPost("reddit", "typescript", "rising")
    })

    it("reddit - controversial posts", async () => {
        await checkPost("reddit", "typescript", "controversial")
    })

    it("reddit - search by keyword", async () => {
        await checkPost("reddit", "typescript", "search")
    })

    it("smugs - age restriction", async () => {
        await checkReply("smugs", /age-restricted channels/)
    })

    it("smugs - hot posts", async () => {
        await checkPost("smugs", "smugs")
    })

    it("streetmoe - age restriction", async () => {
        await checkReply("streetmoe", /age-restricted channels/)
    })

    it("streetmoe - hot posts", async () => {
        await checkPost("streetmoe", "streetmoe")
    })

    checkRoutes("reddit")
})