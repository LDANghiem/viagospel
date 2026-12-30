// File: app/api/tts/route.ts
// What it does: Sends English or Vietnamese text to ElevenLabs (eleven_multilingual_v2)
//               and streams back natural MP3 audio for the ViaGospel Listen button.

import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing ELEVENLABS_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const { text, lang } = await req.json();
    const cleanText = String(text ?? "").trim();
    if (!cleanText) {
      return NextResponse.json({ error: "No text provided." }, { status: 400 });
    }

    // You can swap this Voice ID with any Vietnamese/Multilingual voice you like in your ElevenLabs Voice Library
    // Default below: Rachel (clear multilingual voice); check your ElevenLabs Voices tab to customize
    const voiceId =
      lang === "VN"
        ? process.env.ELEVENLABS_VOICE_VN || "21m00Tcm4TlvDq8ikWAM"
        : process.env.ELEVENLABS_VOICE_EN || "21m00Tcm4TlvDq8ikWAM";

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: cleanText.slice(0, 1200), // cap length to protect your ElevenLabs character credits
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.75,
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "ElevenLabs audio generation failed." },
        { status: 502 }
      );
    }

    const audioBuffer = await response.arrayBuffer();
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not generate audio right now." },
      { status: 500 }
    );
  }
}