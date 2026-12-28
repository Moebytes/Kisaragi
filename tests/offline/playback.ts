/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {Functions} from "../../structures/Functions"
import {Value, withSDK} from "../mock"

const track = "fixture.wav"

export const checkPlayback = async (name: string, args: Value[], method: string, expected: unknown[], pattern: RegExp) => {
    stub(Functions, "timeout", async () => {})
    stub(Functions, "deferDelete", async () => {})
    const calls: unknown[][] = []
    const settings = {filters: [], effects: []}
    class Audio {
        [method](...params: unknown[]) {
            calls.push(params)
        }
        checkMusicPermissions = () => true
        checkMusicPlaying = () => true
        getQueue = () => [{file: track, message: {}}]
        getSettings = () => settings
        updateNowPlaying = async () => "Now playing"
    }
    const {last} = await withSDK(name, "../structures/Audio", {Audio}, args, ({client}) => {
        stub(client, "edit", async () => {})
    })
    assert.deepEqual(calls, [expected])
    assert.match(last.content ?? "", pattern)
}

export const checkEffect = async (name: string, values: Value[], method = name) => {
    const params = name === "delay" ? [values] : values
    await checkPlayback(name, values.map(String), method, [track, ...params, false], /applied|added|changed|reversed/i)
}