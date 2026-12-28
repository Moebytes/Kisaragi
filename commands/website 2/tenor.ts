/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "./../../structures/Embeds"
import {Functions} from "./../../structures/Functions"
import {Kisaragi} from "./../../structures/Kisaragi"

import axios from "axios"
import * as cheerio from "cheerio"

export default class TenorCommand extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Searches for gifs on tenor.",
            help:
            `
            \`tenor\` - Posts a random gif
            \`tenor query\` - Searches for a gif with the query
            \`tenor url\` - Gets the gif from the url
            `,
            examples:
            `
            \`=>tenor\`
            \`=>tenor anime\`
            `,
            aliases: ["ten"],
            random: "none",
            cooldown: 5,
            defer: true,
            subcommandEnabled: true
        })
        const queryOption = new SlashCommandOption()
            .setType("string")
            .setName("query")
            .setDescription("The query to search.")

        this.subcommand = new SlashCommandSubcommand()
            .setName("tenor")
            .setDescription(this.options.description)
            .addOption(queryOption)
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const query = Functions.combineArgs(args, 1).trim()
        const id = query.match(/^https?:\/\/(?:www\.)?tenor\.com\/(?:[a-z-]+\/)?view\/(?:[^/?#]*-)?(\d+)/i)?.[1]
        const path = id ? `view/${id}` : query ? `search/${encodeURIComponent(query.replace(/\s+/g, "-"))}-gifs` : ""
        const {data} = await axios.get(`https://tenor.com/${path}`, {timeout: 10000})
        const $ = cheerio.load(data)
        const store = JSON.parse($("#store-cache").text())
        const group = id ? store.gifs.byId[`g:${id}`] : query ? Object.values(store.universal.search)[0] : store.gifs.featured
        const result = group?.results?.slice(0, 10) || []
        const tenorArray: EmbedBuilder[] = []
        for (const gif of result) {
            const formats = gif.media_formats
            const smaller = formats?.mediumgif?.url || formats?.tinygif?.url
            const url = formats?.gif?.size > 10 * 1024 * 1024 && smaller ? smaller : formats?.gif?.url || smaller
            if (!url || !gif.itemurl) continue
            const image = url.replace(/^https:\/\/media\d*\.tenor\.com\/m\//i, "https://media.tenor.com/")
            const tenorEmbed = embeds.createEmbed()
            tenorEmbed
            .setAuthor({name: "tenor", iconURL: "https://kisaragi.moe/assets/embed/tenor.png", url: "https://tenor.com/"})
            .setTitle(`**Tenor Gif** ${discord.getEmoji("raphi")}`)
            .setURL(gif.itemurl)
            .setDescription(
                `${discord.getEmoji("star")}_Title:_ **${gif.title || gif.h1_title || gif.content_description || "Untitled"}**\n` +
                `${discord.getEmoji("star")}_Creation Date:_ **${Functions.formatDate(new Date(gif.created * 1000))}**`
            )
            .setImage(image)
            tenorArray.push(tenorEmbed)
        }

        if (!tenorArray.length) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "tenor", iconURL: "https://kisaragi.moe/assets/embed/tenor.png", url: "https://tenor.com/"})
            .setTitle(`**Tenor Gif** ${discord.getEmoji("raphi")}`))
        }
        if (tenorArray.length === 1) {
            return this.reply(tenorArray[0])
        } else {
            return embeds.createReactionEmbed(Functions.shuffleArray(tenorArray), true, true)
        }
    }
}