import { NextRequest, NextResponse } from "next/server";
import { generateLocalDescription } from "@/lib/moondream";
import fs from "fs";
import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
    let tempFilePath = "";
    try {
        const { imageUrl } = await req.json();

        if (!imageUrl) {
            return NextResponse.json(
                { error: "Image URL is required" },
                { status: 400 }
            );
        }

        // Handle Base64 images from client
        let targetPath = imageUrl;
        if (imageUrl.startsWith("data:image")) {
            // Extract base64 data
            const matches = imageUrl.match(/^data:image\/([a-zA-Z+]+);base64,(.+)$/);
            if (!matches || matches.length !== 3) {
                return NextResponse.json({ error: "Invalid image data" }, { status: 400 });
            }

            const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
            const buffer = Buffer.from(matches[2], 'base64');

            // Create temp file
            const tempDir = os.tmpdir();
            const fileName = `moondream-${uuidv4()}.${ext}`;
            tempFilePath = path.join(tempDir, fileName);

            await fs.promises.writeFile(tempFilePath, buffer);
            targetPath = tempFilePath;
        }

        const description = await generateLocalDescription(targetPath);

        // Clean up temp file
        if (tempFilePath && fs.existsSync(tempFilePath)) {
            await fs.promises.unlink(tempFilePath);
        }

        return NextResponse.json({ description });
    } catch (error: any) {
        console.error("Local AI Generation Error:", error);

        // Clean up temp file on error
        if (tempFilePath && fs.existsSync(tempFilePath)) {
            try { await fs.promises.unlink(tempFilePath); } catch { }
        }

        // Handle connection refused specifically to give better error message
        if (error.cause && error.cause.code === 'ECONNREFUSED') {
            return NextResponse.json(
                { error: "Moondream Station is not running. Please start it with 'python -m moondream_station.launcher'." },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { error: "Failed to generate description with local AI." },
            { status: 500 }
        );
    }
}
