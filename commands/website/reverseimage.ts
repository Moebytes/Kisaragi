/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import axios from "axios"
import * as cheerio from "cheerio"
import {Command} from "../../structures/Command"
import {Embeds} from "../../structures/Embeds"
import {Kisaragi} from "./../../structures/Kisaragi"

export default class ReverseImage extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Reverse image searches an image, avatar, or guild icon.",
            help:
            `
            _Note:_ If no image is found, it defaults to your avatar.
            \`reverseimage\` - Reverse searches the last sent image.
            \`reverseimage url\` - Reverse searches the image from the url.
            \`reverseimage @user/id\` - Reverse searches the user's avatar.
            \`reverseimage guild\` - Reverse searches the guild's icon.
            \`reverseimage me\` - Reverse searches your avatar.
            `,
            examples:
            `
            \`=>reverseimage\`
            \`=>reverseimage https://i.imgur.com/Dt2KANz.jpg\`
            \`=>reverseimage guild\`
            `,
            aliases: ["revimg", "reverseimg"],
            random: "none",
            cooldown: 10,
            voteLocked: true,
            defer: true,
            subcommandEnabled: true
        })
        const urlOption = new SlashCommandOption()
            .setType("string")
            .setName("url")
            .setDescription("Can be a url/user/guild/me.")

        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(urlOption)
    }

    public revSearch = async (image: string) => {
        const data: {url: string, desc: string}[] = []
        const response = await axios.get("https://yandex.com/images/search", {
            params: {rpt: "imageview", url: image}, timeout: 10000
        })
        const $ = cheerio.load(response.data)
        $(".CbirSites-ItemTitle a").each((_, element) => {
            const url = $(element).attr("href")
            if (!url?.match(/^https?:\/\//) || url.length > 2048) return
            const desc = $(element).text().trim() || $(element).attr("aria-label") || "None"
            data.push({url, desc})
        })
        return data
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const input = args[1]
        const id = input?.match(/^(?:<@!?)?(\d{17,20})>?$/)?.[1]
        let image: string | undefined | null
        if (!input) {
            image = await discord.fetchLastAttachment(message)
        } else if (input === "guild") {
            image = message.guild?.iconURL({extension: "png"})
        } else if (id) {
            const user = await discord.users.fetch(id).catch(() => null)
            image = user?.displayAvatarURL({extension: "png"})
        } else if (input !== "me") {
            image = input
        }
        if (!image) image = message.author.displayAvatarURL({extension: "png"})

        const lens = `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(image)}`
        if (!/^https?:\/\/[^\s]+$/i.test(image) || !URL.canParse(image) || lens.length > 2048) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "reverse image search", iconURL: "https://kisaragi.moe/assets/embed/reverseimage.png", url: "https://yandex.com/images/"})
            .setTitle(`**Reverse Image Search** ${discord.getEmoji("gabSip")}`))
        }

        const result = await this.revSearch(image).catch(() => [])
        if (!result.length) {
            const revEmbed = embeds.createEmbed()
            .setAuthor({name: "reverse image search", iconURL: "https://kisaragi.moe/assets/embed/reverseimage.png", url: "https://yandex.com/images/"})
            .setTitle(`**Reverse Image Search** ${discord.getEmoji("gabSip")}`)
            .setURL(lens)
            .setThumbnail(image)
            .setDescription(`No results were found. [**Search on Google**](${lens})`)
            return this.reply(revEmbed)
        }

        const revArray: EmbedBuilder[] = []
        for (const {url, desc} of result) {
            const revEmbed = embeds.createEmbed()
            revEmbed
            .setAuthor({name: "reverse image search", iconURL: "https://kisaragi.moe/assets/embed/reverseimage.png", url: "https://yandex.com/images/"})
            .setTitle(`**Reverse Image Search** ${discord.getEmoji("gabSip")}`)
            .setURL(lens)
            .setThumbnail(image)
            .setDescription(
                `${discord.getEmoji("star")}_Link:_ ${url}\n` +
                `${discord.getEmoji("star")}_Description:_ ${desc.slice(0, 1000)}\n` +
                (lens.length + url.length < 2900 ? `[**Google**](${lens})` : "")
            )
            revArray.push(revEmbed)
        }

        if (revArray.length === 1) {
            return this.reply(revArray[0])
        } else {
            return embeds.createReactionEmbed(revArray, true, true)
        }
    }
}