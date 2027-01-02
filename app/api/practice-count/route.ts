// File: app/api/practice-count/route.ts
// What it does: Reads and increments the anonymous "I practiced this today" counter
//               for a given Scripture reference in Supabase.

import { NextResponse, connection } from "next/server";

export async function GET(req: Request) {
  await connection();
  const { searchParams } = new URL(req.url);
  const reference = (searchParams.get("ref") || "").trim();
  if (!reference) return NextResponse.json({ count: 0 });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) return NextResponse.json({ count: 0 });

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/practice_counts?reference=eq.${encodeURIComponent(
        reference
      )}&select=count`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return NextResponse.json({ count: 0 });
    const rows = await res.json();
    const count =
      Array.isArray(rows) && rows.length > 0 ? Number(rows[0].count || 0) : 0;
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}

export async function POST(req: Request) {
  await connection();
  try {
    const body = await req.json();
    const reference =
      typeof body?.reference === "string" ? body.reference.trim() : "";
    if (!reference) {
      return NextResponse.json({ error: "Missing reference" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ count: 1 });
    }

    // Read current count
    let current = 0;
    const getRes = await fetch(
      `${supabaseUrl}/rest/v1/practice_counts?reference=eq.${encodeURIComponent(
        reference
      )}&select=count`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
      }
    );
    if (getRes.ok) {
      const rows = await getRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        current = Number(rows[0].count || 0);
      }
    }

    const nextCount = current + 1;

    await fetch(`${supabaseUrl}/rest/v1/practice_counts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        reference,
        count: nextCount,
        updated_at: new Date().toISOString(),
      }),
    });

    return NextResponse.json({ count: nextCount });
  } catch {
    return NextResponse.json({ count: 1 });
  }
}