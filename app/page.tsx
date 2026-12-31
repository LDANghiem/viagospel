// File: app/page.tsx
// What it does: Complete ViaGospel home page with ElevenLabs audio playback
//               via /api/tts, official Vietnamese Catholic link (ktcgkpv.org),
//               dynamic USCCB verse links, Mood Pills ("Buồn tình"), and Share buttons.

"use client";

import React, { useState, useRef, useEffect } from "react";

type LanguageMode = "BOTH" | "EN" | "VN";

interface QuickAskResult {
  reference: string;
  meaningEn: string;
  meaningVn: string;
  exampleEn: string;
  exampleVn: string;
  actionEn: string;
  actionVn: string;
  prayerEn?: string;
  prayerVn?: string;
  safetyAlert?: boolean;
}
// Daily rotating verses for the Hero Banner (cycles automatically every day)
const DAILY_HERO_VERSES = [
  {
    refEn: "Psalm 119:105",
    refVn: "Thánh Vịnh 119:105",
    en: "Your word is a lamp to my feet and a light to my path.",
    vn: "Lời Chúa là ngọn đèn soi cho con bước, là ánh sáng chỉ đường con đi.",
  },
  {
    refEn: "Matthew 11:28",
    refVn: "Mát-thêu 11:28",
    en: "Come to me, all you who labor and are burdened, and I will give you rest.",
    vn: "Tất cả những ai đang vất vả mang gánh nặng nề, hãy đến cùng Tôi, Tôi sẽ cho nghỉ ngơi bồi dưỡng.",
  },
  {
    refEn: "Isaiah 41:10",
    refVn: "I-sa-i-a 41:10",
    en: "Do not fear, for I am with you; do not be anxious, for I am your God.",
    vn: "Đừng sợ, vì Ta ở với con; chớ lo lắng, vì Ta là Thiên Chúa của con.",
  },
  {
    refEn: "John 14:27",
    refVn: "Gio-an 14:27",
    en: "Peace I leave with you; my peace I give to you.",
    vn: "Thầy để lại bình an cho anh em, Thầy ban cho anh em bình an của Thầy.",
  },
  {
    refEn: "Romans 8:28",
    refVn: "Rô-ma 8:28",
    en: "We know that all things work for good for those who love God.",
    vn: "Chúng ta biết rằng Thiên Chúa làm cho mọi sự đều sinh lợi ích cho những ai yêu mến Người.",
  },
  {
    refEn: "Psalm 23:1",
    refVn: "Thánh Vịnh 23:1",
    en: "The Lord is my shepherd; there is nothing I lack.",
    vn: "Chúa là mục tử chăn dắt tôi, tôi chẳng thiếu thốn gì.",
  },
  {
    refEn: "Philippians 4:13",
    refVn: "Phi-líp-phê 4:13",
    en: "I can do all things in him who strengthens me.",
    vn: "Tôi có thể làm được mọi sự nhờ Đấng ban sức mạnh cho tôi.",
  },
];

function getTodayHeroVerse() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_HERO_VERSES[dayOfYear % DAILY_HERO_VERSES.length];
}

const MOOD_PILLS = [
  { labelEn: "Lost", labelVn: "Lạc lối", query: "feeling lost" },
  { labelEn: "Anxious", labelVn: "Lo âu", query: "feeling anxious" },
  { labelEn: "Depressed", labelVn: "Buồn nản", query: "feeling depressed" },
  { labelEn: "Lovesick", labelVn: "Buồn tình", query: "lovesick" },
  { labelEn: "Desperate", labelVn: "Tuyệt vọng", query: "feeling desperate" },
  { labelEn: "Tired", labelVn: "Mệt mỏi", query: "feeling tired" },
];

const SAMPLE_TODAY = {
  date: "Wednesday, Dec 30, 2026",
  feastEn: "Sixth Day within the Octave of Christmas",
  feastVn: "Ngày thứ sáu trong Tuần Bát Nhật Giáng Sinh",
  citations: "1 John 2:12–17 • Luke 2:36–40",
  usccbUrl: "https://bible.usccb.org/bible/readings/123026.cfm",
  vietCatholicUrl: "https://kpv.vn",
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

function getUsccbVerseUrl(reference: string): string {
  const match = reference
    .trim()
    .match(/^([1-3]?\s*[A-Za-zÀ-ỹ]+)\s+(\d+)(?:[:.,]\s*(\d+))?/);
  if (!match) return "https://bible.usccb.org/bible";

  let book = match[1].toLowerCase().replace(/\s+/g, "");
  const chapter = match[2];
  const verse = match[3];

  const bookMap: Record<string, string> = {
    roma: "romans",
    rm: "romans",
    giang: "john",
    ga: "john",
    jn: "john",
    mt: "matthew",
    lk: "luke",
    mk: "mark",
    ps: "psalms",
    psalm: "psalms",
    proverb: "proverbs",
    cor: "1corinthians",
  };
  if (bookMap[book]) book = bookMap[book];

  return verse
    ? `https://bible.usccb.org/bible/${book}/${chapter}?${verse}`
    : `https://bible.usccb.org/bible/${book}/${chapter}`;
}

export default function HomePage() {
  const [lang, setLang] = useState<LanguageMode>("BOTH");
  const [query, setQuery] = useState("");
  const [customMode, setCustomMode] = useState(false);
  const [askResult, setAskResult] = useState<QuickAskResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedToday, setCopiedToday] = useState(false);
  const [copiedAsk, setCopiedAsk] = useState(false);
  const [savedItems, setSavedItems] = useState<QuickAskResult[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [todayMass, setTodayMass] = useState(SAMPLE_TODAY);

  // Audio playback state (ElevenLabs via /api/tts)
  const [hero, setHero] = useState(DAILY_HERO_VERSES[0]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeakingId(null);
    setAudioLoadingId(null);
  };

 useEffect(() => {
    const timer = setTimeout(() => {
      setHero(getTodayHeroVerse());

      try {
        const raw = localStorage.getItem("viagospel_saved");
        if (raw) setSavedItems(JSON.parse(raw));
      } catch {
        // ignore storage read errors
      }

      // Load today's dynamic Mass reflection based on the visitor's local date
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      fetch(`/api/daily-mass?date=${yyyy}-${mm}-${dd}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.feastEn) setTodayMass(data);
        })
        .catch(() => {
          // Keep SAMPLE_TODAY fallback if offline
        });
    }, 0);
    return () => {
      clearTimeout(timer);
      stopAudio();
    };
  }, []);

  // Fetches MP3 audio from /api/tts (ElevenLabs) and plays EN, VN, or EN then VN
  const toggleAudio = async (id: string, textEn: string, textVn: string) => {
    if (speakingId === id || audioLoadingId === id) {
      stopAudio();
      return;
    }

    stopAudio();
    setAudioLoadingId(id);

    const queue: { text: string; lang: "EN" | "VN" }[] = [];
    if (lang === "EN" || lang === "BOTH") {
      queue.push({ text: textEn, lang: "EN" });
    }
    if (lang === "VN" || lang === "BOTH") {
      queue.push({ text: textVn, lang: "VN" });
    }

    try {
      const playSegment = async (index: number) => {
        if (index >= queue.length) {
          stopAudio();
          return;
        }
        const item = queue[index];
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: item.text, lang: item.lang }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          alert(errData.error || "Could not load ElevenLabs audio.");
          stopAudio();
          return;
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;

        setAudioLoadingId(null);
        setSpeakingId(id);

        audio.onended = () => {
          URL.revokeObjectURL(url);
          playSegment(index + 1);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          stopAudio();
        };
        await audio.play();
      };

      await playSegment(0);
    } catch {
      alert("Audio playback failed. Please check your connection and ElevenLabs API key.");
      stopAudio();
    }
  };

  const runSearch = async (textToSearch: string) => {
    if (!textToSearch.trim()) return;
    stopAudio();
    setCustomMode(false);
    setQuery(textToSearch);
    setIsLoading(true);
    try {
      const res = await fetch("/api/quick-ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: textToSearch }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Something went wrong. Please try again.");
        return;
      }
      setAskResult(data);
    } catch {
      alert("Could not connect. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleWriteYourOwn = () => {
    stopAudio();
    setCustomMode(true);
    setQuery("");
    setAskResult(null);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };
  
  const isSaved = (ref: string) =>
    savedItems.some((item) => item.reference === ref);

  const toggleSaveAsk = (item: QuickAskResult) => {
    setSavedItems((prev) => {
      const exists = prev.some((s) => s.reference === item.reference);
      const updated = exists
        ? prev.filter((s) => s.reference !== item.reference)
        : [item, ...prev].slice(0, 20); // cap at 20 saved verses
      try {
        localStorage.setItem("viagospel_saved", JSON.stringify(updated));
      } catch {
        // ignore storage write errors
      }
      return updated;
    });
  };
  const handleCopyAsk = async () => {
    if (!askResult) return;
    const text = `ViaGospel • ${askResult.reference}\n\n${askResult.meaningEn}\n\n${askResult.meaningVn}\n\nOne Small Step:\n${askResult.actionEn}\n${askResult.actionVn}\n\nShort Prayer:\n${askResult.prayerEn || ""}\n${askResult.prayerVn || ""}\n\nhttps://viagospel.com`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAsk(true);
      setTimeout(() => setCopiedAsk(false), 2500);
    } catch {
      alert("Copy failed—please select and copy manually.");
    }
  };

  const handleShareToday = async () => {
    const shareText = `ViaGospel • ${todayMass.date}\n(${todayMass.citations})\n\n${`${todayMass.explainEn}\n\n${todayMass.explainVn}\n\nFamily Question / Câu hỏi bàn ăn:\n${todayMass.dinnerPromptEn}\n${todayMass.dinnerPromptVn}`}\n\nRead more: https://viagospel.com`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedToday(true);
      setTimeout(() => setCopiedToday(false), 2500);
    } catch {
      alert("Copy failed—please select and copy the text manually.");
    }
  };

  const showEn = lang === "EN" || lang === "BOTH";
  const showVn = lang === "VN" || lang === "BOTH";

  const todayAudioEn = `${todayMass.feastEn}. In 30 seconds: ${todayMass.summaryEn}. How to explain it: ${todayMass.explainEn}`;
  const todayAudioVn = `${todayMass.feastVn}. Tóm tắt 30 giây: ${todayMass.summaryVn}. Cách kể lại: ${todayMass.explainVn}`;

  const renderAudioLabel = (id: string, defaultLabel: string) => {
    if (audioLoadingId === id) return "Loading...";
    if (speakingId === id) return "■ Stop";
    return defaultLabel;
  };

  return (
  <div
  className="min-h-screen bg-cover bg-center bg-fixed text-stone-900"
  style={{
    backgroundImage:
      "linear-gradient(to bottom, rgba(250, 247, 242, 0.25), rgba(69, 26, 3, 0.45)), url('/hero-bg.jpg')",
  }}
>
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-2xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-800 to-amber-950 flex items-center justify-center shadow-sm">
              <span className="text-amber-100 font-serif font-bold text-sm">✝</span>
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-tight text-amber-950 leading-tight">
                ViaGospel
              </h1>
              <p className="text-[11px] text-stone-500 leading-none mt-0.5">
                Walk the Gospel Daily • Sống Lời Chúa
              </p>
            </div>
          </div>

          {/* Language Toggle Pill */}
          <div className="inline-flex rounded-full bg-stone-200/70 p-0.5 text-xs font-semibold">
            {(["BOTH", "EN", "VN"] as LanguageMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  stopAudio();
                  setLang(mode);
                }}
                className={`px-3 py-1 rounded-full transition-all ${
                  lang === mode
                    ? "bg-white text-amber-950 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {mode === "BOTH" ? "EN + VN" : mode}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-7 space-y-8">
       {/* Radiant "Light & God" Hero Banner (Auto-changes daily) */}
     <section
       className="relative overflow-hidden rounded-3xl p-8 sm:p-11 shadow-[0_12px_40px_rgba(146,64,14,0.16)] border border-amber-200/60 bg-cover bg-center"
       style={{
         backgroundImage:
           "linear-gradient(to bottom, rgba(69, 26, 3, 0.42), rgba(69, 26, 3, 0.62)), url('/hero-bg.jpg')",
       }}
     >
       <div className="relative z-10 text-center space-y-3 max-w-lg mx-auto">
         <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-200 drop-shadow-sm">
           {showEn && showVn
             ? `${hero.refEn} • ${hero.refVn}`
             : showVn
             ? hero.refVn
             : hero.refEn}
         </p>
         {showEn && (
           <h2 className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug drop-shadow">
             &ldquo;{hero.en}&rdquo;
           </h2>
         )}
         {showVn && (
           <p
             className={`font-serif text-base sm:text-lg text-amber-50 leading-relaxed drop-shadow-sm ${
               showEn ? "italic" : "font-bold text-xl"
             }`}
           >
             &ldquo;{hero.vn}&rdquo;
           </p>
         )}
       </div>
     </section>
        {/* 2-Sentence Quick Ask Card + Instant Mood Pills */}
        <section className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
          <form onSubmit={handleQuickAsk} className="space-y-3">
            <label
              htmlFor="quick-ask"
              className="block font-serif text-sm font-bold text-amber-950"
            >
              Ask a Verse or Life Situation
            </label>
            <p className="text-xs text-stone-500 -mt-2">
              Type any Scripture (e.g., &ldquo;John 3:16&rdquo;) or tap how you&apos;re feeling right now.
            </p>
            <div className="flex gap-2.5 pt-1">
              <input
                ref={inputRef}
                id="quick-ask"
                type="text"
                maxLength={150}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  customMode
                    ? "Share what's on your heart (max 2 sentences)..."
                    : 'e.g., "John 3:16" or "How do I forgive a coworker?"'
                }
                className={`flex-1 rounded-xl border px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-800/20 focus:border-amber-800 transition ${
                  customMode
                    ? "border-amber-700 bg-amber-50/30"
                    : "border-stone-300 bg-stone-50/50"
                }`}
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="px-5 py-3 rounded-xl bg-amber-900 text-amber-50 text-sm font-semibold shadow-sm hover:bg-amber-800 disabled:opacity-50 transition"
              >
                {isLoading ? "..." : "Ask"}
              </button>
            </div>
            <div className="flex justify-between text-[11px] text-stone-400 px-0.5">
              <span>Free tier: 3 quick asks per day</span>
              <span>{query.length}/150</span>
            </div>
          </form>

          {/* One-Tap Instant Mood Pills */}
          <div className="pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2">
              How are you feeling today? • Tâm trạng hôm nay
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_PILLS.map((pill) => (
                <button
                  key={pill.query}
                  type="button"
                  onClick={() => runSearch(pill.query)}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200/80 transition"
                >
                  {lang === "VN"
                    ? pill.labelVn
                    : lang === "EN"
                    ? pill.labelEn
                    : `${pill.labelEn} • ${pill.labelVn}`}
                </button>
              ))}

              <button
                type="button"
                onClick={handleWriteYourOwn}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-stone-50 text-amber-900 border border-dashed border-amber-500 transition"
              >
                {lang === "VN"
                  ? "✎ Tự viết cảm xúc"
                  : lang === "EN"
                  ? "✎ Write your own"
                  : "✎ Write your own • Tự viết cảm xúc"}
              </button>
            </div>
          </div>
          {/* Saved Verses Drawer (localStorage) */}
          {savedItems.length > 0 && (
            <div className="pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowSaved((s) => !s)}
                className="text-xs font-semibold text-amber-900 hover:text-amber-950 flex items-center gap-1.5 transition"
              >
                <span>★</span>
                <span>
                  {showSaved ? "Hide" : "View"}{" "}
                  {lang === "VN"
                    ? `Câu đã lưu (${savedItems.length})`
                    : lang === "EN"
                    ? `Saved Verses (${savedItems.length})`
                    : `Saved Verses • Câu đã lưu (${savedItems.length})`}
                </span>
              </button>

              {showSaved && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {savedItems.map((item) => (
                    <button
                      key={item.reference}
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setAskResult(item);
                        setShowSaved(false);
                      }}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-100/70 hover:bg-amber-200/80 text-amber-950 border border-amber-300/70 transition"
                    >
                      {item.reference}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* 3-Card Rich Breakdown */}
          {askResult && (
            <div className="mt-4 pt-5 border-t border-stone-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif text-sm font-bold text-amber-950">
                  {askResult.safetyAlert
                    ? "Support Resources"
                    : `Practical Breakdown • ${askResult.reference}`}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {!askResult.safetyAlert && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          toggleAudio(
                            "ask",
                            `${askResult.reference}. ${askResult.meaningEn} ${askResult.exampleEn} ${askResult.actionEn} ${askResult.prayerEn || ""}`,
                            `${askResult.reference}. ${askResult.meaningVn} ${askResult.exampleVn} ${askResult.actionVn} ${askResult.prayerVn || ""}`
                          )
                        }
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                          speakingId === "ask"
                            ? "border-amber-800 bg-amber-900 text-amber-50"
                            : "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950"
                        }`}
                      >
                        {renderAudioLabel("ask", "▶ Listen")}
                      </button>
                      <a
                        href={getUsccbVerseUrl(askResult.reference)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 shadow-sm transition"
                      >
                        Read on USCCB ↗ 
                      </a>
                      <a
                        href={todayMass.vietCatholicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 shadow-sm transition"
                      >
                        Đọc trên KPV ↗
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyAsk}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 transition"
                      >
                        {copiedAsk ? "Copied ✓" : "Share"}
                      </button>
                     <button
                        type="button"
                        onClick={() => toggleSaveAsk(askResult)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                          isSaved(askResult.reference)
                            ? "border-amber-500 bg-amber-100 text-amber-950"
                            : "border-stone-300 bg-white hover:bg-stone-50 text-stone-800"
                        }`}
                      >
                        {isSaved(askResult.reference) ? "★ Saved" : "☆ Save"}
                      </button> 
                    </>
                  )}
                  <button
                    onClick={() => {
                      stopAudio();
                      setAskResult(null);
                    }}
                    className="text-xs font-medium text-stone-400 hover:text-stone-700 transition px-1"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl bg-amber-50/60 p-4 border border-amber-200/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900 mb-2">
                    {askResult.safetyAlert ? "Please Read" : "1. Everyday Meaning"}
                  </p>
                  {showEn && (
                    <p className="text-[14.5px] leading-relaxed text-stone-800">
                      {askResult.meaningEn}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[14.5px] leading-relaxed text-stone-700 ${
                        showEn ? "mt-2.5 pt-2.5 border-t border-amber-200/50 italic" : ""
                      }`}
                    >
                      {askResult.meaningVn}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-stone-50/90 p-4 border border-stone-200/80">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">
                    {askResult.safetyAlert ? "Help Line" : "2. Real-Life Example"}
                  </p>
                  {showEn && (
                    <p className="text-[14.5px] leading-relaxed text-stone-800">
                      {askResult.exampleEn}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[14.5px] leading-relaxed text-stone-700 ${
                        showEn ? "mt-2.5 pt-2.5 border-t border-stone-200/70 italic" : ""
                      }`}
                    >
                      {askResult.exampleVn}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-emerald-50/60 p-4 border border-emerald-200/70">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 mb-2">
                    {askResult.safetyAlert ? "Emergency" : "3. One Small Step Today"}
                  </p>
                  {showEn && (
                    <p className="text-[14.5px] leading-relaxed text-stone-800">
                      {askResult.actionEn}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[14.5px] leading-relaxed text-stone-700 ${
                        showEn ? "mt-2.5 pt-2.5 border-t border-emerald-200/60 italic" : ""
                      }`}
                    >
                      {askResult.actionVn}
                    </p>
                  )}
                </div>
                {askResult.prayerEn && (
                  <div className="rounded-2xl bg-indigo-50/60 p-4 border border-indigo-200/70">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 mb-2">
                      4. Short Prayer • Lời Nguyện Ngắn
                    </p>
                    {showEn && (
                      <p className="font-serif text-[14.5px] leading-relaxed text-stone-800">
                        {askResult.prayerEn}
                      </p>
                    )}
                    {showVn && askResult.prayerVn && (
                      <p
                        className={`font-serif text-[14.5px] leading-relaxed text-stone-700 ${
                          showEn ? "mt-2.5 pt-2.5 border-t border-indigo-200/60 italic" : ""
                        }`}
                      >
                        {askResult.prayerVn}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Today's Mass Reading Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200 drop-shadow-sm mb-1">
                Today&apos;s Mass • {todayMass.date}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white drop-shadow-md leading-tight">
                {todayMass.feastEn}
              </h2>
              <p className="text-sm sm:text-base font-medium text-amber-100 drop-shadow-sm mt-1 italic">
                {todayMass.feastVn}
              </p>
              <p className="text-xs font-semibold text-stone-100 drop-shadow-sm mt-2">
                {todayMass.citations}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleAudio("today", todayAudioEn, todayAudioVn)}
                className={`text-xs font-semibold px-3.5 py-2 rounded-xl border shadow-sm transition ${
                  speakingId === "today"
                    ? "border-amber-800 bg-amber-900 text-amber-50"
                    : "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950"
                }`}
              >
                {renderAudioLabel("today", "▶ Listen")}
              </button>
              <a
                href={todayMass.usccbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 shadow-sm transition"
              >
                USCCB Text ↗
              </a>
              <a
                href={todayMass.vietCatholicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 shadow-sm transition"
              >
                Kinh Thánh (VN) ↗
              </a>
            </div>
          </div>

          <article className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
              In 30 Seconds • Tóm Tắt 30 Giây
            </h3>
            {showEn && (
              <p className="text-[15.5px] leading-relaxed text-stone-800">
                {todayMass.summaryEn}
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15.5px] leading-relaxed text-stone-700 ${
                  showEn ? "pt-3 border-t border-stone-100" : ""
                }`}
              >
                {todayMass.summaryVn}
              </p>
            )}
          </article>

          <article className="bg-gradient-to-br from-amber-900 to-amber-950 text-amber-50 rounded-3xl p-6 shadow-md space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90">
              How to Explain It to a Friend • Cách Kể Lại Tự Nhiên
            </h3>
            {showEn && (
              <p className="font-serif text-[16px] leading-relaxed">
                &ldquo;{todayMass.explainEn}&rdquo;
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15px] leading-relaxed text-amber-100/95 ${
                  showEn ? "pt-3 border-t border-amber-800/80" : ""
                }`}
              >
                &ldquo;{todayMass.explainVn}&rdquo;
              </p>
            )}
          </article>

          <article className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                One Word Unpacked
              </h3>
              <span className="text-xs font-semibold text-amber-950 bg-amber-100/80 px-3 py-1 rounded-full">
                {todayMass.wordTerm}
              </span>
            </div>
            {showEn && (
              <p className="text-[15px] leading-relaxed text-stone-800">
                {todayMass.wordExplainEn}
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15px] leading-relaxed text-stone-600 ${
                  showEn ? "pt-2.5 border-t border-stone-100" : ""
                }`}
              >
                {todayMass.wordExplainVn}
              </p>
            )}
          </article>

          <article className="bg-emerald-50/70 rounded-3xl border border-emerald-200/80 p-6 space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-emerald-900">
              Family Dinner Prompt • Câu Hỏi Bàn Ăn
            </h3>
            {showEn && (
              <p className="text-[15px] leading-relaxed text-stone-800">
                {todayMass.dinnerPromptEn}
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15px] leading-relaxed text-stone-700 italic ${
                  showEn ? "pt-1.5" : ""
                }`}
              >
                {todayMass.dinnerPromptVn}
              </p>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleShareToday}
                className="text-xs font-semibold text-emerald-950 bg-white border border-emerald-300 px-4 py-2 rounded-xl shadow-sm hover:bg-emerald-100/60 transition"
              >
                {copiedToday ? "Copied for Zalo / iMessage ✓" : "Copy & Share to Family"}
              </button>
            </div>
          </article>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-stone-950/70 backdrop-blur-md border-t border-white/15 py-8 px-4 text-center">
        <div className="max-w-2xl mx-auto space-y-2">
          <p className="font-serif text-sm font-semibold text-amber-200">
            ViaGospel.com
          </p>
          <p className="text-xs text-stone-100 leading-relaxed">
            Daily Catholic reflections &amp; bilingual (English / Vietnamese) Scripture companion.
          </p>
          <p className="text-[11px] text-stone-300 leading-relaxed">
            Not an official publication of the USCCB or the Holy See. For sacramental, moral, or crisis guidance, please speak with your parish priest or a licensed professional.
          </p>
        </div>
      </footer>
    </div>
  );
}