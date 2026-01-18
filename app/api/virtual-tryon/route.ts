import { NextRequest, NextResponse } from 'next/server';
import { Client } from '@gradio/client';

export async function POST(request: NextRequest) {
  try {
    const { garmentImage, modelImage } = await request.json();

    if (!garmentImage) {
      return NextResponse.json(
        { error: 'Ürün fotoğrafı gerekli' },
        { status: 400 }
      );
    }

    // Connect to Kolors Virtual Try-On Space
    const client = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On");

    // Convert base64 to blob for garment
    const garmentBlob = await fetch(garmentImage).then(r => r.blob());

    // Use provided model image or default
    let modelBlob;
    if (modelImage) {
      modelBlob = await fetch(modelImage).then(r => r.blob());
    } else {
      // Use a default model image from public folder
      const defaultModelUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/default-model.jpg`;
      modelBlob = await fetch(defaultModelUrl).then(r => r.blob());
    }

    // Call the Virtual Try-On API
    const result = await client.predict("/tryon", {
      person_img: modelBlob,
      garment_img: garmentBlob,
      seed: 0,
      randomize_seed: true,
    });

    // Extract the result image
    const data = result.data as any[];
    if (data && data[0] && data[0].url) {
      return NextResponse.json({ 
        success: true, 
        resultImage: data[0].url 
      });
    }

    return NextResponse.json(
      { error: 'Sonuç alınamadı' },
      { status: 500 }
    );

  } catch (error: any) {
    console.error('Virtual Try-On Error:', error);
    return NextResponse.json(
      { error: error.message || 'Bir hata oluştu' },
      { status: 500 }
    );
  }
}
