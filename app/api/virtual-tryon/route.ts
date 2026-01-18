import { NextRequest, NextResponse } from 'next/server';
import Replicate from "replicate";
import fs from 'fs';
import path from 'path';

export const maxDuration = 300; // Keep high timeout just in case

export async function POST(request: NextRequest) {
  try {
    // Get category from request or default to 'upper_body'
    const { garmentImage, modelImage, category = 'upper_body' } = await request.json();

    if (!garmentImage) {
      return NextResponse.json(
        { error: 'Ürün fotoğrafı gerekli' },
        { status: 400 }
      );
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: 'Replicate API Token bulunamadı. Lütfen .env.local dosyasını kontrol edin.' },
        { status: 500 }
      );
    }

    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });

    // Default model image logic handled by frontend or use a default URL here if undefined
    // For now we assume frontend sends it or we use a public accessible placeholder if needed.
    // If modelImage is local file (blob: or base64), Replicate generally accepts URLs or base64.
    // If modelImage is local file (blob: or base66), Replicate generally accepts URLs or base64.
    // However, Replicate works best with public URLs. If sending base64, ensure it's a data URI.

    // Check if modelImage is provided, if not use a robust default or error
    // Check if modelImage is provided, if not use a robust default or error
    // Check if modelImage is provided, if not use a robust default or error
    // Check if modelImage is provided, if not use a robust default or error
    let effectiveModelImage = modelImage;
    if (!effectiveModelImage) {
      // Using the user-uploaded specific model image (converted to png)
      try {
        const defaultModelPath = path.join(process.cwd(), 'public', 'default-model.png');
        if (fs.existsSync(defaultModelPath)) {
          // Read file and convert to base64 data uri
          const bitmap = fs.readFileSync(defaultModelPath);
          const base64 = Buffer.from(bitmap).toString('base64');
          effectiveModelImage = `data:image/png;base64,${base64}`;
        } else {
          console.warn("Default model file not found at " + defaultModelPath);
          effectiveModelImage = "https://replicate.delivery/pbxt/KgwTlhCMvDagRrcVzZJbuozNJ8esPqiNAIJS3eMgHrYuHmW4/KakaoTalk_Photo_2024-04-04-21-44-45.png";
        }
      } catch (e) {
        console.error("Error reading default model:", e);
        effectiveModelImage = "https://replicate.delivery/pbxt/KgwTlhCMvDagRrcVzZJbuozNJ8esPqiNAIJS3eMgHrYuHmW4/KakaoTalk_Photo_2024-04-04-21-44-45.png";
      }
    }

    console.log("Starting Replicate prediction with category:", category);

    const output = await replicate.run(
      "cuuupid/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985",
      {
        input: {
          garm_img: garmentImage,
          human_img: effectiveModelImage,
          garment_des: category === 'dresses' ? "knee length dress" : "clothing item",
          category: category,
        }
      }
    );

    console.log("Replicate output:", output);

    if (output) {
      // Replicate might return a ReadableStream/FileOutput
      let imageUrl: any = output;

      // Check if it's a stream or similar object that needs reading
      // Note: In Node.js environment, checking instanceof ReadableStream might be tricky if polyfills used, 
      // but usually we can check for .getReader or .read or construct a Blob.
      // Replicate SDK returns a special object that behaves like a URL string in some contexts BUT is actually a stream in others?
      // Actually output.toString() might give the URL if it exists, but the test showed binary data.

      if (typeof output === 'object' && output !== null) {
        // It's likely a stream. Let's read it into a buffer.
        const arrayBuffer = await new Response(output as any).arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        imageUrl = `data:image/png;base64,${base64}`; // Assuming PNG/JPEG, but standardizing on data uri works for img src
      }

      return NextResponse.json({
        success: true,
        resultImage: imageUrl
      });
    }

    return NextResponse.json(
      { error: 'Sonuç alınamadı' },
      { status: 500 }
    );

  } catch (error: any) {
    console.error('Replicate Error:', error);
    return NextResponse.json(
      { error: error.message || 'Replicate işlem hatası' },
      { status: 500 }
    );
  }
}
