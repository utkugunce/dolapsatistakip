import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { image, title, brand, category } = await req.json();

        if (!process.env.GEMINI_API_KEY) {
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
        if (image) {
            // Convert base64 to GenerativePart logic would go here, 
            // but for simplicity/speed in this MVP, we might just use text if image processing is complex to pass around efficiently without storage URL.
            // However, let's try to handle the image if passed as base64 string without header.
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

        const description = result.response.text();

        return NextResponse.json({ description });
    } catch (error) {
        console.error("AI Generation Error:", error);
        return NextResponse.json(
            { error: "Açıklama oluşturulurken bir hata oluştu." },
            { status: 500 }
        );
    }
}
