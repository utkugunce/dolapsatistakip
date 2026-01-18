import { Client } from "@gradio/client";
import fs from "fs";

async function inspect(space) {
    fs.writeFileSync("debug_log.txt", `Inspecting ${space}\n`);
    try {
        const client = await Client.connect(space);
        const info = await client.view_api();
        fs.appendFileSync("debug_log.txt", JSON.stringify(info, null, 2));
    } catch (e) {
        fs.appendFileSync("debug_log.txt", `Error: ${e.message}\n`);
    }
}

inspect("human-ai/outfit-anyone");
