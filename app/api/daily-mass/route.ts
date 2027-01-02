// File: app/api/daily-mass/route.ts
// What it does: Serves today's bilingual (EN/VN) Mass reflection from Supabase.
//               Generates rich, scholar-level reflections + ~150-word deep-dive
//               popups once per day via OpenAI, then caches them in Supabase.

import { NextResponse, connection } from "next/server";

function getUsccbUrl(dateStr: string): string {
  const [yyyy, mm, dd] = dateStr.split("-");
  const yy = yyyy.slice(2);
  return `https://bible.usccb.org/bible/readings/${mm}${dd}${yy}.cfm`;
}

function formatDisplayDate(dateStr: string): string {
  const [yyyy, mm, dd] = dateStr.split("-").map(Number);
  const d = new Date(yyyy, mm - 1, dd);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function GET(req: Request) {
  await connection();
  try {
    const { searchParams } = new URL(req.url);
    const paramDate = searchParams.get("date");

    const dateStr =
      paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)
        ? paramDate
        : new Date().toISOString().slice(0, 10);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // 1. Check Supabase daily_mass table first (cache version v3: 150-word deep dives)
    if (supabaseUrl && supabaseKey) {
      try {
        const res = await fetch(
          `${supabaseUrl}/rest/v1/daily_mass?mass_date=eq.${dateStr}&select=data`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
            cache: "no-store",
          }
        );

        if (res.ok) {
          const rows = await res.json();
          if (
            Array.isArray(rows) &&
            rows.length > 0 &&
            rows[0]?.data?.cacheVersion === 3
          ) {
            return NextResponse.json(rows[0].data);
          }
        }
      } catch (err) {
        console.warn("Supabase daily_mass read error:", err);
      }
    }

    // 2. Not cached (or older version) -> generate once with OpenAI
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY." },
        { status: 500 }
      );
    }

    const displayDate = formatDisplayDate(dateStr);
    const usccbUrl = getUsccbUrl(dateStr);

    const systemPrompt = `You are a gifted Catholic biblical scholar and warm homilist writing for ViaGospel.
Avoid generic clichés like "Today we reflect on the importance of..." or "Jesus reminds us to be good."
Instead, make readers say "WOW—I never saw that before!" by weaving in:
- Vivid first-century Jewish/Roman historical context
- Surprising paradoxes or emotional details in the Gospel
- Authentic Greek or Hebrew root meanings
- Honest, grounded Catholic wisdom for modern life

For the Catholic liturgical date ${displayDate} (${dateStr}), return valid JSON ONLY (no markdown fences) with this exact structure:
{
  "feastEn": "Official liturgical day name in English",
  "feastVn": "Vietnamese Catholic liturgical day name",
  "citations": "First Reading • Gospel (e.g. 'Numbers 6:22–27 • Luke 2:16–21')",
  "summaryEn": "2-3 punchy, unforgettable sentences summarizing the heart of today's Gospel in everyday English.",
  "summaryVn": "2-3 punchy, warm sentences in natural Vietnamese Catholic phrasing.",
  "summaryDeepEn": "Around 150 words of rich Catholic biblical reflection: unpack the historical setting, a hidden detail most people miss, a connection to the Old Testament, and why it changes how we face today.",
  "summaryDeepVn": "Khoảng 150 từ suy niệm sâu sắc bằng tiếng Việt Công giáo tự nhiên: bối cảnh lịch sử, một chi tiết ẩn ít người để ý, mối liên hệ với Cựu Ước và ý nghĩa cho cuộc sống hôm nay.",
  "explainEn": "1-2 sharp, memorable sentences you could actually say to a skeptical or curious friend over coffee.",
  "explainVn": "1-2 câu sắc bén, gần gũi bằng tiếng Việt để chia sẻ tự nhiên với bạn bè.",
  "explainDeepEn": "Around 150 words giving practical Catholic insight on how to live and share this exact Gospel truth naturally without sounding preachy, including a concrete everyday scenario.",
  "explainDeepVn": "Khoảng 150 từ chia sẻ thực tế, sâu sắc bằng tiếng Việt về cách sống và kể lại Tin Mừng hôm nay một cách tự nhiên, không giáo điều, kèm một tình huống đời thường.",
  "wordTerm": "Key biblical word in English & Vietnamese (e.g. 'Logos / Word (Ngôi Lời)')",
  "wordExplainEn": "1-2 crisp sentences revealing the original Greek or Hebrew nuance of that word.",
  "wordExplainVn": "1-2 câu súc tích giải nghĩa sắc thái tiếng Hy Lạp/Do Thái gốc bằng tiếng Việt.",
  "wordDeepEn": "Around 150 words unpacking how the original audience heard this word, its Old Testament roots, how the Church understands it, and its comforting meaning for us today.",
  "wordDeepVn": "Khoảng 150 từ giải thích cách người thời xưa hiểu từ này, cội nguồn Cựu Ước, cái nhìn của Hội Thánh và ý nghĩa nâng đỡ cho chúng ta hôm nay.",
  "dinnerPromptEn": "1 thoughtful, open-ended family dinner question sparked by today's Gospel.",
  "dinnerPromptVn": "1 câu hỏi bàn ăn sâu sắc, gợi mở bằng tiếng Việt."
  "saintNameEn": "Name of today's Catholic Saint or Marian Feast (e.g., 'St. Basil the Great & St. Gregory Nazianzen')",
  "saintNameVn": "Tên vị Thánh hoặc Lễ kính hôm nay bằng tiếng Việt (ví dụ: 'Thánh Basiliô Cả & Thánh Grêgôriô thành Nazianzô')",
  "saintBioEn": "2 crisp, warm sentences about this saint's life and one practical way to imitate them today.",
  "saintBioVn": "2 câu súc tích, ấm áp về cuộc đời vị Thánh và một cách thực tế để noi gương ngài hôm nay.",
  "sundayPrepRef": "Upcoming Sunday's Gospel citation (e.g., 'Matthew 2:1–12')",
  "sundayPrepEn": "1-2 welcoming sentences previewing Sunday's upcoming Gospel for families and catechism teachers.",
  "sundayPrepVn": "1-2 câu giới thiệu ngắn gọn Tin Mừng Chúa Nhật sắp tới cho gia đình và giáo lý viên."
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
          {
            role: "user",
            content: `Generate a deeply insightful, memorable bilingual Mass reflection for ${dateStr}.`,
          },
        ],
      }),
    });

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: "Could not generate daily Mass reflection." },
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
    const payload = {
      cacheVersion: 3,
      date: displayDate,
      feastEn: parsed.feastEn || "Daily Mass Reading",
      feastVn: parsed.feastVn || "Bài đọc Thánh lễ hôm nay",
      citations: parsed.citations || "",
      usccbUrl,
      vietCatholicUrl: "https://kpv.vn",
      summaryEn: parsed.summaryEn || "",
      summaryVn: parsed.summaryVn || "",
      summaryDeepEn: parsed.summaryDeepEn || "",
      summaryDeepVn: parsed.summaryDeepVn || "",
      explainEn: parsed.explainEn || "",
      explainVn: parsed.explainVn || "",
      explainDeepEn: parsed.explainDeepEn || "",
      explainDeepVn: parsed.explainDeepVn || "",
      wordTerm: parsed.wordTerm || "",
      wordExplainEn: parsed.wordExplainEn || "",
      wordExplainVn: parsed.wordExplainVn || "",
      wordDeepEn: parsed.wordDeepEn || "",
      wordDeepVn: parsed.wordDeepVn || "",
      dinnerPromptEn: parsed.dinnerPromptEn || "",
      dinnerPromptVn: parsed.dinnerPromptVn || "",
    };

    if (supabaseUrl && supabaseKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/daily_mass`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({
            mass_date: dateStr,
            data: payload,
          }),
        });
      } catch (saveErr) {
        console.warn("Supabase daily_mass write error:", saveErr);
      }
    }

    return NextResponse.json(payload);
  } catch (err) {
    console.error("daily-mass route error:", err);
    return NextResponse.json(
      { error: "Failed to load daily Mass." },
      { status: 500 }
    );
  }
}