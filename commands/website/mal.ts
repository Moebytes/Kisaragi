/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import type {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "./../../structures/Embeds"
import {Functions} from "./../../structures/Functions"
import {Kisaragi} from "./../../structures/Kisaragi"
import axios from "axios"
import * as cheerio from "cheerio"

export default class Mal extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Searches for anime, characters, and users on myanimelist.",
            help:
            `
            \`mal\` - Gets the top anime
            \`mal query\` - Searches for anime matching the query
            \`mal character query\` - Searches for characters with the query
            \`mal user query\` - Searches for users matching the query
            `,
            examples:
            `
            \`=>mal gabriel dropout\`
            \`=>mal satania\`
            `,
            aliases: ["myanimelist"],
            random: "none",
            cooldown: 10,
            defer: true,
            subcommandEnabled: true
        })
        const query2Option = new SlashCommandOption()
            .setType("string")
            .setName("query2")
            .setDescription("Query for character/user.")

        const queryOption = new SlashCommandOption()
            .setType("string")
            .setName("query")
            .setDescription("Can be a query/character/user.")

        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(queryOption)
            .addOption(query2Option)
    }

    private page = async (path: string) => {
        const {data} = await axios.get("https://myanimelist.net" + path, {timeout: 8000})
        return cheerio.load(data)
    }

    private search = async (type: "anime" | "character", query: string, id?: string) => {
        let ids: string[]
        if (id) {
            ids = /^\d+$/.test(id) ? [id] : []
        } else if (!query) {
            const $ = await this.page("/topanime.php")
            ids = $(".ranking-list").slice(0, 10).map((_, row) => $(row).find("a").first().attr("href")?.split("/")[4]).get()
        } else {
            const {data} = await axios.get("https://myanimelist.net/search/prefix.json", {params: {type, keyword: query}, timeout: 8000})
            const items = data.categories.find((category: {type: string}) => category.type === type)?.items || []
            ids = items.slice(0, 10).map((item: {id: number}) => String(item.id))
        }

        const detail = async (id: string) => {
            const path = `/${type}/${id}`
            const $ = await this.page(path)
            const name = ($(".title-name").first().text() || $("h1").first().text()).trim().replace(/\s+/g, " ")
            if (!name) throw new Error("Missing MyAnimeList details")
            const url = $('link[rel="canonical"]').attr("href") || "https://myanimelist.net" + path
            const image = $('meta[property="og:image"]').attr("content") || null
            return {$, name, url, image}
        }

        const pages: {$: cheerio.CheerioAPI, name: string, url: string, image: string | null}[] = []
        let failure: unknown
        for (let i = 0; i < ids.length; i += 3) {
            const results = await Promise.allSettled(ids.slice(i, i + 3).map(detail))
            for (const result of results) {
                if (result.status === "fulfilled") pages.push(result.value)
                else if (result.reason.response?.status !== 404) failure = result.reason
            }
        }
        if (!pages.length && failure) throw failure
        return pages
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)

        const link = args[1]?.match(/^https?:\/\/(?:www\.)?myanimelist\.net\/(character|anime|profile)\/([^/?#]+)/i)
        if (link?.[1] === "character" || args[1] === "character") {
            const query = link?.[2] || Functions.combineArgs(args, 2).trim()
            if (!query) {
                return this.noQuery(embeds.createEmbed()
                .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
                .setTitle(`**My Anime List Character** ${discord.getEmoji("raphi")}`))
            }
            const result = await this.search("character", query, link?.[2])
            if (!result.length) {
                return this.invalidQuery(embeds.createEmbed()
                .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
                .setTitle(`**My Anime List Character** ${discord.getEmoji("raphi")}`))
            }
            const malArray: EmbedBuilder[] = []
            for (const char of result) {
                const $ = char.$
                const heading = $("h2.normal_header").first()
                const kanji = heading.text().match(/\((.+)\)$/)?.[1]
                const about = heading.parent().html()?.split("</h2>")[1]?.split("<div")[0] || ""
                const series = $("#content a").filter((_, a) => /myanimelist\.net\/(anime|manga)\/\d+/.test($(a).attr("href") || ""))
                    .map((_, a) => $(a).text().trim()).get().filter(Boolean)
                const favorites = $("#content").text().match(/Member Favorites:\s*([\d,]+)/)?.[1]
                const malEmbed = embeds.createEmbed()
                malEmbed
                .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
                .setTitle(`**My Anime List Character** ${discord.getEmoji("raphi")}`)
                .setURL(char.url)
                .setImage(char.image)
                .setThumbnail("https://kisaragi.moe/assets/embed/mal.png")
                .setDescription(
                    `${discord.getEmoji("star")}_Character:_ **${char.name}**\n` +
                    `${discord.getEmoji("star")}_Kanji:_ **${kanji || "None"}**\n` +
                    `${discord.getEmoji("star")}_Nicknames:_ **${char.name.match(/"([^"]+)"/)?.[1] || "None"}**\n` +
                    `${discord.getEmoji("star")}_Series:_ ${[...new Set(series)].join(", ").slice(0, 1000)}\n` +
                    `${discord.getEmoji("star")}_Favorites:_ **${favorites || "0"}**\n` +
                    `${discord.getEmoji("star")}_Description:_ ${Functions.cleanHTML(about).slice(0, 1800)}\n`
                )
                malArray.push(malEmbed)
            }
            return embeds.createReactionEmbed(malArray, true, true)
        }

        if (link?.[1] === "profile" || args[1] === "user") {
            const user = link?.[2] || Functions.combineArgs(args, 2).trim()
            const malEmbed = embeds.createEmbed()
            .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
            .setTitle(`**My Anime List User** ${discord.getEmoji("raphi")}`)
            if (!user) return this.noQuery(malEmbed)
            const path = "/profile/" + encodeURIComponent(user)
            const $ = await this.page(path).catch(error => {
                if (error.response?.status === 404) return null
                throw error
            })
            if (!$ || !$(".user-status").length) return this.invalidQuery(malEmbed)
            const status = (key: string) => $(`.user-status-title:contains("${key}")`).next().text().trim() || "Unknown"
            const stats = $(".stats.anime").text()
            const stat = (key: string) => stats.match(new RegExp(key + "[\\s:]*([\\d.,]+)"))?.[1] || "Unknown"
            const favorites = (category: string) => $(`.fav-slide-outer a[href*="/${category}/"] .title`)
                .map((_, item) => $(item).text()).get().join(", ") || "None"
            const about = $(".l-aboutme-contents").text().trim()
            malEmbed
            .setURL("https://myanimelist.net" + path)
            .setImage($(".user-image img").attr("data-src") || null)
            .setThumbnail("https://kisaragi.moe/assets/embed/mal.png")
            .setDescription(
                `${discord.getEmoji("star")}_User:_ **${user}**\n` +
                `${discord.getEmoji("star")}_Last Online:_ **${status("Last Online")}**\n` +
                `${discord.getEmoji("star")}_Join Date:_ **${status("Joined")}**\n` +
                `${discord.getEmoji("star")}_Birthday:_ **${status("Birthday")}**\n` +
                `${discord.getEmoji("star")}_Location:_ **${status("Location")}**\n` +
                `${discord.getEmoji("star")}_Days Watched:_ **${stat("Days")}**\n` +
                `${discord.getEmoji("star")}_Episodes Watched:_ **${stat("Episodes")}**\n` +
                `${discord.getEmoji("star")}_Entries:_ **${stat("Total Entries")}**\n` +
                `${discord.getEmoji("star")}_Favorite Anime:_ ${Functions.checkChar(favorites("anime"), 100, " ")}\n` +
                `${discord.getEmoji("star")}_Favorite Characters:_ ${Functions.checkChar(favorites("character"), 100, " ")}\n` +
                `${discord.getEmoji("star")}_Description:_ ${Functions.checkChar(about, 1500, " ")}\n`
            )
            return this.reply(malEmbed)
        }

        const query = Functions.combineArgs(args, 1).trim()
        const result = await this.search("anime", query, link?.[2])
        if (!result.length) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
            .setTitle(`**My Anime List Search** ${discord.getEmoji("raphi")}`))
        }

        const malArray: EmbedBuilder[] = []
        for (const anime of result) {
            const $ = anime.$
            const field = (label: string) => $(`.dark_text:contains("${label}:")`).first().parent().text().split(":")[1]?.trim()
            const [start, end] = (field("Aired") || "").split(" to ")
            const date = (value: string) => value && value !== "?" ? value : "Unknown"
            const malEmbed = embeds.createEmbed()
            malEmbed
            .setAuthor({name: "my anime list", iconURL: "https://kisaragi.moe/assets/embed/mal.png", url: "https://myanimelist.net/"})
            .setTitle(`**My Anime List Search** ${discord.getEmoji("raphi")}`)
            .setURL(anime.url)
            .setImage(anime.image)
            .setThumbnail("https://kisaragi.moe/assets/embed/mal.png")
            .setDescription(
                `${discord.getEmoji("star")}_Anime:_ **${anime.name}**\n` +
                `${discord.getEmoji("star")}_Episodes:_ **${field("Episodes") || "Unknown"}**\n` +
                `${discord.getEmoji("star")}_Start Date:_ **${date(start)}**\n` +
                `${discord.getEmoji("star")}_End Date:_ **${date(end || start)}**\n` +
                `${discord.getEmoji("star")}_Members:_ **${$(".members strong").first().text() || "Unknown"}**\n` +
                `${discord.getEmoji("star")}_Score:_ **${$('[itemprop="ratingValue"]').first().text() || "Unrated"}**\n` +
                `${discord.getEmoji("star")}_Rank:_ **${$(".ranked strong").first().text() || "Unknown"}**\n` +
                `${discord.getEmoji("star")}_Popularity:_ **${$(".popularity strong").first().text() || "Unknown"}**\n` +
                `${discord.getEmoji("star")}_Description:_ ${$('[itemprop="description"]').first().text().trim().slice(0, 1700)}\n`
            )
            malArray.push(malEmbed)
        }
        return embeds.createReactionEmbed(malArray, true, true)
    }
}