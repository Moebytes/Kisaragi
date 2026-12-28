/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {ApplicationCommandOptionType as Type, ApplicationCommandType} from "discord.js"
import InteractionCreate from "../../events/interactionCreate"
import {catalog, instantiate, invoked, makeDiscord, Option, target, Value} from "../mock"
import expected from "./commands.json"

const sample = (type: Type, index: number): Value => {
    switch (type) {
        case Type.String: return `test value ${index}`
        case Type.Integer: return index + 2
        case Type.Number: return index + 1.5
        case Type.Boolean: return false
        case Type.Channel: return "1200000000000000005"
        case Type.Role: return "1200000000000000004"
        case Type.User:
        case Type.Mentionable: return target.id
        default: throw new Error(`Add a fixture for option type ${type}`)
    }
}

const dispatch = async (name: string, options: Option[], context?: ApplicationCommandType) => {
    const {client, interaction, requests} = makeDiscord()
    const leaf = instantiate(client, name)
    const group = leaf.category.replace(" ", "")
    const nested = !context && leaf.options.subcommandEnabled
    if (nested) instantiate(client, group + "slash")
    const input = interaction(context ? leaf.context.name : nested ? group : name, options, nested ? name : undefined, context)
    const calls: unknown[] = []
    leaf.run = async args => {
        calls.push({args, bound: leaf.message === (input as unknown), deferred: input.deferred})
    }
    await new InteractionCreate(client).run(input)
    const values = context ? [input.options.data[0].value] : options.map(o => o.value)
    assert.deepEqual(calls, [{args: [name, ...values], bound: true, deferred: !context && leaf.options.defer}], requests.join(", "))
}

export const checkInventory = () => {
    describe("registration", () => {
        it("matches the reviewed command and option inventory", () => {
            const actual: {[key: string]: string} = {}
            for (const [name, command] of catalog) {
                const {options, slash, subcommand, context, category} = command
                const schema = options.subcommandEnabled ? subcommand.toJSON() : slash
                let route = options.subcommandEnabled ? `/${category.replace(" ", "")} ${name}` :
                    options.slashEnabled ? `/${slash.name}` : "unregistered"
                if (!name.endsWith("slash")) {
                    for (const o of schema?.options ?? []) {
                        route += ` ${o.name}${o.required ? "" : "?"}:${Type[o.type]}`
                        if ("choices" in o && o.choices) route += "=" + o.choices.map(c => c.value).join("|")
                    }
                }
                if (options.contextEnabled) route += ` + ${ApplicationCommandType[context.type]} ${context.name}`
                actual[name] = route
            }
            assert.deepEqual(actual, expected)
        })
    })

    after(() => {
        if (process.argv.some(arg => /^(--f?grep|-g|-f|--invert|--bail)/.test(arg))) return
        const missing = [...catalog.values()].filter(({options, name}) =>
            options.enabled && !name.endsWith("slash") && !invoked.has(name) &&
            (options.subcommandEnabled || options.slashEnabled || options.contextEnabled))
        assert(!missing.length, `Missing command tests for ${missing.map(c => c.name).join(", ")}`)
    })
}

export const checkRoutes = (group: string) => {
    describe("slash options", () => {
        for (const [name, command] of catalog) {
            if (command.category !== group) continue
            const {options, slash, subcommand, category, context} = command
            if (!options.enabled || (!options.slashEnabled && !options.subcommandEnabled)) {
                it.skip(`${name} - unregistered`)
                continue
            }
            if (name.endsWith("slash")) {
                it(`/${slash.name} - subcommands`, () => {
                    const children = [...catalog.values()].filter(c => c.category === category && c.options.subcommandEnabled)
                    assert.equal(name, slash.name + "slash")
                    assert(children.length > 0 && children.length <= 25)
                    assert.deepEqual(slash.options, children.map(c => c.subcommand.toJSON()))
                })
                continue
            }
            const schema = options.subcommandEnabled ? subcommand.toJSON() : slash
            const fields = schema.options ?? []
            const all = fields.map((o, i) => ({
                name: o.name, type: o.type, value: ("choices" in o ? o.choices?.[0]?.value : undefined) ?? sample(o.type, i)
            }))
            const required = all.filter((_, i) => fields[i].required)
            const label = required.map(o => o.name).join(", ") || "no options"
            it(`${name} - ${label}`, async () => {
                assert.equal(schema.name, name)
                assert.equal(new Set(fields.map(o => o.name)).size, fields.length)
                assert.deepEqual(all.slice(0, required.length), required)
                await dispatch(name, required)
            })
            if (all.length > required.length) {
                const optionsLabel = all.length > 4 ? "all options" : all.map(o => o.name).join(", ")
                it(`${name} - ${optionsLabel}`, () => dispatch(name, all))
            }
            for (const [index, field] of fields.entries()) {
                if (!field.required && all.length > required.length + 1) {
                    it(`${name} - add ${field.name}`, () => dispatch(name, [...required, all[index]]))
                }
                if ("choices" in field) for (const choice of field.choices ?? []) {
                    it(`${name} - ${field.name}=${choice.value}`, () => dispatch(name,
                        all.map((o, i) => i === index ? {...o, value: choice.value} : o)))
                }
            }
            if (options.contextEnabled) it(`${name} - context menu`, () => dispatch(name, [], context.type))
            if (options.contextEnabled && context.type === ApplicationCommandType.User) {
                it(`${name} - selected user`, async () => {
                    const {client, interaction, replies} = makeDiscord()
                    const input = interaction(context.name, [], undefined, context.type)
                    await instantiate(client, name, input).run([name, String(input.options.data[0].value)])
                    assert.match(replies[0].embeds?.[0].description ?? "", /Bob/)
                })
            }
        }
    })
}