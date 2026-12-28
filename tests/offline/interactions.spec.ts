/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {ApplicationIntegrationType, InteractionContextType, Message} from "discord.js"
import {caller, instantiate, makeDiscord} from "../mock"

describe("installation detection", () => {
    it("returns the fetched message for an ephemeral kaomoji reply", async () => {
        const {client, interaction} = makeDiscord()
        const input = interaction("fun", [], "kaomoji")
        input.authorizingIntegrationOwners = {[ApplicationIntegrationType.UserInstall]: caller.id}
        const reply = await instantiate(client, "kaomoji", input).run(["kaomoji"])
        assert.equal(input.ephemeral, true)
        assert.ok(reply instanceof Message)
    })

    it("recognizes a user-only install even with a cached guild", () => {
        const {client, interaction, guild} = makeDiscord()
        const input = interaction("ping")
        input.authorizingIntegrationOwners = {[ApplicationIntegrationType.UserInstall]: caller.id}
        assert.equal(input.guild, guild)
        assert.equal(client.isUncachedInteraction(input), true)
    })

    it("recognizes the guild install even with both installs and no cached guild", () => {
        const {client, interaction, guild} = makeDiscord()
        const input = interaction("ping")
        input.authorizingIntegrationOwners[ApplicationIntegrationType.UserInstall] = caller.id
        client.guilds.cache.delete(guild.id)
        assert.equal(input.guild, null)
        assert.equal(client.isUncachedInteraction(input), false)
    })

    it("excludes direct messages with the bot", () => {
        const {client, interaction} = makeDiscord()
        const input = interaction("ping")
        input.guildId = null
        input.context = InteractionContextType.BotDM
        input.authorizingIntegrationOwners = {[ApplicationIntegrationType.UserInstall]: caller.id}
        assert.equal(client.isUncachedInteraction(input), false)
    })
})
