/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import axios from "axios"
import {Message, EmbedBuilder} from "discord.js"
import {SlashCommandSubcommand, SlashCommandOption} from "../../structures/SlashCommandOption"
import {Command} from "../../structures/Command"
import {Embeds} from "../../structures/Embeds"
import {Functions} from "../../structures/Functions"
import {Kisaragi} from "../../structures/Kisaragi"
import {shipName, shipPage} from "../../structures/ShipWiki"

interface Ship {
    id: string
    _gid?: number
    alias?: string
    wikiUrl: string
    names: {en: string}
    nationality: string
    thumbnail: string
    skins: {name: string, image: string, chibi?: string}[]
    misc?: {artist?: {name: string, urls?: {Pixiv?: string, Twitter?: string}}}
}

const shipAliases = new Map([
    ["1010001", {alias: "HDN Neptune", wikiUrl: "https://azurlane.koumakan.jp/wiki/Neptune_(Neptunia)"}]
])

const catalogs = new Map<string, Promise<Ship[]>>()

const loadShips = (repo: string) => {
    const cached = catalogs.get(repo)
    if (cached) return cached
    const request = axios.get<Record<string, Ship>>(`https://raw.githubusercontent.com/${repo}/ships.json`, {timeout: 10000})
    .then(({data}) => {
        setTimeout(() => catalogs.delete(repo), 3600000).unref()
        return Object.values(data)
            .filter(ship => ship?.names?.en && ship.wikiUrl && ship.skins?.length)
            .map(ship => ({...ship, ...shipAliases.get(String(ship._gid ?? ship.id))}))
    }).catch(() => {
        catalogs.delete(repo)
        return []
    })
    catalogs.set(repo, request)
    return request
}

const matches = (ship: Ship, query: string) => (ship.alias || ship.names.en).toLowerCase() === query ||
    shipName(ship.wikiUrl).toLowerCase() === query

export default class AzurLane extends Command {
    private readonly defaults = [
        "Kisaragi", "Laffey", "Helena", "Javelin",
        "Warspite", "Unicorn", "Hibiki", "Akatsuki", "Fubuki",
        "Yuudachi", "Yukikaze", "Akashi", "Mutsuki", "Jenkins",
        "Urakaze", "Kizuna AI", "Belfast", "Gridley", "Sims", "Hammann",
        "Eldridge", "Omaha", "Portland", "Crescent", "Juno", "Vampire",
        "Cygnet", "Uzuki", "Shigure", "Bailey", "Minazuki", "Mikazuki",
        "Nicholas", "Radford", "Little Bel", "Agano", "Z18", "22", "Noire", "33",
        "HDN Neptune", "Ayanami", "Murasaki Shion"
    ]
    constructor(discord: Kisaragi, message: Message) {
        super(discord, message, {
            description: "Gets information on an azur lane ship girl.",
            help:
            `
            \`azurlane\` - Gets some handpicked girls.
            \`azurlane shipgirl\` - Gets information on the shipgirl.
            `,
            examples:
            `
            \`=>azurlane kisaragi\`
            \`=>azurlane laffey\`
            `,
            aliases: ["al"],
            random: "none",
            cooldown: 10,
            defer: true,
            subcommandEnabled: true
        })
        const shipOption = new SlashCommandOption()
            .setType("string")
            .setName("shipgirl")
            .setDescription("Shipgirl to search for.")
            
        this.subcommand = new SlashCommandSubcommand()
            .setName(this.constructor.name.toLowerCase())
            .setDescription(this.options.description)
            .addOption(shipOption)
    }

    public run = async (args: string[]) => {
        const discord = this.discord
        const embeds = new Embeds(discord, this.message)
        const query = shipName(Functions.combineArgs(args, 1), this.defaults).toLowerCase()

        const [classic, current] = await Promise.all([
            loadShips("AzurAPI/azurapi-js-setup/master"),
            loadShips("iujab/Lycoris-AzurAPI/main/data")
        ])
        if (!classic.length && !current.length) return this.reply("Azur Lane data is currently unavailable.")
        const original = classic.find(ship => matches(ship, query))
        const latest = current.find(ship => original ? ship.id === String(original._gid) : matches(ship, query))
        const ship = original || latest
        if (!ship?.skins.length) {
            return this.invalidQuery(embeds.createEmbed()
            .setAuthor({name: "azur lane", iconURL: "https://kisaragi.moe/assets/embed/azurlane.png"})
            .setTitle(`**Azur Lane Search** ${discord.getEmoji("kisaragiBawls")}`))
        }

        const name = ship.names.en
        const artist = ship.misc?.artist
        const page = await shipPage("azur-lane", shipName(ship.wikiUrl))
        const bio = page?.$("#Bio").parent().nextUntil("h2, h3").filter("p").text().trim()
        const description = page?.trivia || bio || "None available!"
        const skins = [...ship.skins]
        if (original && latest) {
            for (const skin of latest.skins.slice(1)) {
                if (skins.some(s => s.name === skin.name || s.image === skin.image)) continue
                if (skin.name.endsWith("(Retrofit)") && skins.some(s => s.name === "Retrofit")) continue
                skins.push(skin)
            }
        }

        const azurArray: EmbedBuilder[] = []
        for (const skin of skins) {
            const azurEmbed = embeds.createEmbed()
            .setAuthor({name: "azur lane", iconURL: "https://kisaragi.moe/assets/embed/azurlane.png"})
            .setTitle(`**Azur Lane Search** ${discord.getEmoji("kisaragiBawls")}`)
            .setURL(ship.wikiUrl)
            .setThumbnail(skin.chibi || ship.skins[0].chibi || ship.thumbnail)
            .setImage(skin.image)
            .setDescription(
                `${discord.getEmoji("star")}_Ship Girl:_ **${name}**\n` +
                `${discord.getEmoji("star")}_Nationality:_ **${ship.nationality}**\n` +
                `${discord.getEmoji("star")}_Artist:_ **${artist?.name || "Not found"}**\n` +
                `${discord.getEmoji("star")}_Pixiv:_ ${artist?.urls?.Pixiv || "None"}\n` +
                `${discord.getEmoji("star")}_Twitter_: ${artist?.urls?.Twitter || "None"}\n` +
                `${discord.getEmoji("star")}_Trivia:_ ${Functions.checkChar(description, 1500, " ")}`
            )
            azurArray.push(azurEmbed)
        }
        if (azurArray.length === 1) return this.reply(azurArray[0])
        return embeds.createReactionEmbed(azurArray, true, true)
    }
}