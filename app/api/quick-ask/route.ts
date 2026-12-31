// File: app/api/quick-ask/route.ts
// What it does: Handles bilingual (EN/VN) Quick Ask Bible & life-situation requests
//               with Supabase caching (quick_ask_cache) so repeat queries load fast.

import { NextResponse } from "next/server";

const SAFETY_KEYWORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "hurt myself",
  "self harm",
  "tự tử",
  "muốn chết",
  "tự làm đau",
  "kết liễu",
];

function containsSafetyRisk(text: string): boolean {
  const lower = text.toLowerCase();
  return SAFETY_KEYWORDS.some((kw) => lower.includes(kw));
}

function normalizeQueryKey(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawQuery = typeof body?.query === "string" ? body.query.trim() : "";

    if (!rawQuery) {
      return NextResponse.json(
        { error: "Please enter a verse or life situation." },
        { status: 400 }
      );
    }

    const query = rawQuery.slice(0, 150);
    const queryKey = normalizeQueryKey(query);

    // Immediate compassionate safety bypass
    if (containsSafetyRisk(query)) {
      return NextResponse.json({
        safetyAlert: true,
        reference: "You Are Not Alone",
        meaningEn:
          "If you are feeling overwhelmed or thinking about hurting yourself, please know that your life matters deeply and help is available right now.",
        meaningVn:
          "Nếu bạn đang cảm thấy quá tải hoặc có ý nghĩ tự làm tổn thương bản thân, xin hãy nhớ rằng cuộc sống của bạn vô cùng quý giá và luôn có người sẵn sàng lắng nghe bạn ngay lúc này.",
        exampleEn:
          "In the U.S. and Canada, call or text 988 to reach the Suicide & Crisis Lifeline (free, confidential, 24/7). You can also reach out to a trusted family member, friend, or your parish priest.",
        exampleVn:
          "Tại Hoa Kỳ và Canada, hãy gọi hoặc nhắn tin 988 (miễn phí, bảo mật, 24/7). Tại Việt Nam, hãy gọi 111 hoặc chia sẻ ngay với người thân, bạn bè đáng tin cậy hoặc cha xứ.",
        actionEn:
          "If you are in immediate physical danger, please call 911 (or your local emergency number) right away.",
        actionVn:
          "Nếu bạn đang trong tình huống nguy hiểm khẩn cấp, xin hãy gọi ngay 911 (hoặc 115 / số khẩn cấp tại địa phương).",
      });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // 1. Check Supabase cache first (instant load!)
    if (supabaseUrl && supabaseKey) {
      try {
        const cacheRes = await fetch(
          `${supabaseUrl}/rest/v1/quick_ask_cache?query_key=eq.${encodeURIComponent(
            queryKey
          )}&select=result`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
            cache: "no-store",
          }
        );

        if (cacheRes.ok) {
          const rows = await cacheRes.json();
          if (Array.isArray(rows) && rows.length > 0 && rows[0]?.result) {
            return NextResponse.json({
              ...rows[0].result,
              cached: true,
            });
          }
        }
      } catch (cacheErr) {
        console.warn("Supabase cache read failed, continuing to OpenAI:", cacheErr);
      }
    }

    // 2. Not cached yet -> call OpenAI
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in environment variables." },
        { status: 500 }
      );
    }

    const systemPrompt = `You are a warm, faithful Catholic Bible companion for ViaGospel.
Given a Scripture verse or a life situation/mood, respond with valid JSON ONLY (no markdown fences) using this exact structure:
{
  "reference": "Book Chapter:Verse (in English, e.g. 'Psalm 34:18' or 'Luke 2:36-40')",
  "meaningEn": "Clear, comforting 2-3 sentence explanation in everyday English.",
  "meaningVn": "Natural, warm 2-3 sentence explanation in Vietnamese (use natural Catholic phrasing).",
  "exampleEn": "A grounded 2-sentence real-life example (family, work, or relationships) in English.",
  "exampleVn": "A grounded 2-sentence real-life example in Vietnamese.",
  "actionEn": "One simple, concrete step to practice today in English (1-2 sentences).",
  "actionVn": "One simple, concrete step to practice today in Vietnamese (1-2 sentences).",
  "prayerEn": "A warm, 2-sentence Catholic prayer spoken directly to God in English.",
  "prayerVn": "Lời nguyện Công giáo ngắn gọn, ấm áp (2 câu) bằng tiếng Việt."
}
Keep the tone gentle, hopeful, and easy to read on a phone.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.6,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: query },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("OpenAI API error:", response.status, errText);
      return NextResponse.json(
        { error: "Could not generate reflection right now. Please try again." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "Empty response from AI." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(content);
    const resultPayload = {
      reference: parsed.reference || "Scripture Reflection",
      meaningEn: parsed.meaningEn || "",
      meaningVn: parsed.meaningVn || "",
      exampleEn: parsed.exampleEn || "",
      exampleVn: parsed.exampleVn || "",
      actionEn: parsed.actionEn || "",
      actionVn: parsed.actionVn || "",
      prayerEn: parsed.prayerEn || "",
      prayerVn: parsed.prayerVn || "",
    };

    // 3. Save to Supabase cache for everyone else
    if (supabaseUrl && supabaseKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/quick_ask_cache`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({
            query_key: queryKey,
            result: resultPayload,
          }),
        });
      } catch (saveErr) {
        console.warn("Supabase cache write failed:", saveErr);
      }
    }

    return NextResponse.json(resultPayload);
  } catch (err) {
    console.error("quick-ask route error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}