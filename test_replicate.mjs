import Replicate from "replicate";
import fs from "fs";
// import dotenv from "dotenv";

// Manually load env since we are running with node
const envLocal = fs.readFileSync(".env.local", "utf8");
for (const line of envLocal.split("\n")) {
    const [key, val] = line.split("=");
    if (key && val) process.env[key.trim()] = val.trim();
}

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

async function test() {
    console.log("Testing Replicate with Token:", process.env.REPLICATE_API_TOKEN?.slice(0, 5) + "...");

    try {
        console.log("Starting prediction...");
        const startTime = Date.now();

        const output = await replicate.run(
            "cuuupid/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985",
            {
                input: {
                    garm_img: "https://replicate.delivery/pbxt/KgwTlZyFx5aUU3gc5gMiKuD5nNPTgliMlLUWx160G4z99YjO/sweater.webp",
                    human_img: "https://replicate.delivery/pbxt/KgwTlhCMvDagRrcVzZJbuozNJ8esPqiNAIJS3eMgHrYuHmW4/KakaoTalk_Photo_2024-04-04-21-44-45.png",
                    garment_des: "test sweater",
                    category: "upper_body",
                }
            }
        );

        const endTime = Date.now();
        console.log("Success!");
        console.log("Time taken:", (endTime - startTime) / 1000, "seconds");
        console.log("Output Type:", typeof output, output.constructor.name);

        if (output instanceof ReadableStream) {
            console.log("Output is a ReadableStream. Reading...");
            // Node 18+ web streams
            const reader = output.getReader();
            const chunks = [];
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
            }
            // Combine chunks
            const blob = new Blob(chunks);
            console.log("Stream read complete. Blob size:", blob.size);
            // Verify if it is text (url) or binary
            const text = await blob.text();
            if (text.startsWith("http")) {
                console.log("It was a URL in a stream:", text);
            } else {
                console.log("It seems to be binary data (starts with):", text.slice(0, 20));
            }
        } else {
            console.log("Output:", output);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

test();
