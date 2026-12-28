/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Kisaragi - A kawaii discord bot ❤                         *
 * Copyright © 2026 Moebytes <moebytes.com>                  *
 * Licensed under CC BY-NC 4.0. See license.txt for details. *
 * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */

import fs from "fs"
import {setup} from "../setup"

setup()

for (const file of fs.readdirSync(__dirname).sort((a, b) => a.split(".")[0].localeCompare(b.split(".")[0]))) {
    if (file.endsWith(".spec.ts")) require("./" + file)
}

require("./routes").checkInventory()