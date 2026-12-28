/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import axios from "axios"
import * as cheerio from "cheerio"
import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "../../structures/Embeds"
import {Functions} from "../../structures/Functions"
import {Kisaragi} from "../../structures/Kisaragi"

interface Score {
    title: string
    share: {publicUrl: string}
    user: {name: string, url: string, image?: string}
    thumbnails?: {original: string}
    pages_count?: number
    date_created?: number
    hits?: number
    comments_count?: number
    truncated_description?: string
}

const searchScores = async (text: string): Promise<Score[]> => {
    const page = await axios.get("https://musescore.com/sheetmusic", {params: {text}, timeout: 5000}).catch(() => null)
    const content = page && cheerio.load(page.data)(".js-store").attr("data-content")
    if (content) {
        const scores = JSON.parse(content).store?.page?.data?.scores
        if (Array.isArray(scores)) return scores
    }
    const params = {p: `site:musescore.com/user/ ${text} sheet music`}
    const {data} = await axios.get("https://search.yahoo.co.jp/search", {params, timeout: 10000})
    const $ = cheerio.load(data)
    const scores: Score[] = []
    $(".sw-Card__title a, ol > li > a").each((_, element) => {
        const url = $(element).attr("href")?.split("?")[0]
        const user = url?.match(/^(https:\/\/musescore\.com\/user\/(\d+))\/scores\/\d+$/)
        const title = ($(element).find("h3").text() || $(element).text()).replace(/ - MuseScore\.com$/i, "")
        if (!url || !user || !title) return
        const summary = $(element).parent().is("li") ? $(element).next("div") : $(element).closest(".sw-Card").find(".sw-Card__summary")
        const date = summary.find(".util-Text--sub").text()
        summary.find("span").remove()
        const description = summary.text().trim()
        const name = description.match(/arranged by (.+?) for /i)?.[1] || user[2]
        scores.push({
            title, share: {publicUrl: url}, user: {name, url: user[1]},
            date_created: Date.parse(date) / 1000, truncated_description: description
        })
    })
    return scores
}

export default class Musescore extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Searches for midi files and sheet music on musescore.",
            help:
            `
            \`musescore query\` - Search for scores
            `,
            examples:
            `
            \`=>musescore anime\`
            `,
            aliases: [],
            random: "none",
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

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const text = Functions.combineArgs(args, 1).trim()
        const scores = await searchScores(text)
        if (!scores[0]) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "musescore", iconURL: "https://kisaragi.moe/assets/embed/musescore.png", url: "https://musescore.com/"})
            .setTitle(`**Musescore Search** ${discord.getEmoji("raphi")}`))
        }
        const museArray: EmbedBuilder[] = []
        for (const score of scores) {
            const url = score.share.publicUrl
            const user = `[**${score.user.name}**](${score.user.url})`
            const star = discord.getEmoji("star")
            const description = score.truncated_description?.replace(/\[url.*?url\]/g, "").slice(0, 1500)
            const museEmbed = embeds.createEmbed()
            .setAuthor({name: "musescore", iconURL: "https://kisaragi.moe/assets/embed/musescore.png", url: "https://musescore.com/"})
            .setTitle(`**Musescore Search** ${discord.getEmoji("raphi")}`)
            .setURL(url)
            .setThumbnail(score.user.image || null)
            .setImage(score.thumbnails?.original || null)
            .setDescription([
                `${star}_Title:_ **${score.title}**`,
                `${star}_Uploader:_ ${user}`,
                score.pages_count != null && `${star}_Pages:_ **${score.pages_count}**`,
                score.date_created && `${star}_Creation Date:_ **${Functions.formatDate(new Date(1000 * score.date_created))}**`,
                score.hits != null && `${star}_Views:_ **${score.hits}**`,
                score.comments_count != null && `${star}_Comments:_ **${score.comments_count}**`,
                description && `${star}_Description:_ ${description}`,
                `[**Download**](${url})`
            ].filter(Boolean).join("\n"))
            museArray.push(museEmbed)
        }
        if (museArray.length === 1) return this.reply(museArray[0])
        return embeds.createReactionEmbed(museArray)
    }
}