/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import fs from "fs"
import path from "path"
import {APIEmbed, ApplicationCommandType, ApplicationIntegrationType, ChatInputCommandInteraction, ClientUser, Collection, Guild,
    MessageContextMenuCommandInteraction, ModalSubmitInteraction, TextChannel, UserContextMenuCommandInteraction} from "discord.js"
import {Kisaragi} from "../structures/Kisaragi"
import {Command} from "../structures/Command"
import {SQLQuery} from "../structures/SQLQuery"

export const caller = {id: "1200000000000000001", username: "Alice", discriminator: "0", avatar: "abc"}
export const target = {...caller, id: "1200000000000000002", username: "Bob"}
const bot = {...caller, id: "1200000000000000003", username: "Kisaragi", bot: true}
const guildId = "1200000000000000004"
const channelId = "1200000000000000005"
const role = {id: guildId, name: "@everyone", permissions: "0", position: 0, color: 0}
const channel = {id: channelId, guild_id: guildId, name: "general", type: 0, permission_overwrites: []}
const member = (user: typeof caller) => ({user, joined_at: "2024-04-01T00:00:00Z", roles: []})
const message = {
    id: "1200000000000000007", channel_id: channelId, guild_id: guildId, type: 0, author: bot,
    content: "", attachments: [], embeds: [], mentions: [], mention_roles: [], timestamp: "2024-05-01T00:00:00Z"
}

export interface Payload {
    content?: string
    embeds?: APIEmbed[]
    components?: {components: {custom_id?: string}[]}[]
    files: Buffer[]
    route: string
}

export type Value = string | number | boolean
export type Option = {name: string, type: number, value: Value}

export const makeDiscord = () => {
    const client = new Kisaragi({intents: []})
    client.user = Reflect.construct(ClientUser, [client, bot])
    client.getEmoji = (name) => ({name, identifier: name + ":1200000000000000008", id: "1200000000000000008", toString: () => `:${name}:`}) as any
    Object.defineProperty(client, "application", {value: {
        id: bot.id,
        entitlements: {fetch: async () => new Collection([["test", {isUserSubscription: () => true, isActive: () => true}]])}
    }})
    const guild: Guild = Reflect.construct(Guild, [client, {
        id: guildId, name: "Test Guild", owner_id: bot.id, member_count: 3, features: [], roles: [role],
        members: [caller, target, bot].map(member), channels: [channel], emojis: [{name: "wave", id: "1200000000000000010", roles: []}], voice_states: [], presences: [],
        icon: "guild-icon", banner: "guild-banner", splash: "guild-splash", verification_level: 1
    }])
    Object.defineProperty(guild, "shard", {value: {id: 0}})
    client.guilds.cache.set(guildId, guild)
    const room = guild.channels.cache.get(channelId) as TextChannel
    const replies: Payload[] = []
    const requests: string[] = []
    let original = message
    const acknowledged = new Set<string>()
    const modals: {custom_id: string, components: {components: {custom_id: string}[]}[]}[] = []

    // Keep discord.js option resolution, response lifecycle, and payload/file serialization intact.
    client.rest.request = async ({fullRoute: route, method, body, files}: any) => {
        requests.push(`${method} ${route}`)
        const callback = route.startsWith("/interactions/")
        if (callback) {
            assert(!acknowledged.has(route), "duplicate initial acknowledgement")
            acknowledged.add(route)
            if (body.type === 9) {
                modals.push(JSON.parse(JSON.stringify(body.data)))
                return
            }
            if (body.type === 5) return
            assert.equal(body.type, 4)
        } else if (method === "GET") {
            if (/^\/users\/\d+$/.test(route)) return {...target, id: route.split("/").at(-1)}
            if (decodeURIComponent(route).endsWith("/@original")) return original
            if (route.endsWith("/messages") || route.endsWith("/invites") || route.endsWith("/bans")) return []
        }
        if (callback || (/^(POST|PATCH)$/.test(method) && /^\/(webhooks|channels)\//.test(route))) {
            const payload = JSON.parse(JSON.stringify(callback ? body.data : body))
            replies.push({...payload, route, files: files?.map((file: any) => file.data) ?? []})
            original = {...message, ...payload, attachments: []}
            if (callback) return {interaction: {id: message.id, type: 2}}
            return original
        }
        if (method === "DELETE" && route.startsWith(`/channels/${channelId}/messages/`)) return
        if (method === "PUT" && route.includes("/reactions/")) return
        throw new Error(`Unexpected Discord request ${method} ${route}`)
    }

    const common = {application_id: bot.id, channel, guild_id: guildId, member: member(caller), entitlements: [],
        authorizing_integration_owners: {[ApplicationIntegrationType.GuildInstall]: guildId}}
    const submit = (custom_id: string, value: string): ModalSubmitInteraction => Reflect.construct(ModalSubmitInteraction, [client, {
        ...common, type: 5, id: "1200000000000000012", token: "submit",
        data: {custom_id, components: [{type: 1, components: [{type: 4, custom_id: "factor-input", value}]}]}
    }])
    const interaction = (name: string, options: Option[] = [], sub?: string, type = ApplicationCommandType.ChatInput) => {
        const data = {
            name, type, id: "1200000000000000009",
            options: sub ? [{type: 1, name: sub, options}] : options,
            target_id: type === 3 ? message.id : target.id,
            resolved: {users: {[target.id]: target}, members: {[target.id]: member(target)},
                roles: {[role.id]: role}, channels: {[channelId]: channel}, messages: {[message.id]: {
                    ...message, embeds: [{type: "rich", image: {url: "https://example.org/test.png"}}]
                }}}
        }
        const ctor = type === 2 ? UserContextMenuCommandInteraction :
            type === 3 ? MessageContextMenuCommandInteraction : ChatInputCommandInteraction
        const input: ChatInputCommandInteraction = Reflect.construct(ctor, [client, {
            ...common, type: 2, id: "1200000000000000006", token: "mock", data
        }])
        return Object.assign(input, {author: input.user})
    }
    return {client, guild, room, interaction, replies, requests, submit, modals}
}

SQLQuery.run = async () => []

const folder = path.resolve(__dirname, "../commands")
export const catalog = new Map<string, Command>()
const registry = makeDiscord()
for (const dir of fs.readdirSync(folder, {withFileTypes: true})) {
    if (!dir.isDirectory()) continue
    const category = dir.name === "japanese" ? "weeb" : dir.name
    for (const file of fs.readdirSync(path.join(folder, dir.name))) {
        if (!/\.[jt]s$/.test(file) || /^(empty|tempCodeRunnerFile)\./.test(file)) continue
        const name = file.split(".")[0]
        assert(!catalog.has(name), `Duplicate command ${name}`)
        const source = path.join(folder, dir.name, file)
        const command: Command = new (require(source).default)(registry.client, null)
        catalog.set(name, Object.assign(command, {name, category, path: source}))
    }
}

export const instantiate = (client: Kisaragi, name: string, input?: unknown): Command => {
    const item = catalog.get(name)!
    assert(item, `Unknown command ${name}`)
    const command = new (require(item.path).default)(client, input)
    client.commands.set(name, command)
    return Object.assign(command, {name, category: item.category, path: item.path})
}

export const invoked = new Set<string>()

export const invoke = async (name: string, args: Value[] = [], prepare?: (fixture: ReturnType<typeof makeDiscord>) => void) => {
    const fixture = makeDiscord()
    const {client, replies, interaction, requests} = fixture
    prepare?.(fixture)
    const item = catalog.get(name)!
    const schema = item.subcommand?.toJSON() ?? item.slash
    const options = args.map((value, i) => {
        const option = schema?.options?.[i]
        return {name: option?.name ?? "input", type: option?.type ?? 3, value}
    })
    const input = item.options.subcommandEnabled ?
        interaction(item.category.replace(" ", ""), options, name) : interaction(name, options)
    const command = instantiate(client, name, input)
    if (command.options.defer) await command.deferReply()
    const resolved = item.options.subcommandEnabled ? input.options.data[0].options! : input.options.data
    invoked.add(name)
    await command.run([name, ...resolved.map(o => o.value)] as string[])
    // Several handlers fire and forget their reply.
    await new Promise(resolve => setImmediate(resolve))
    assert(input.replied, `${name} did not reply (${requests.join(", ")})`)
    assert(replies.length, `${name} sent no message`)
    for (const reply of replies) {
        assert(reply.content?.trim() || reply.embeds?.length || reply.files.length, "empty message")
        assert((reply.content?.length ?? 0) <= 2000, "content exceeds Discord's limit")
        assert((reply.embeds?.length ?? 0) <= 10, "too many embeds")
        let total = 0
        for (const embed of reply.embeds ?? []) {
            assert((embed.title?.length ?? 0) <= 256 && (embed.description?.length ?? 0) <= 4096, "oversized embed")
            assert((embed.fields?.length ?? 0) <= 25, "too many embed fields")
            total += [embed.title, embed.description, embed.footer?.text, embed.author?.name,
                ...embed.fields?.flatMap(f => [f.name, f.value]) ?? []].join("").length
        }
        assert(total <= 6000, "combined embeds exceed Discord's character limit")
    }
    const text = replies.flatMap(r => [r.content, ...r.embeds?.flatMap(e => [e.title, e.description]) ?? []]).filter(Boolean).join("\n")
    return {...fixture, input, text, last: replies.at(-1)!, embed: replies.at(-1)!.embeds?.[0]}
}

// Load only the handler against a replacement SDK. Restore both modules even on failure.
export const withSDK = async (name: string, dependency: string, sdk: unknown, args: Value[], prepare?: Parameters<typeof invoke>[2]) => {
    const source = catalog.get(name)!.path
    const handler = require.cache[source]
    const id = require.resolve(dependency)
    const original = require.cache[id]
    try {
        require.cache[id] = {...original, exports: sdk, loaded: true} as NodeModule
        delete require.cache[source]
        return await invoke(name, args, prepare)
    } finally {
        require.cache[source] = handler
        if (original) require.cache[id] = original
        else delete require.cache[id]
    }
}