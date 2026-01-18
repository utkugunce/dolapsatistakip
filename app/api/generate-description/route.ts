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

        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-pro",
            tools: [{ googleSearch: {} } as any]
        });

        let prompt = "";
        const isAutoFill = image && !title;

        if (isAutoFill) {
            prompt = `Sen ikinci el kıyafet satan gerçek bir kullanıcısın. Bu görseldeki ürünü satışa koyacaksın.
            Web araması aracını kullanarak bu görseldeki ürünün tam marka ve modelini bulmaya çalış.
            
            Aşağıdaki JSON formatında verileri çıkar.
            
            ÖNEMLİ KURALLAR:
            1. Asla emoji kullanma.
            2. "Harika", "eşsiz", "muhteşem" gibi abartılı pazarlama dillerinden kaçın.
            3. Sanki arkadaşına anlatır gibi samimi ve net konuş.
            4. Sadece gerçekte gördüğün özellikleri yaz.
            
            Format:
            {
                "title": "Ürünü net tanımlayan kısa başlık (Marka + Renk + Model)",
                "description": "Kısa ve öz açıklama. Durumu (yeni/az kullanılmış), bedeni ve kumaş hissini belirt. (Örn: Dolapta bekliyordu, hiç giymedim. Kumaşı yumuşak terletmez.)",
                "brand": "Tahmini marka (logodan veya tarzdan çıkarım yap, yoksa 'Diğer')",
                "category": "Tahmini kategori",
                "color": "Baskın renkler",
                "material": "Tahmini materyal"
            }
            
            Sadece geçerli bir JSON objesi döndür. Markdown bloğu kullanma.`;
        } else {
            prompt = `Sen ikinci el kıyafet satan gerçek bir kullanıcısın. Aşağıdaki bilgilere ve (varsa) görsel içeriğine dayanarak, Dolap/Gardrops için samimi ve doğal bir ürün açıklaması yaz.
    
            Ürün Bilgileri:
            Marka: ${brand}
            Kategori: ${category}
            Başlık: ${title}
            
            KURALLAR:
            1. ASLA EMOJİ KULLANMA.
            2. Robot gibi değil, insan gibi konuş. "Sunuyorum", "tasarlanmıştır" gibi resmi diller kullanma.
            3. "Dolapta duruyordu", "Bedeni olmadı", "Bir kere giydim" gibi gerçekçi ifadeler kullan.
            4. Kısa ve öz olsun.`;
        }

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
        const textResponse = result.response.text();

        if (isAutoFill) {
            try {
                // Clean up markdown code blocks if present
                const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
                const jsonResponse = JSON.parse(cleanJson);
                return NextResponse.json(jsonResponse);
            } catch (e) {
                console.error("JSON Parse Error:", e);
                // Fallback to text if JSON fails
                return NextResponse.json({ description: textResponse });
            }
        }

        return NextResponse.json({ description: textResponse });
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
