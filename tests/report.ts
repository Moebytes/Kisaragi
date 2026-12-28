/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import {reporters, Runner, Runnable} from "mocha"

const {color, symbols, consoleLog: print} = reporters.Base

class Report extends reporters.Base {
    constructor(runner: Runner, options: Mocha.MochaOptions) {
        super(runner, options)
        if (options.dryRun) {
            runner.on("test end", test => print(test.fullTitle()))
            runner.once("end", () => print(`\n${runner.total} tests listed, none executed`))
            return
        }

        let heading = ""
        const show = (test: Runnable, line: string) => {
            const suite = test.parent?.fullTitle() || "Suite"
            if (suite !== heading) {
                heading = suite
                print("\n  " + color("suite", suite))
            }
            print("    " + line)
        }

        runner.on("pass", test => {
            show(test, color("checkmark", symbols.ok) + color("pass", " " + test.title))
        })
        runner.on("pending", test => {
            show(test, color("pending", "- " + test.title))
        })
        runner.on("fail", (test, error) => {
            show(test, color("fail", `${symbols.err} ${test.title}`))
            print(color("error message", "      " + error.message.split("\n")[0]))
        })

        runner.once("end", () => {
            const {passes, pending, failures} = this.stats
            print(color("green", `\n  ${passes} passing`))
            if (pending) print(color("pending", `  ${pending} skipped`))
            if (failures) print(color("fail", `  ${failures} failing`))
        })
    }
}

export = Report