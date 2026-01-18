import { Client } from "@gradio/client";
import fs from "fs";

function log(msg) {
    console.log(msg);
    fs.appendFileSync("debug_log.txt", msg + "\n");
}

async function testPrediction() {
    fs.writeFileSync("debug_log.txt", "Starting Test (Submit Mode)...\n");

    const space = "Kwai-Kolors/Kolors-Virtual-Try-On";

    log(`\n--- Testing ${space} ---`);
    try {
        log(`Connecting to ${space}...`);
        const client = await Client.connect(space);
        log("Connected. Fetching sample images...");

        const modelRes = await fetch("https://raw.githubusercontent.com/gradio-app/gradio/main/test/test_files/bus.png");
        const modelBlob = await modelRes.blob();

        const garmentRes = await fetch("https://raw.githubusercontent.com/gradio-app/gradio/main/test/test_files/bus.png");
        const garmentBlob = await garmentRes.blob();

        log("Images ready. Submitting job...");
        const startTime = Date.now();

        const submission = client.submit("/tryon", {
            person_img: modelBlob,
            garment_img: garmentBlob,
            seed: 0,
            randomize_seed: true
        });

        submission.on("status", (status) => {
            log(`STATUS: ${status.stage} - ${status.message || ""} (Queue: ${status.position}/${status.queue_size})`);
        });

        submission.on("data", (data) => {
            log(`DATA RECEIVED: ${JSON.stringify(data)}`);
            const endTime = Date.now();
            log(`Success! Time: ${(endTime - startTime) / 1000}s`);
        });

        // Wait for it
        await new Promise((resolve, reject) => {
            // Wait max 2 mins for test
            setTimeout(() => reject(new Error("Test Timeout")), 120000);

            // We don't have a clear "done" event in some versions, but 'data' usually ends it for single output
            // Or use result/predict wrapper. But let's just wait for data.
        });

    } catch (e) {
        log(`Failed: ${e.message}`);
    }

    log("Test Complete.");
}

testPrediction();
