// File: app/api/quick-ask/route.ts
// What it does: Handles "Ask Scripture" queries and mood pills via OpenAI.
//               Generates concise cards PLUS ~150-word deep-dive reflections
//               (EN/VN) for the "Read deeper" popup modal.

import { NextResponse, connection } from "next/server";

const SAFETY_PATTERNS = [
  /\b(suicide|kill myself|end my life|self[- ]harm|hurt myself|want to die)\b/i,
  /\b(tự tử|muốn chết|kết thúc cuộc đời|tự làm hại)\b/i,
];

export async function POST(req: Request) {
  await connection();
  try {
    const body = await req.json();
    const rawQuery = typeof body?.query === "string" ? body.query.trim() : "";

    if (!rawQuery) {
      return NextResponse.json(
        { error: "Please enter a verse or question." },
        { status: 400 }
      );
    }

    const query = rawQuery.slice(0, 150);

    // Safety check for crisis language
    if (SAFETY_PATTERNS.some((re) => re.test(query))) {
      return NextResponse.json({
        safetyAlert: true,
        reference: "You Are Loved & Not Alone",
        meaningEn:
          "If you are feeling overwhelmed or thinking about hurting yourself, please reach out right now. You do not have to carry this alone.",
        meaningVn:
          "Nếu bạn đang cảm thấy quá sức hoặc nghĩ đến việc tự làm hại mình, xin hãy liên lạc ngay với người có thể giúp bạn. Bạn không phải gánh chịu điều này một mình.",
        exampleEn:
          "Call or text 988 (Suicide & Crisis Lifeline in the US & Canada, free & confidential 24/7). You can also reach out to a trusted family member, friend, or parish priest.",
        exampleVn:
          "Gọi hoặc nhắn tin 988 (đường dây hỗ trợ miễn phí & bảo mật 24/7 tại Mỹ & Canada). Bạn cũng có thể liên hệ ngay với người thân, bạn bè đáng tin cậy hoặc cha xứ.",
        actionEn: "If you are in immediate danger, please call 911 right now.",
        actionVn: "Nếu bạn đang trong tình huống nguy hiểm tức thì, xin gọi 911 ngay lập tức.",
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY." },
        { status: 500 }
      );
    }

    const systemPrompt = `You are a gifted Catholic biblical scholar and warm spiritual guide writing for ViaGospel.
Given a Bible verse or personal life situation/mood, select the single most fitting Catholic Scripture passage (e.g., Psalm 34:18, Matthew 11:28–30, Isaiah 41:10, Proverbs 3:5–6) and return valid JSON ONLY (no markdown fences) with this exact structure:
{
  "reference": "Book Chapter:Verse (e.g., 'Psalm 34:18')",
  "meaningEn": "2 crisp, comforting sentences explaining what this verse means.",
  "meaningVn": "2 câu súc tích, ấm áp giải thích ý nghĩa câu Kinh Thánh bằng tiếng Việt Công giáo tự nhiên.",
  "meaningDeepEn": "Around 150 words of rich Catholic biblical wisdom: unpack the historical setting, original Hebrew/Greek nuance, how the Church understands this verse, and why it brings deep hope to someone facing this exact situation.",
  "meaningDeepVn": "Khoảng 150 từ suy niệm sâu sắc bằng tiếng Việt Công giáo tự nhiên: bối cảnh lịch sử, sắc thái tiếng Do Thái/Hy Lạp gốc, cái nhìn của Hội Thánh và lý do câu này mang lại niềm hy vọng vững chắc.",
  "exampleEn": "2 sentences showing a relatable modern real-life example of this verse.",
  "exampleVn": "2 câu ví dụ đời thường gần gũi bằng tiếng Việt.",
  "exampleDeepEn": "Around 150 words painting a vivid, realistic everyday scenario (family, work, grief, or uncertainty) showing how living this verse transforms someone's peace and choices—warm, grounded, never preachy.",
  "exampleDeepVn": "Khoảng 150 từ miêu tả một tình huống đời thường sinh động, gần gũi (gia đình, công việc, nỗi đau hay sự bấp bênh) cho thấy việc sống câu Kinh Thánh này thay đổi sự bình an và lựa chọn của một người như thế nào.",
  "actionEn": "1-2 clear, gentle sentences suggesting one concrete small step today.",
  "actionVn": "1-2 câu rõ ràng, nhẹ nhàng gợi ý một bước thực hành nhỏ hôm nay bằng tiếng Việt.",
  "actionDeepEn": "Around 150 words of practical Catholic spiritual direction on how to put this verse into practice over the next 24 hours—quiet prayer habits, a mindset shift, or a simple act of humility/trust.",
  "actionDeepVn": "Khoảng 150 từ hướng dẫn thực hành thiêng liêng Công giáo cụ thể cho 24 giờ tới: thói quen cầu nguyện ngắn, cách thay đổi góc nhìn nội tâm, hoặc một cử chỉ khiêm nhường/tin thác đơn giản.",
  "prayerEn": "1-2 heartfelt sentences for a short closing prayer.",
  "prayerVn": "1-2 câu lời nguyện ngắn chân thành bằng tiếng Việt."
}`;

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.55,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: query },
        ],
      }),
    });

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: "Could not load reflection. Please try again." },
        { status: 502 }
      );
    }

    const aiData = await aiRes.json();
    const content = aiData?.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "Empty response from AI." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(content);
    return NextResponse.json({
      reference: parsed.reference || "Scripture Reflection",
      meaningEn: parsed.meaningEn || "",
      meaningVn: parsed.meaningVn || "",
      meaningDeepEn: parsed.meaningDeepEn || "",
      meaningDeepVn: parsed.meaningDeepVn || "",
      exampleEn: parsed.exampleEn || "",
      exampleVn: parsed.exampleVn || "",
      exampleDeepEn: parsed.exampleDeepEn || "",
      exampleDeepVn: parsed.exampleDeepVn || "",
      actionEn: parsed.actionEn || "",
      actionVn: parsed.actionVn || "",
      actionDeepEn: parsed.actionDeepEn || "",
      actionDeepVn: parsed.actionDeepVn || "",
      prayerEn: parsed.prayerEn || "",
      prayerVn: parsed.prayerVn || "",
    });
  } catch (err) {
    console.error("quick-ask route error:", err);
    return NextResponse.json(
      { error: "Failed to process your request." },
      { status: 500 }
    );
  }
}