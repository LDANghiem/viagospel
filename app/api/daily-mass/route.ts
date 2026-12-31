// File: app/api/daily-mass/route.ts
// What it does: Serves today's bilingual (EN/VN) Mass reflection from Supabase.
//               If today's date is not cached yet, generates it once via OpenAI,
//               saves it to Supabase, and returns it for everyone visiting today.

import { NextResponse } from "next/server";

function getUsccbUrl(dateStr: string): string {
  // dateStr format: YYYY-MM-DD -> MMDDYY.cfm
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
  try {
    const { searchParams } = new URL(req.url);
    const paramDate = searchParams.get("date"); // YYYY-MM-DD from client local time

    // Fallback to UTC date if client doesn't send ?date=
    const dateStr =
      paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)
        ? paramDate
        : new Date().toISOString().slice(0, 10);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // 1. Check Supabase daily_mass table first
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
          if (Array.isArray(rows) && rows.length > 0 && rows[0]?.data) {
            return NextResponse.json(rows[0].data);
          }
        }
      } catch (err) {
        console.warn("Supabase daily_mass read error:", err);
      }
    }

    // 2. Not cached yet -> generate today's reflection once with OpenAI
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY." },
        { status: 500 }
      );
    }

    const displayDate = formatDisplayDate(dateStr);
    const usccbUrl = getUsccbUrl(dateStr);

    const systemPrompt = `You are a warm, faithful Catholic liturgy companion for ViaGospel.
For the Catholic liturgical date ${displayDate} (${dateStr}), return valid JSON ONLY (no markdown fences) with this exact structure:
{
  "feastEn": "Official liturgical day name in English (e.g. 'Seventh Day within the Octave of Christmas')",
  "feastVn": "Vietnamese Catholic liturgical day name (e.g. 'Ngày thứ bảy trong Tuần Bát Nhật Giáng Sinh')",
  "citations": "First Reading • Gospel (e.g. '1 John 2:18–21 • John 1:1–18')",
  "summaryEn": "2-3 warm sentences summarizing today's Gospel in everyday English.",
  "summaryVn": "2-3 warm sentences summarizing today's Gospel in natural Vietnamese Catholic phrasing.",
  "explainEn": "2 sentences explaining how to share this Gospel naturally with a friend.",
  "explainVn": "2 sentences in natural Vietnamese explaining how to share this Gospel naturally.",
  "wordTerm": "Key biblical term in English and Vietnamese (e.g. 'Word (Ngôi Lời)')",
  "wordExplainEn": "1-2 clear sentences unpacking that word in English.",
  "wordExplainVn": "1-2 clear sentences unpacking that word in Vietnamese.",
  "dinnerPromptEn": "1 thoughtful family dinner question inspired by today's reading in English.",
  "dinnerPromptVn": "1 thoughtful family dinner question in Vietnamese."
}
Keep the tone gentle, faithful, and easy to read on a phone.`;

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate today's Mass reflection for ${dateStr}.` },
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
      date: displayDate,
      feastEn: parsed.feastEn || "Daily Mass Reading",
      feastVn: parsed.feastVn || "Bài đọc Thánh lễ hôm nay",
      citations: parsed.citations || "",
      usccbUrl,
      vietCatholicUrl: "https://kpv.vn",
      summaryEn: parsed.summaryEn || "",
      summaryVn: parsed.summaryVn || "",
      explainEn: parsed.explainEn || "",
      explainVn: parsed.explainVn || "",
      wordTerm: parsed.wordTerm || "",
      wordExplainEn: parsed.wordExplainEn || "",
      wordExplainVn: parsed.wordExplainVn || "",
      dinnerPromptEn: parsed.dinnerPromptEn || "",
      dinnerPromptVn: parsed.dinnerPromptVn || "",
    };

    // 3. Save to Supabase so everyone else today loads it instantly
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