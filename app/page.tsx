"use client";

import React, { useEffect, useRef, useState } from "react";

type LanguageMode = "BOTH" | "EN" | "VN";

type QuickAskResult = {
  safetyAlert?: boolean;
  reference: string;
  meaningEn: string;
  meaningVn: string;
  exampleEn: string;
  exampleVn: string;
  actionEn: string;
  actionVn: string;
  prayerEn?: string;
  prayerVn?: string;
};

type DailyMassData = {
  date: string;
  feastEn: string;
  feastVn: string;
  citations: string;
  usccbUrl: string;
  vietCatholicUrl: string;
  summaryEn: string;
  summaryVn: string;
  explainEn: string;
  explainVn: string;
  wordTerm: string;
  wordExplainEn: string;
  wordExplainVn: string;
  dinnerPromptEn: string;
  dinnerPromptVn: string;
};

const MOOD_PILLS = [
  { label: "Lost • Lạc lối", query: "I feel lost and unsure of my path." },
  { label: "Anxious • Lo âu", query: "I feel anxious and overwhelmed today." },
  { label: "Depressed • Buồn nản", query: "I feel discouraged and sad today." },
  { label: "Lovesick • Buồn tình", query: "My heart hurts from a relationship." },
  { label: "Desperate • Tuyệt vọng", query: "I feel hopeless and need strength." },
  { label: "Tired • Mệt mỏi", query: "I am exhausted and need God's rest." },
];

const DAILY_HERO_VERSES = [
  {
    reference: "Psalm 34:18",
    en: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
    vn: "Chúa gần gũi những tấm lòng tan vỡ, và cứu độ những tâm hồn suy sụp.",
  },
  {
    reference: "Matthew 11:28",
    en: "Come to me, all you who labor and are burdened, and I will give you rest.",
    vn: "Tất cả những ai đang vất vả mang gánh nặng nề, hãy đến cùng tôi, tôi sẽ cho nghỉ ngơi bồi dưỡng.",
  },
  {
    reference: "Philippians 4:6–7",
    en: "Have no anxiety at all, but in everything, by prayer and petition, make your requests known to God.",
    vn: "Anh em đừng lo lắng gì cả. Nhưng trong mọi hoàn cảnh, anh em cứ đem lời cầu khẩn mà trình bày cho Thiên Chúa.",
  },
  {
    reference: "Isaiah 41:10",
    en: "Fear not, I am with you; be not dismayed; I am your God.",
    vn: "Đừng sợ, vì Ta ở với ngươi; chớ ngơ ngác, vì Ta là Thiên Chúa của ngươi.",
  },
];

function getTodayHeroVerse() {
  const dayIndex = new Date().getDate() % DAILY_HERO_VERSES.length;
  return DAILY_HERO_VERSES[dayIndex];
}

const SAMPLE_TODAY: DailyMassData = {
  date: "Wednesday, Dec 30, 2026",
  feastEn: "Sixth Day within the Octave of Christmas",
  feastVn: "Ngày thứ sáu trong Tuần Bát Nhật Giáng Sinh",
  citations: "1 John 2:12–17 • Luke 2:36–40",
  usccbUrl: "https://bible.usccb.org/bible/readings/123026.cfm",
  vietCatholicUrl: "https://kpv.vn",
  summaryEn:
    "In the Temple, an 84-year-old widow named Anna spends her days praying and waiting. The moment she sees baby Jesus, she doesn't keep the joy to herself—she immediately starts telling everyone around her that God has kept His promise.",
  summaryVn:
    "Trong Đền Thờ, bà goá Anna 84 tuổi dành trọn ngày tháng cầu nguyện và chờ đợi. Ngay khi nhìn thấy Hài Nhi Giêsu, bà không giữ niềm vui cho riêng mình—mà lập tức loan báo cho mọi người biết Chúa đã giữ lời hứa.",
  explainEn:
    "Even after decades of quiet waiting, Anna's first instinct when joy arrived was to share it immediately with the people around her.",
  explainVn:
    "Dù trải qua nhiều thập kỷ âm thầm chờ đợi, phản xạ đầu tiên của bà Anna khi niềm vui đến là chia sẻ ngay cho người khác.",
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
  const [todayMass, setTodayMass] = useState<DailyMassData>(SAMPLE_TODAY);

  // Step 5: Install prompt & daily reminder state
  const [installPrompt, setInstallPrompt] = useState<
    (Event & { prompt?: () => Promise<void> }) | null
  >(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("07:00");

  // Audio playback state (ElevenLabs via /api/tts)
  const [hero, setHero] = useState(DAILY_HERO_VERSES[0]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queryInputRef = useRef<HTMLInputElement | null>(null);

  const showEn = lang === "BOTH" || lang === "EN";
  const showVn = lang === "BOTH" || lang === "VN";

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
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

      try {
        const savedRem = localStorage.getItem("viagospel_reminder");
        if (savedRem) {
          const parsed = JSON.parse(savedRem);
          setReminderEnabled(Boolean(parsed.enabled));
          if (parsed.time) setReminderTime(parsed.time);
        }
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

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as Event & { prompt?: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      clearTimeout(timer);
      stopAudio();
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const toggleAudio = async (id: string, textEn: string, textVn: string) => {
    if (speakingId === id || audioLoadingId === id) {
      stopAudio();
      return;
    }
    stopAudio();

    const text =
      lang === "EN"
        ? textEn
        : lang === "VN"
        ? textVn
        : `${textEn} ... ${textVn}`;

    setAudioLoadingId(id);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang }),
      });
      if (!res.ok) throw new Error("TTS failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      setAudioLoadingId(null);
      setSpeakingId(id);
      audio.onended = () => {
        URL.revokeObjectURL(url);
        setSpeakingId(null);
      };
      await audio.play();
    } catch {
      stopAudio();
    }
  };

  const runSearch = async (textToSearch: string) => {
    const trimmed = textToSearch.trim();
    if (!trimmed) return;
    stopAudio();
    setIsLoading(true);
    setAskResult(null);
    try {
      const res = await fetch("/api/quick-ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Could not load reflection. Please try again.");
      } else {
        setAskResult(data);
      }
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleWriteYourOwn = () => {
    setCustomMode(true);
    setQuery("");
    setTimeout(() => {
      queryInputRef.current?.focus();
    }, 50);
  };

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const isSaved = (reference: string) =>
    savedItems.some((item) => item.reference === reference);

  const toggleSaveAsk = (item: QuickAskResult) => {
    let next: QuickAskResult[];
    if (isSaved(item.reference)) {
      next = savedItems.filter((s) => s.reference !== item.reference);
    } else {
      next = [item, ...savedItems];
    }
    setSavedItems(next);
    try {
      localStorage.setItem("viagospel_saved", JSON.stringify(next));
    } catch {
      // ignore storage write errors
    }
  };

  const handleCopyAsk = async () => {
    if (!askResult) return;
    const text = `ViaGospel • ${askResult.reference}\n\n${askResult.meaningEn}\n\n${askResult.meaningVn}\n\n${askResult.actionEn}\n${askResult.actionVn}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAsk(true);
      setTimeout(() => setCopiedAsk(false), 2500);
    } catch {
      alert("Copy failed—please select and copy manually.");
    }
  };

  const handleShareToday = async () => {
    const shareText = `ViaGospel • ${todayMass.date}\n${todayMass.citations}\n\n${todayMass.explainEn}\n\n${todayMass.explainVn}\n\nFamily Question / Câu hỏi bàn ăn:\n${todayMass.dinnerPromptEn}\n${todayMass.dinnerPromptVn}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedToday(true);
      setTimeout(() => setCopiedToday(false), 2500);
    } catch {
      alert("Copy failed—please select and copy manually.");
    }
  };

  const handleInstallClick = async () => {
    if (installPrompt && typeof installPrompt.prompt === "function") {
      await installPrompt.prompt();
      setInstallPrompt(null);
    } else {
      setShowIosTip((prev) => !prev);
    }
  };

  const handleToggleReminder = async () => {
    if (reminderEnabled) {
      setReminderEnabled(false);
      localStorage.setItem(
        "viagospel_reminder",
        JSON.stringify({ enabled: false, time: reminderTime })
      );
      return;
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setReminderEnabled(true);
        localStorage.setItem(
          "viagospel_reminder",
          JSON.stringify({ enabled: true, time: reminderTime })
        );
        new Notification("ViaGospel Daily Reminder", {
          body: `You're set! We'll remind you to read today's Gospel around ${reminderTime}.`,
        });
      } else {
        alert(
          "Please allow notifications in your browser settings to enable daily reminders."
        );
      }
    } else {
      alert("Notifications aren't supported on this browser.");
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed text-stone-900"
      style={{ backgroundImage: "url('/hero-bg.jpg')" }}
    >
      <div className="min-h-screen bg-stone-950/35 backdrop-blur-[1px]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-stone-200/70">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-900 text-amber-100 flex items-center justify-center font-serif text-lg font-bold shadow-sm">
                ✝
              </div>
              <div>
                <h1 className="font-serif text-lg font-bold leading-none text-stone-900">
                  ViaGospel
                </h1>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Walk the Gospel Daily • Sống Lời Chúa
                </p>
              </div>
            </div>

            <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200">
              {(["BOTH", "EN", "VN"] as LanguageMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLang(mode)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition ${
                    lang === mode
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {mode === "BOTH" ? "EN + VN" : mode}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 pt-6 pb-8 space-y-6">
          {/* Daily Hero Verse */}
          <section className="text-center px-2 pt-2 pb-1">
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-white drop-shadow-md leading-snug">
              &ldquo;{showEn ? hero.en : hero.vn}&rdquo;
            </p>
            {lang === "BOTH" && (
              <p className="text-sm sm:text-base text-amber-100 drop-shadow-sm mt-2 italic">
                {hero.vn}
              </p>
            )}
            <p className="text-xs font-bold uppercase tracking-widest text-amber-200 drop-shadow-sm mt-3">
              {hero.reference}
            </p>
          </section>

          {/* Quick Ask Card */}
          <section className="rounded-3xl bg-white/92 backdrop-blur-md shadow-xl border border-white/60 p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                Find a Verse or Situation
              </p>
              <p className="text-xs text-stone-500 mt-0.5">
                Type any Scripture (e.g., &ldquo;John 3:16&rdquo;) or tap how you&apos;re feeling right now.
              </p>
            </div>

            <form onSubmit={handleQuickAsk} className="flex gap-2">
              <input
                ref={queryInputRef}
                type="text"
                maxLength={150}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  customMode
                    ? "How are you feeling today?"
                    : 'e.g., "John 3:16" or "How do I forgive a coworker?"'
                }
                className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600/40"
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="rounded-xl bg-amber-900 hover:bg-amber-800 disabled:bg-stone-300 text-white font-semibold text-sm px-5 py-2.5 transition"
              >
                {isLoading ? "..." : "Ask"}
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-stone-400">
              <span>Free tier: 3 quick asks per day</span>
              <span>{query.length}/150</span>
            </div>

            {/* Mood Pills */}
            <div className="space-y-2 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                How are you feeling today? • Tâm trạng hôm nay
              </p>
              <div className="flex flex-wrap gap-2">
                {MOOD_PILLS.map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => {
                      setCustomMode(false);
                      setQuery(pill.query);
                      runSearch(pill.query);
                    }}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200/80 transition"
                  >
                    {pill.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleWriteYourOwn}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 transition"
                >
                  ✎ Write your own • Tự viết cảm xúc
                </button>
              </div>
            </div>

            {/* Saved Verses Drawer Toggle */}
            {savedItems.length > 0 && (
              <div className="pt-2 border-t border-stone-200/70">
                <button
                  type="button"
                  onClick={() => setShowSaved((prev) => !prev)}
                  className="text-xs font-semibold text-amber-900 hover:text-amber-700 transition"
                >
                  ★ Saved Verses • Câu đã lưu ({savedItems.length}){" "}
                  {showSaved ? "▲" : "▼"}
                </button>
                {showSaved && (
                  <div className="mt-3 space-y-2">
                    {savedItems.map((item) => (
                      <div
                        key={item.reference}
                        className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/80 border border-amber-200/70 px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => setAskResult(item)}
                          className="text-left text-xs font-semibold text-stone-800 hover:text-amber-900 truncate"
                        >
                          {item.reference}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveAsk(item)}
                          className="text-[11px] text-stone-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quick Ask Result Cards */}
            {askResult && (
              <div className="pt-4 border-t border-stone-200 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-serif text-xl font-bold text-stone-900">
                    {askResult.reference}
                  </h3>
                  <div className="flex items-center gap-2">
                    {!askResult.safetyAlert && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            toggleAudio(
                              "ask",
                              `${askResult.reference}. ${askResult.meaningEn} ${askResult.actionEn}`,
                              `${askResult.meaningVn} ${askResult.actionVn}`
                            )
                          }
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 transition"
                        >
                          {audioLoadingId === "ask"
                            ? "..."
                            : speakingId === "ask"
                            ? "⏹ Stop"
                            : "▶ Listen"}
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyAsk}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition"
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
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setAskResult(null);
                      }}
                      className="text-xs font-medium text-stone-400 hover:text-stone-700 transition"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* 4-Card Breakdown */}
                <div className="space-y-3">
                  {/* Card 1 */}
                  <div className="rounded-2xl bg-amber-50/70 p-4 border border-amber-200/70">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900 mb-2">
                      {askResult.safetyAlert
                        ? "You Are Not Alone"
                        : "1. What It Means • Ý Nghĩa"}
                    </p>
                    {showEn && (
                      <p className="text-[14.5px] leading-relaxed text-stone-800">
                        {askResult.meaningEn}
                      </p>
                    )}
                    {showVn && (
                      <p
                        className={`text-[14.5px] leading-relaxed text-stone-700 ${
                          showEn
                            ? "mt-2.5 pt-2.5 border-t border-amber-200/60 italic"
                            : ""
                        }`}
                      >
                        {askResult.meaningVn}
                      </p>
                    )}
                  </div>

                  {/* Card 2 */}
                  <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200/80">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-2">
                      {askResult.safetyAlert
                        ? "Support & Helplines"
                        : "2. Real-Life Example • Ví Dụ Đời Thường"}
                    </p>
                    {showEn && (
                      <p className="text-[14.5px] leading-relaxed text-stone-800">
                        {askResult.exampleEn}
                      </p>
                    )}
                    {showVn && (
                      <p
                        className={`text-[14.5px] leading-relaxed text-stone-700 ${
                          showEn
                            ? "mt-2.5 pt-2.5 border-t border-stone-200/80 italic"
                            : ""
                        }`}
                      >
                        {askResult.exampleVn}
                      </p>
                    )}
                  </div>

                  {/* Card 3 */}
                  <div className="rounded-2xl bg-emerald-50/60 p-4 border border-emerald-200/70">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 mb-2">
                      {askResult.safetyAlert
                        ? "Emergency"
                        : "3. One Small Step Today"}
                    </p>
                    {showEn && (
                      <p className="text-[14.5px] leading-relaxed text-stone-800">
                        {askResult.actionEn}
                      </p>
                    )}
                    {showVn && (
                      <p
                        className={`text-[14.5px] leading-relaxed text-stone-700 ${
                          showEn
                            ? "mt-2.5 pt-2.5 border-t border-emerald-200/60 italic"
                            : ""
                        }`}
                      >
                        {askResult.actionVn}
                      </p>
                    )}
                  </div>

                  {/* Card 4: Short Prayer */}
                  {!askResult.safetyAlert &&
                    (askResult.prayerEn || askResult.prayerVn) && (
                      <div className="rounded-2xl bg-indigo-50/60 p-4 border border-indigo-200/70">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 mb-2">
                          4. Short Prayer • Lời Nguyện Ngắn
                        </p>
                        {showEn && askResult.prayerEn && (
                          <p className="text-[14.5px] leading-relaxed text-stone-800">
                            {askResult.prayerEn}
                          </p>
                        )}
                        {showVn && askResult.prayerVn && (
                          <p
                            className={`text-[14.5px] leading-relaxed text-stone-700 ${
                              showEn
                                ? "mt-2.5 pt-2.5 border-t border-indigo-200/60 italic"
                                : ""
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

          {/* Today's Mass Header (Brightened for readability) */}
          <section className="pt-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    toggleAudio(
                      "today",
                      `${todayMass.feastEn}. ${todayMass.summaryEn}`,
                      `${todayMass.feastVn}. ${todayMass.summaryVn}`
                    )
                  }
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-stone-900 shadow-sm transition"
                >
                  {audioLoadingId === "today"
                    ? "..."
                    : speakingId === "today"
                    ? "⏹ Stop"
                    : "▶ Listen"}
                </button>
                <a
                  href={todayMass.usccbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-stone-900 shadow-sm transition"
                >
                  USCCB Text ↗
                </a>
                <a
                  href={todayMass.vietCatholicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-stone-900 shadow-sm transition"
                >
                  Kinh Thánh (VN) ↗
                </a>
              </div>
            </div>

            {/* In 30 Seconds */}
            <div className="rounded-3xl bg-white/92 backdrop-blur-md p-6 shadow-lg border border-white/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900 mb-3">
                In 30 Seconds • Tóm tắt 30 giây
              </p>
              {showEn && (
                <p className="text-[15.5px] leading-relaxed text-stone-800">
                  {todayMass.summaryEn}
                </p>
              )}
              {showVn && (
                <p
                  className={`text-[15.5px] leading-relaxed text-stone-700 ${
                    showEn ? "mt-4 pt-4 border-t border-stone-200/80 italic" : ""
                  }`}
                >
                  {todayMass.summaryVn}
                </p>
              )}
            </div>

            {/* How to Explain to a Friend */}
            <div className="rounded-3xl bg-gradient-to-br from-amber-950/92 to-stone-900/92 text-amber-50 p-6 shadow-lg border border-amber-700/30">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-3">
                How to Explain It to a Friend • Cách kể lại tự nhiên
              </p>
              {showEn && (
                <p className="font-serif text-lg leading-relaxed text-white">
                  &ldquo;{todayMass.explainEn}&rdquo;
                </p>
              )}
              {showVn && (
                <p
                  className={`text-[15px] leading-relaxed text-amber-100/90 ${
                    showEn ? "mt-3 pt-3 border-t border-white/15 italic" : ""
                  }`}
                >
                  &ldquo;{todayMass.explainVn}&rdquo;
                </p>
              )}
            </div>

            {/* One Word Unpacked */}
            <div className="rounded-3xl bg-white/92 backdrop-blur-md p-6 shadow-lg border border-white/60">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  One Word Unpacked
                </p>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-950">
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
                  className={`text-[15px] leading-relaxed text-stone-700 ${
                    showEn ? "mt-3 pt-3 border-t border-stone-200/80 italic" : ""
                  }`}
                >
                  {todayMass.wordExplainVn}
                </p>
              )}
            </div>

            {/* Family Dinner Prompt */}
            <div className="rounded-3xl bg-stone-100/92 backdrop-blur-md p-6 shadow-lg border border-white/60 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                Family Dinner Prompt • Câu hỏi bàn ăn
              </p>
              {showEn && (
                <p className="text-[15.5px] leading-relaxed text-stone-900 font-medium">
                  {todayMass.dinnerPromptEn}
                </p>
              )}
              {showVn && (
                <p
                  className={`text-[15px] leading-relaxed text-stone-700 ${
                    showEn ? "italic" : ""
                  }`}
                >
                  {todayMass.dinnerPromptVn}
                </p>
              )}
              <button
                type="button"
                onClick={handleShareToday}
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 shadow-sm transition"
              >
                {copiedToday ? "Copied ✓" : "Copy & Share to Family"}
              </button>
            </div>
          </section>
        </main>

        {/* Step 5: Daily Reminder & Add to Home Screen */}
        <section className="max-w-2xl mx-auto px-4 mt-4">
          <div className="rounded-2xl bg-stone-950/70 backdrop-blur-md border border-white/15 p-5 text-center space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200 mb-1">
                Keep the Word Close • Giữ Lời Chúa Bên Mình
              </p>
              <p className="text-xs text-stone-100">
                Add ViaGospel to your phone or set a quiet daily reading reminder.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleInstallClick}
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 transition"
              >
                📲 Add to Home Screen
              </button>

              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => {
                    const newTime = e.target.value;
                    setReminderTime(newTime);
                    localStorage.setItem(
                      "viagospel_reminder",
                      JSON.stringify({ enabled: reminderEnabled, time: newTime })
                    );
                  }}
                  aria-label="Daily reminder time"
                  className="text-xs px-2 py-2 rounded-xl bg-white/95 text-stone-900 font-medium"
                />
                <button
                  type="button"
                  onClick={handleToggleReminder}
                  className={`text-xs font-semibold px-4 py-2 rounded-xl border transition ${
                    reminderEnabled
                      ? "bg-emerald-500 border-emerald-400 text-stone-950"
                      : "bg-white/10 hover:bg-white/20 border-white/25 text-white"
                  }`}
                >
                  {reminderEnabled ? "🔔 Reminder On" : "🔕 Daily Reminder"}
                </button>
              </div>
            </div>

            {showIosTip && (
              <p className="text-xs text-amber-100 bg-white/10 rounded-xl px-3 py-2">
                On iPhone/iPad: tap the <strong>Share</strong> icon in Safari, then choose{" "}
                <strong>&ldquo;Add to Home Screen.&rdquo;</strong>
              </p>
            )}
          </div>
        </section>

        {/* Footer (Brightened for readability) */}
        <footer className="mt-8 bg-stone-950/75 backdrop-blur-md border-t border-white/15 py-8 px-4 text-center">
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
    </div>
  );
}