import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { imageUrl } = await request.json();

        if (!imageUrl) {
            return NextResponse.json({ error: 'Resim URL\'i gerekli.' }, { status: 400 });
        }

        const apiKey = process.env.SERPAPI_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'SERPAPI_KEY eksik. Lütfen .env.local dosyasına ekleyin.' }, { status: 500 });
        }

        const params = new URLSearchParams({
            engine: "google_lens",
            url: imageUrl,
            api_key: apiKey,
            hl: "tr", // Turkish language
            country: "tr", // Turkey location context
        });

        const response = await fetch(`https://serpapi.com/search?${params.toString()}`);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        // Parse visual_matches or distinct functionality depending on SerpApi response structure
        // Usually 'visual_matches' contains similar products with prices
        const matches = data.visual_matches?.map((match: any) => ({
            title: match.title,
            price: match.price ? match.price.extracted_value : null,
            currency: match.price ? match.price.currency : null,
            source: match.source,
            thumbnail: match.thumbnail,
            link: match.link,
            price_formatted: match.price ? match.price.value : null
        }))
            .filter((m: any) => m.currency === 'TRY' || (m.price_formatted && m.price_formatted.includes('₺'))) || [];

        return NextResponse.json({ matches });

    } catch (error: any) {
        console.error("Price Comparison Error:", error);
        return NextResponse.json({ error: error.message || "Fiyat analizi yapılamadı." }, { status: 500 });
    }
}
