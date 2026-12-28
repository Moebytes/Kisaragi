/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {Message} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "./../../structures/Embeds"
import {Functions} from "./../../structures/Functions"
import {Kisaragi} from "./../../structures/Kisaragi"

export default class Time extends Command {
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Gets the current time in a city.",
            help:
            `
            \`time city/country\` - Gets the time.
            `,
            examples:
            `
            \`=>time new york\`
            `,
            aliases: ["clock"],
            cooldown: 5,
            subcommandEnabled: true
        })
        const cityOption = new SlashCommandOption()
            .setType("string")
            .setName("city")
            .setDescription("The city or country.")
            .setRequired(true)
            
        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(cityOption)
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const message = this.message
        const embeds = new Embeds(discord, message)
        const city = Functions.combineArgs(args, 1)?.trim()
        if (!city) return message.reply(`What city do you want to search for ${discord.getEmoji("kannaCurious")}`)

        const zone = Intl.supportedValuesOf("timeZone").find(z => z.toLowerCase().includes(city.toLowerCase().replace(/ +/g, "_")))
        if (!zone) return message.reply("Could not find that city!")

        const date = new Date()
        const cityName = zone.replace(/\//g, " ").replace("America", "").replace(/_/g, " ").trim()
        const utc = new Intl.DateTimeFormat("en-US", {timeZone: zone, timeZoneName: "longOffset"})
            .formatToParts(date).find(part => part.type === "timeZoneName")?.value.slice(3) || "+00:00"
        const day = date.toLocaleDateString("en-US", {timeZone: zone, dateStyle: "full"})
        const time = date.toLocaleTimeString("en-US", {timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3})

        const timeEmbed = embeds.createEmbed()
        timeEmbed
        .setAuthor({name: "time", iconURL: "https://kisaragi.moe/assets/embed/time.png"})
        .setTitle(`**Time** ${discord.getEmoji("yaoi")}`)
        .setDescription(
            `${discord.getEmoji("star")}_City:_ **${cityName}**\n` +
            `${discord.getEmoji("star")}_Timezone:_ \`GMT ${utc}\`\n` +
            `${discord.getEmoji("star")}_Date:_ \`${day}\`\n` +
            `${discord.getEmoji("star")}_Current Time:_ \`${time}\``
        )
        return this.reply(timeEmbed)
    }
}
