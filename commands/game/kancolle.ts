/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "../../structures/Embeds"
import {Functions} from "../../structures/Functions"
import {Kisaragi} from "../../structures/Kisaragi"
import {shipName, shipPage} from "../../structures/ShipWiki"

export default class Kancolle extends Command {
    private readonly defaults = [
        "Fubuki", "Yuudachi", "Hibiki", "Shimakaze", "Akagi", "Kisaragi",
        "Kongou", "Kashima", "Ikazuchi", "Akatsuki", "Inazuma", "Yayoi",
        "Uzuki", "Urakaze", "Amatsukaze", "Kawakaze", "Tokitsukaze", "Harusame",
        "Etorofu", "Matsuwa", "Tsushima"
    ]
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Gets information on a kancolle ship girl.",
            help:
            `
            \`kancolle\` - Gets some handpicked girls
            \`kancolle shipgirl\` - Gets information on the shipgirl.
            `,
            examples:
            `
            \`=>kancolle fubuki\`
            \`=>kancolle hibiki\`
            `,
            aliases: ["kc", "kantai", "kantaicollection"],
            random: "none",
            cooldown: 10,
            defer: true,
            subcommandEnabled: true
        })
        const girlOption = new SlashCommandOption()
            .setType("string")
            .setName("shipgirl")
            .setDescription("Shipgirl to search for.")
            
        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(girlOption)
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const embeds = new Embeds(discord, this.message)
        const query = shipName(Functions.combineArgs(args, 1), this.defaults)
        const title = query === query.toLowerCase() || query === query.toUpperCase() ? Functions.toProperCase(query) : query
        const page = title && await shipPage("kancolle", title)
        const gallery = page && await shipPage("kancolle", page.title + "/Gallery")
        if (page === undefined || gallery === undefined) return this.reply("Kancolle Wiki is temporarily unavailable.")

        const images = new Set<string>()
        if (page && gallery) {
            const name = page.title.replace(/ /g, "_").toLowerCase()
            gallery.$("a.image").each((_, element) => {
                const url = gallery.$(element).attr("href")?.split("/revision/")[0]
                if (!url?.startsWith("https://static.wikia.nocookie.net/kancolle/images/")) return
                if (url.endsWith(".png") && url.toLowerCase().includes(name)) images.add(url)
            })
        }
        if (!page || !images.size) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "kancolle", iconURL: "https://kisaragi.moe/assets/embed/kancolle.png"})
            .setTitle(`**Kancolle Search** ${discord.getEmoji("poiHug")}`))
        }

        const thumb = page.$(".infobox-ship-card a").first().attr("href")
        const description = Functions.checkChar(page.trivia, 3900, " ")
        const kancolleArray: EmbedBuilder[] = []
        for (const image of images) {
            const kancolleEmbed = embeds.createEmbed()
            .setAuthor({name: "kancolle", iconURL: "https://kisaragi.moe/assets/embed/kancolle.png"})
            .setTitle(`**Kancolle Search** ${discord.getEmoji("poiHug")}`)
            .setURL(`https://kancolle.fandom.com/wiki/${page.title.replace(/ /g, "_")}`)
            .setThumbnail(thumb || null)
            .setImage(image)
            .setDescription(`${discord.getEmoji("star")}_Ship Girl:_ **${page.title}**\n` + description)
            kancolleArray.push(kancolleEmbed)
        }
        if (kancolleArray.length === 1) return this.reply(kancolleArray[0])
        return embeds.createReactionEmbed(kancolleArray, true, true)
    }
}