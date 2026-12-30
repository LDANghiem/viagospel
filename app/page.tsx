"use client";

import React, { useState } from "react";

type LanguageMode = "BOTH" | "EN" | "VN";

interface QuickAskResult {
  reference: string;
  meaningEn: string;
  meaningVn: string;
  exampleEn: string;
  exampleVn: string;
  actionEn: string;
  actionVn: string;
}

const SAMPLE_TODAY = {
  date: "Wednesday, Dec 30, 2026",
  feastEn: "Sixth Day within the Octave of Christmas",
  feastVn: "Ngày thứ sáu trong Tuần Bát Nhật Giáng Sinh",
  citations: "1 John 2:12–17 • Luke 2:36–40",
  usccbUrl: "https://bible.usccb.org/bible/readings/123026.cfm",
  augustinoUrl: "https://augustino.net/",
  summaryEn:
    "In the Temple, an 84-year-old widow named Anna spends her days praying and waiting. The moment she sees baby Jesus, she doesn't keep the joy to herself—she immediately starts telling everyone around her that God has kept His promise.",
  summaryVn:
    "Trong Đền Thờ, bà goá An-na 84 tuổi dành trọn ngày tháng cầu nguyện và chờ đợi. Ngay khi nhìn thấy Chúa Hài Đồng, bà không giữ niềm vui cho riêng mình—mà lập tức chia sẻ cho mọi người xung quanh rằng Chúa đã giữ trọn lời hứa.",
  explainEn:
    "Today's Gospel is about joyful consistency. Anna lived through hard years of grief, yet she stayed hopeful—and when good news finally arrived, her first instinct was to pass it on to others.",
  explainVn:
    "Tin Mừng hôm nay nói về sự kiên trì đầy hy vọng. Cụ An-na đã đi qua nhiều năm mất mát nhưng vẫn giữ lòng trông cậy—và khi tin vui đến, phản xạ đầu tiên của cụ là chia sẻ ngay cho người khác.",
  wordTerm: "Prophetess (Nữ ngôn sứ)",
  wordExplainEn:
    "In the Bible, a prophet isn't mainly someone who predicts the future—it's someone who notices where God is already working and speaks about it honestly.",
  wordExplainVn:
    "Trong Kinh Thánh, ngôn sứ không hẳn là người đoán trước tương lai—mà là người nhận ra Chúa đang hoạt động ở đâu và chân thành nói lại điều đó.",
  dinnerPromptEn:
    "Who is someone in our family or neighborhood who quietly encourages others—and how can we thank them this week?",
  dinnerPromptVn:
    "Trong gia đình hay xung quanh mình, có ai đang âm thầm nâng đỡ người khác—và tuần này mình có thể cảm ơn họ cách nào?",
};

const DEMO_ASK_RESPONSE: QuickAskResult = {
  reference: "Romans 12:19",
  meaningEn:
    "St. Paul reminds us that holding onto anger or trying to 'get even' keeps us trapped. Leaving justice to God frees your heart so you aren't controlled by someone else's mistake.",
  meaningVn:
    "Thánh Phao-lô nhắc rằng cứ ôm hận hay tìm cách 'trả đũa' chỉ làm mình mệt mỏi. Trao công lý cho Chúa giúp lòng mình được tự do, không bị lỗi lầm của người khác điều khiển.",
  exampleEn:
    "At work, when a coworker takes credit for your effort, you don't need to gossip or retaliate in the group chat. Stay calm, document your work clearly, and let your integrity speak.",
  exampleVn:
    "Ở chỗ làm, nếu đồng nghiệp nhận công về phần mình, bạn không cần nói xấu hay đáp trả trên nhóm chat. Hãy bình tĩnh, ghi nhận rõ công việc của mình và để sự chân thành lên tiếng.",
  actionEn:
    "Pause for 10 seconds before replying to that frustrating text or email today. Answer with calm facts, not heat.",
  actionVn:
    "Dừng lại 10 giây trước khi trả lời tin nhắn hay email khiến bạn bực mình hôm nay. Trả lời bằng sự bình tĩnh, không nóng nảy.",
};

export default function HomePage() {
  const [lang, setLang] = useState<LanguageMode>("BOTH");
  const [query, setQuery] = useState("");
  const [askResult, setAskResult] = useState<QuickAskResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    // Simulated response for MVP wireframe; swap with /api/quick-ask route next
    setTimeout(() => {
      setAskResult(DEMO_ASK_RESPONSE);
      setIsLoading(false);
    }, 400);
  };

  const handleShareCopy = async () => {
    const shareText = `ViaGospel • ${SAMPLE_TODAY.date}\n(${SAMPLE_TODAY.citations})\n\n${SAMPLE_TODAY.explainEn}\n\n${SAMPLE_TODAY.explainVn}\n\nFamily Question / Câu hỏi bàn ăn:\n${SAMPLE_TODAY.dinnerPromptEn}\n\nRead more: https://viagospel.com`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert("Copy failed—please select and copy the text manually.");
    }
  };

  const showEn = lang === "EN" || lang === "BOTH";
  const showVn = lang === "VN" || lang === "BOTH";

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 bg-[#FAF8F5]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-amber-900">
              ViaGospel
            </h1>
            <p className="text-[11px] text-stone-500 leading-none">
              Walk the Gospel Daily • Sống Lời Chúa Hằng Ngày
            </p>
          </div>

          {/* Language Toggle Pill */}
          <div className="inline-flex rounded-full bg-stone-200/80 p-0.5 text-xs font-medium">
            {(["BOTH", "EN", "VN"] as LanguageMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setLang(mode)}
                className={`px-3 py-1 rounded-full transition ${
                  lang === mode
                    ? "bg-white text-amber-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {mode === "BOTH" ? "EN + VN" : mode}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* 2-Sentence Quick Ask Bar */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
          <form onSubmit={handleQuickAsk} className="space-y-2">
            <label
              htmlFor="quick-ask"
              className="block text-xs font-semibold uppercase tracking-wide text-amber-800"
            >
              Ask a Verse or Life Situation (Max 2 Sentences)
            </label>
            <div className="flex gap-2">
              <input
                id="quick-ask"
                type="text"
                maxLength={150}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='e.g., "Roma 12:19" or "Coworker took my credit"'
                className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700/30 focus:border-amber-700"
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="px-4 py-2.5 rounded-xl bg-amber-900 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-50 transition"
              >
                {isLoading ? "..." : "Ask"}
              </button>
            </div>
            <div className="flex justify-between text-[11px] text-stone-400">
              <span>Free tier: 3 quick asks per day</span>
              <span>{query.length}/150</span>
            </div>
          </form>

          {/* 3-Card Quick Ask Output */}
          {askResult && (
            <div className="mt-4 pt-4 border-t border-stone-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-900">
                  Practical Breakdown • {askResult.reference}
                </span>
                <button
                  onClick={() => setAskResult(null)}
                  className="text-xs text-stone-400 hover:text-stone-600"
                >
                  Clear
                </button>
              </div>

              <div className="grid gap-2.5">
                <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-100">
                  <p className="text-[11px] font-semibold uppercase text-amber-800 mb-1">
                    1. Everyday Meaning
                  </p>
                  {showEn && <p className="text-sm text-stone-800">{askResult.meaningEn}</p>}
                  {showVn && (
                    <p className={`text-sm text-stone-700 italic ${showEn ? "mt-1.5" : ""}`}>
                      {askResult.meaningVn}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-stone-50 p-3 border border-stone-200/80">
                  <p className="text-[11px] font-semibold uppercase text-stone-600 mb-1">
                    2. Real-Life Example
                  </p>
                  {showEn && <p className="text-sm text-stone-800">{askResult.exampleEn}</p>}
                  {showVn && (
                    <p className={`text-sm text-stone-700 italic ${showEn ? "mt-1.5" : ""}`}>
                      {askResult.exampleVn}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
                  <p className="text-[11px] font-semibold uppercase text-emerald-800 mb-1">
                    3. One Small Step Today
                  </p>
                  {showEn && <p className="text-sm text-stone-800">{askResult.actionEn}</p>}
                  {showVn && (
                    <p className={`text-sm text-stone-700 italic ${showEn ? "mt-1.5" : ""}`}>
                      {askResult.actionVn}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Today's Mass Reading Header */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Today&apos;s Mass • {SAMPLE_TODAY.date}
              </p>
              <h2 className="text-xl font-bold text-stone-900 mt-0.5">
                {showEn ? SAMPLE_TODAY.feastEn : SAMPLE_TODAY.feastVn}
              </h2>
              {lang === "BOTH" && (
                <p className="text-sm text-stone-600">{SAMPLE_TODAY.feastVn}</p>
              )}
              <p className="text-xs text-stone-500 mt-1">{SAMPLE_TODAY.citations}</p>
            </div>

            <div className="flex gap-2">
              <a
                href={SAMPLE_TODAY.usccbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 transition"
              >
                USCCB Text ↗
              </a>
              <a
                href={SAMPLE_TODAY.augustinoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 transition"
              >
                Augustinô ↗
              </a>
            </div>
          </div>

          {/* Card 1: In 30 Seconds */}
          <article className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-800">
              In 30 Seconds • Tóm Tắt 30 Giây
            </h3>
            {showEn && <p className="text-[15px] leading-relaxed text-stone-800">{SAMPLE_TODAY.summaryEn}</p>}
            {showVn && (
              <p
                className={`text-[15px] leading-relaxed text-stone-700 ${
                  showEn ? "pt-2.5 border-t border-stone-100" : ""
                }`}
              >
                {SAMPLE_TODAY.summaryVn}
              </p>
            )}
          </article>

          {/* Card 2: How to Explain It to a Friend */}
          <article className="bg-amber-900 text-amber-50 rounded-2xl p-5 shadow-sm space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-200">
              How to Explain It to a Friend • Cách Kể Lại Tự Nhiên
            </h3>
            {showEn && (
              <p className="text-[15px] leading-relaxed font-medium">
                &ldquo;{SAMPLE_TODAY.explainEn}&rdquo;
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15px] leading-relaxed text-amber-100/95 ${
                  showEn ? "pt-2.5 border-t border-amber-800" : ""
                }`}
              >
                &ldquo;{SAMPLE_TODAY.explainVn}&rdquo;
              </p>
            )}
          </article>

          {/* Card 3: One Word Unpacked */}
          <article className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                One Word Unpacked
              </h3>
              <span className="text-xs font-semibold text-amber-900 bg-amber-100/70 px-2.5 py-0.5 rounded-full">
                {SAMPLE_TODAY.wordTerm}
              </span>
            </div>
            {showEn && <p className="text-sm leading-relaxed text-stone-700">{SAMPLE_TODAY.wordExplainEn}</p>}
            {showVn && (
              <p className={`text-sm leading-relaxed text-stone-600 ${showEn ? "pt-2 border-t border-stone-100" : ""}`}>
                {SAMPLE_TODAY.wordExplainVn}
              </p>
            )}
          </article>

          {/* Card 4: Dinner Table Prompt */}
          <article className="bg-emerald-50/60 rounded-2xl border border-emerald-200/80 p-5 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Family Dinner Prompt • Câu Hỏi Bàn Ăn
            </h3>
            {showEn && <p className="text-sm leading-relaxed text-stone-800">{SAMPLE_TODAY.dinnerPromptEn}</p>}
            {showVn && (
              <p className={`text-sm leading-relaxed text-stone-700 italic ${showEn ? "pt-1.5" : ""}`}>
                {SAMPLE_TODAY.dinnerPromptVn}
              </p>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleShareCopy}
                className="text-xs font-semibold text-emerald-900 bg-white border border-emerald-300 px-3 py-1.5 rounded-lg hover:bg-emerald-100/60 transition"
              >
                {copied ? "Copied for Zalo / iMessage ✓" : "Copy & Share to Family"}
              </button>
            </div>
          </article>
        </section>
      </main>

      {/* Transparency & Pastoral Disclaimer Footer */}
      <footer className="max-w-2xl mx-auto px-4 py-8 text-center text-[11px] text-stone-500 space-y-1">
        <p className="font-medium text-stone-600">ViaGospel.com</p>
        <p>
          Study reflections and plain-language summaries are assisted by AI and intended for personal education only.
        </p>
        <p>
          Not an official publication of the USCCB or the Holy See. For sacramental, moral, or crisis guidance, please speak with your parish priest or a licensed professional.
        </p>
      </footer>
    </div>
  );
}