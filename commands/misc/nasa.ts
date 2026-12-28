/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import axios from "axios"
import * as cheerio from "cheerio"
import {Embeds} from "./../../structures/Embeds"
import {Functions} from "./../../structures/Functions"
import {Kisaragi} from "./../../structures/Kisaragi"

const apod = "https://science.nasa.gov/wp-json/wp/v2/apod-basic"

export default class Nasa extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Posts a random picture of space.",
            help:
            `
            \`nasa\` - Posts a random picture
            \`nasa today\` - Posts the astronomy picture of the day
            \`nasa date?\` - Posts the astronomy picture of a day, YYYY-MM-DD format
            `,
            examples:
            `
            \`=>nasa\`
            \`=>nasa 2020-03-07\`
            `,
            aliases: ["space", "apod"],
            random: "none",
            cooldown: 10,
            defer: true,
            subcommandEnabled: true
        })
        const dateOption = new SlashCommandOption()
            .setType("string")
            .setName("date")
            .setDescription("Can be an optional date or today.")
            
        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(dateOption)
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const date = args[1] || Functions.randomDate(new Date(2015, 0, 1), new Date()).toISOString().slice(0, 10)
        if (date !== "today" && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return this.reply("The date must be in **YYYY-MM-DD** format!")

        const path = date === "today" ? "?per_page=1" : "/" + date.slice(2).replace(/-/g, "")
        const result = await axios.get(apod + path, {timeout: 15000, validateStatus: status => [200, 400, 404].includes(status)}).catch(() => null)
        if (!result) return this.reply("NASA is temporarily unavailable.")
        const data = date === "today" ? result.data?.[0] : result.data
        if (!data?.date || (date !== "today" && data.date !== date)) return this.reply("Could not find a picture for that date.")

        const explanation = cheerio.load(data.explanation || "").text().trim().replace(/^Explanation:\s*/i, "")
        const checkedMessage = Functions.checkChar(explanation, 1900, ".")
        const inline = cheerio.load(data.basic_html || "")("img").first().attr("src")
        const direct = /\.(jpe?g|png|webp|gif)(?:[?#]|$)/i.test(data.url) ? data.url : undefined
        const source = [data.thumbnail_url, inline, data.hdurl, direct].find(url => /^https?:\/\//i.test(url))
        const image = source && /\.(jpe?g|png)(?:[?#]|$)/i.test(source)
            ? source.replace("https://assets.science.nasa.gov/content/dam/science/", "https://assets.science.nasa.gov/dynamicimage/assets/science/")
            : source
        const nasaEmbed = embeds.createEmbed()
        .setAuthor({name: "nasa", iconURL: "https://kisaragi.moe/assets/embed/nasa.png"})
        .setTitle(`**Nasa Picture** ${discord.getEmoji("cute")}`)
        .setURL(data.permalink || data.url)
        .setDescription(
        `${discord.getEmoji("star")}_Title:_ **${data.title}**\n` +
        `${discord.getEmoji("star")}_Date:_ **${Functions.formatDate(data.date + "T00:00:00")}**\n` +
        `${discord.getEmoji("star")}_Explanation:_ ${checkedMessage || "No explanation available."}\n`
        )
        .setImage(image || null)
        .setThumbnail(message.author!.displayAvatarURL())

        return this.reply(nasaEmbed)
    }
}