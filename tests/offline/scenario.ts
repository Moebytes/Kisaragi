/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import assert from "assert/strict"
import {stub} from "../stub"
import {invoke, Value} from "../mock"
import {SQLQuery} from "../../structures/SQLQuery"

export const checkReply = async (name: string, expected: RegExp, args: Value[] = []) => {
    const {text} = await invoke(name, args)
    assert.match(text, expected)
}

export const checkPermission = async (name: string, expected: RegExp, args: Value[] = []) => {
    const queries = stub(SQLQuery, "run")
    const {text, requests} = await invoke(name, args)
    assert.match(text, expected)
    for (const [query] of queries) assert.match(query.text, /^SELECT /)
    assert(requests.every(r => !r.includes("/guilds/") && !r.includes("/channels/")))
}

export const grantRole = () => {
    stub(SQLQuery, "run", async ({text, values}) => {
        if (text.includes(`FROM "special roles"`)) {
            assert(values?.length)
            return [[values[0]]]
        }
        return []
    })
}