/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import axios from "axios"
import * as cheerio from "cheerio"
import {Embeds} from "./../../structures/Embeds"
import {Functions} from "./../../structures/Functions"
import {Kisaragi} from "./../../structures/Kisaragi"

interface Series {
    title: {english: string, romaji: string}
    seasonYear: number
    episodes: number
    nextAiringEpisode?: {episode: number}
    genres: string[]
    description: string
    coverImage: {large: string}
    bannerImage: string
    externalLinks: {site: string, url: string}[]
}

const search = `query ($title: String!) {
    Page(perPage: 20) {
        media(search: $title, type: ANIME) {
            title { english romaji } seasonYear episodes nextAiringEpisode { episode }
            genres description coverImage { large } bannerImage externalLinks { site url }
        }
    }
}`

const seriesUrl = async (link: string) => {
    const path = new URL(link).pathname
    if (path.includes("/series/")) return "https://www.crunchyroll.com" + path
    const base = "https://www.crunchyroll.com"
    const response = await axios.get(base + "/" + path.split("/")[1], {
        maxRedirects: 0, validateStatus: status => status < 400, timeout: 5000
    })
    const location = response.headers.location
    if (location?.includes("/series/")) return base + new URL(location, base).pathname
}

export default class Crunchyroll extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Searches for an anime on crunchyroll.",
            help:
            `
            \`crunchyroll url/query\` - Searches crunchyroll for the url/query.
            `,
            examples:
            `
            \`=>crunchyroll konosuba\`
            `,
            aliases: ["cr", "crunchy"],
            random: "string",
            cooldown: 10,
            defer: true,
            subcommandEnabled: true
        })
        const queryOption = new SlashCommandOption()
            .setType("string")
            .setName("query")
            .setDescription("The query to search.")

        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(queryOption)
    }

    public getEmbed = (show: Series, url: string) => {
        const discord = this.discord
        const embeds = new Embeds(discord, this.message)
        const episodes = show.episodes || (show.nextAiringEpisode ? show.nextAiringEpisode.episode - 1 : "Unknown")
        const crunchyEmbed = embeds.createEmbed()
        crunchyEmbed
        .setAuthor({name: "crunchyroll", iconURL: "https://kisaragi.moe/assets/embed/crunchyroll.png", url: "https://www.crunchyroll.com/"})
        .setTitle(`**Crunchyroll Search** ${discord.getEmoji("himeHappy")}`)
        .setImage(show.bannerImage || show.coverImage.large)
        .setThumbnail(show.coverImage.large)
        .setURL(url)
        .setDescription(
            `${discord.getEmoji("star")}_Anime:_ **${show.title.english || show.title.romaji}**\n` +
            `${discord.getEmoji("star")}_Year:_ **${show.seasonYear || "Unknown"}**\n` +
            `${discord.getEmoji("star")}_Episodes:_ **${episodes}**\n` +
            `${discord.getEmoji("star")}_Genres:_ ${show.genres.join(", ")}\n` +
            `${discord.getEmoji("star")}_Description:_ ${Functions.cleanHTML(show.description || "").slice(0, 1300)}\n`
        )
        return crunchyEmbed
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const query = Functions.combineArgs(args, 1).trim()

        if (!query) {
            return this.noQuery(embeds.createEmbed()
            .setAuthor({name: "crunchyroll", iconURL: "https://kisaragi.moe/assets/embed/crunchyroll.png", url: "https://www.crunchyroll.com/"})
            .setTitle(`**Crunchyroll Search** ${discord.getEmoji("himeHappy")}`))
        }

        const link = query.match(/^https?:\/\/(?:www\.)?crunchyroll\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:series\/([\w-]+)\/?)?([^/?#]*)/i)
        const id = link?.[1]
        let slug: string | undefined = link?.[2]
        if (id && !slug) {
            const params = {p: `site:crunchyroll.com/series/${id}`}
            const {data} = await axios.get("https://search.yahoo.co.jp/search", {params, timeout: 5000})
            const $ = cheerio.load(data)
            slug = $(`a[href*="crunchyroll.com/series/${id}/"]`).first().attr("href")?.split("/")[5]?.split("?")[0]
        }
        if (link && !slug) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "crunchyroll", iconURL: "https://kisaragi.moe/assets/embed/crunchyroll.png", url: "https://www.crunchyroll.com/"})
            .setTitle(`**Crunchyroll Search** ${discord.getEmoji("himeHappy")}`))
        }
        const title = slug ? slug.split("--")[0].replace(/-/g, " ") : query
        const {data} = await axios.post("https://graphql.anilist.co", {query: search, variables: {title}}, {timeout: 10000})
        const shows: Series[] = data.data.Page.media
        const urls = new Map<string, Promise<string | undefined>>()
        const results = await Promise.all(shows.map(async show => {
            const link = show.externalLinks.find(item => item.site === "Crunchyroll")?.url
            if (!link) return
            if (!urls.has(link)) urls.set(link, seriesUrl(link).catch(() => undefined))
            return urls.get(link)
        }))
        const crunchyArray: EmbedBuilder[] = []
        const seen = new Set<string>()
        for (const [i, show] of shows.entries()) {
            const url = results[i]
            const series = url?.match(/\/series\/([\w-]+)/)?.[1]
            if (!url || !series || (id && series !== id) || seen.has(series)) continue
            seen.add(series)
            const crunchyEmbed = this.getEmbed(show, url)
            crunchyArray.push(crunchyEmbed)
        }
        if (!crunchyArray.length) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "crunchyroll", iconURL: "https://kisaragi.moe/assets/embed/crunchyroll.png", url: "https://www.crunchyroll.com/"})
            .setTitle(`**Crunchyroll Search** ${discord.getEmoji("himeHappy")}`))
        }
        return embeds.createReactionEmbed(crunchyArray, false, true)
    }
}