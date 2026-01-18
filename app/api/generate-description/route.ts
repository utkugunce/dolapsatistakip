import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { image, title, brand, category } = await req.json();

        console.log("Generate description called with:", { title, brand, category, hasImage: !!image });
        console.log("API Key exists:", !!process.env.GEMINI_API_KEY);
        console.log("API Key length:", process.env.GEMINI_API_KEY?.length);

        if (!process.env.GEMINI_API_KEY) {
            console.error("GEMINI_API_KEY not found in environment");
            return NextResponse.json(
                { error: "Gemini API Key bulunamadı." },
                { status: 500 }
            );
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        let prompt = `Sen profesyonel bir ikinci el satış asistanısın. Aşağıdaki bilgilere ve (varsa) görsel içeriğine dayanarak, Dolap/Gardrops gibi uygulamalarda hızlı satış getirecek, SEO uyumlu, emojili ve dikkat çekici bir ürün açıklaması yaz.
    
    Ürün Bilgileri:
    Marka: ${brand}
    Kategori: ${category}
    Başlık: ${title}
    
    Açıklama samimi, dürüst ve satışı teşvik edici olsun. Ürünün harika özelliklerini vurgula. Eğer görsel sağlanmadıysa sadece metin bilgilerini kullan. Görsel varsa, görseldeki detayları (renk, desen, durum) da açıklamaya ekle.`;

        let result;
        console.log("Calling Gemini API...");

        if (image) {
            const imageParts = [
                {
                    inlineData: {
                        data: image,
                        mimeType: "image/jpeg",
                    },
                },
            ];
            result = await model.generateContent([prompt, ...imageParts]);
        } else {
            result = await model.generateContent(prompt);
        }

        console.log("Gemini API response received");
        const description = result.response.text();
        console.log("Generated description length:", description.length);

        return NextResponse.json({ description });
    } catch (error: any) {
        console.error("AI Generation Error:", error);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        return NextResponse.json(
            { error: `Açıklama oluşturulurken bir hata oluştu: ${error.message}` },
            { status: 500 }
        );
    }
}
