"use client";

import React, { useEffect, useRef, useState } from "react";

type LanguageMode = "BOTH" | "EN" | "VN";

type QuickAskResult = {
  safetyAlert?: boolean;
  reference: string;
  meaningEn: string;
  meaningVn: string;
  meaningDeepEn?: string;
  meaningDeepVn?: string;
  exampleEn: string;
  exampleVn: string;
  exampleDeepEn?: string;
  exampleDeepVn?: string;
  actionEn: string;
  actionVn: string;
  actionDeepEn?: string;
  actionDeepVn?: string;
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
  summaryDeepEn?: string;
  summaryDeepVn?: string;
  explainEn: string;
  explainVn: string;
  explainDeepEn?: string;
  explainDeepVn?: string;
  wordTerm: string;
  wordExplainEn: string;
  wordExplainVn: string;
  wordDeepEn?: string;
  wordDeepVn?: string;
  dinnerPromptEn: string;
  dinnerPromptVn: string;
  saintNameEn?: string;
  saintNameVn?: string;
  saintBioEn?: string;
  saintBioVn?: string;
  sundayPrepRef?: string;
  sundayPrepEn?: string;
  sundayPrepVn?: string;
};

type DeepModalContent = {
  eyebrow: string;
  title: string;
  bodyEn: string;
  bodyVn: string;
};

const MOOD_PILLS = [
  { label: "Lost • Lạc lối", query: "I feel lost and unsure of my path." },
  { label: "Anxious • Lo âu", query: "I feel anxious and overwhelmed today." },
  { label: "Depressed • Buồn nản", query: "I feel discouraged and sad today." },
  { label: "Lovesick • Buồn tình", query: "My heart hurts from a relationship." },
  { label: "Desperate • Tuyệt vọng", query: "I feel hopeless and need strength." },
  { label: "Suffered • Đau khổ", query: "I am suffering and in deep pain today." },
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

// Draws a 1080x1350 bilingual parchment image card using HTML5 Canvas (no extra packages)
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function generateAndShareImageCard(opts: {
  eyebrow: string;
  title: string;
  enText: string;
  vnText: string;
  fileName: string;
}): Promise<"shared" | "downloaded" | "failed"> {
  try {
    const canvas = document.createElement("canvas");
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "failed";

    // 1. Warm parchment gradient background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#FCF9F4");
    bg.addColorStop(1, "#EFE5D5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle inner gold/amber border
    ctx.strokeStyle = "#B4834F";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = "rgba(180, 131, 79, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // 3. Top brand mark
    ctx.textAlign = "center";
    ctx.fillStyle = "#78350F";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("✝  ViaGospel", W / 2, 165);

    ctx.fillStyle = "#8C6D46";
    ctx.font = "600 22px Arial, sans-serif";
    ctx.fillText(opts.eyebrow.toUpperCase(), W / 2, 235);

    // 4. Title / Scripture reference
    ctx.fillStyle = "#292524";
    ctx.font = "bold 52px Georgia, serif";
    const titleLines = wrapCanvasText(ctx, opts.title, W - 200);
    let y = 325;
    for (const tl of titleLines) {
      ctx.fillText(tl, W / 2, y);
      y += 64;
    }

    // Divider line
    y += 16;
    ctx.strokeStyle = "#C8A97E";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 90, y);
    ctx.lineTo(W / 2 + 90, y);
    ctx.stroke();
    y += 66;

    // 5. English body
    ctx.fillStyle = "#1C1917";
    ctx.font = "36px Georgia, serif";
    const enLines = wrapCanvasText(ctx, opts.enText, W - 210);
    for (const el of enLines.slice(0, 7)) {
      ctx.fillText(el, W / 2, y);
      y += 54;
    }

    // 6. Soft middle rule
    y += 26;
    ctx.strokeStyle = "rgba(180, 131, 79, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, y);
    ctx.lineTo(W / 2 + 140, y);
    ctx.stroke();
    y += 60;

    // 7. Vietnamese body (italic)
    ctx.fillStyle = "#44403C";
    ctx.font = "italic 34px 'Times New Roman', Arial, sans-serif";
    const vnLines = wrapCanvasText(ctx, opts.vnText.normalize("NFC"), W - 210);
    for (const vl of vnLines.slice(0, 7)) {
      ctx.fillText(vl, W / 2, y);
      y += 50;
    }

    // 8. Footer watermark
    ctx.fillStyle = "#78350F";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText("ViaGospel.com", W / 2, H - 135);

    ctx.fillStyle = "#78716C";
    ctx.font = "20px Arial, sans-serif";
    ctx.fillText(
      "Daily Catholic Reflections  •  English & Vietnamese",
      W / 2,
      H - 96
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return "failed";

    const file = new File([blob], opts.fileName, { type: "image/png" });

    // Try native mobile share sheet first (Zalo, Messenger, WhatsApp, iMessage)
    if (
      typeof navigator !== "undefined" &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: `ViaGospel • ${opts.title}`,
        text: `${opts.enText}\n\n${opts.vnText}\n— ViaGospel.com`,
        files: [file],
      });
      return "shared";
    }

    // Desktop fallback: download the PNG immediately
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = opts.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return "downloaded";
  } catch {
    return "failed";
  }
}

const SAMPLE_TODAY: DailyMassData = {
  date: "Friday, Jan 1, 2027",
  feastEn: "Solemnity of Mary, Mother of God",
  feastVn: "Lễ Trọng Mẹ Thiên Chúa",
  citations: "Numbers 6:22–27 • Luke 2:16–21",
  usccbUrl: "https://bible.usccb.org/bible/readings/010127.cfm",
  vietCatholicUrl: "https://kpv.vn",
  summaryEn:
    "As the new year begins, the Church places us beside the shepherds and Mary—who didn't panic at what she couldn't fully understand, but quietly treasured it in her heart.",
  summaryVn:
    "Bước sang năm mới, Hội Thánh đặt chúng ta bên cạnh các mục đồng và Đức Maria—người không hoang mang trước điều chưa hiểu hết, nhưng âm thầm ghi nhớ trong lòng.",
  summaryDeepEn:
    "Today's first reading is the oldest recorded blessing in Scripture—God teaching Aaron to literally place His Name over the people. Then the Gospel moves to Bethlehem, where exhausted shepherds arrive with wild news about angels. Everyone else is amazed for a moment and moves on, yet Luke highlights a quiet contrast: Mary 'kept all these things, reflecting on them in her heart.'",
  summaryDeepVn:
    "Bài đọc một hôm nay là lời chúc lành cổ nhất trong Kinh Thánh—Thiên Chúa dạy ông A-ha-ron đặt Danh Ngài trên dân. Rồi Tin Mừng đưa ta về Bêlem, nơi các mục đồng mệt mỏi kể lại tin lạ về các thiên thần. Mọi người ngạc nhiên một lúc rồi đi tiếp, nhưng thánh Luca nhấn mạnh một nét tương phản sâu lắng: Mẹ Maria 'ghi nhớ mọi kỷ niệm ấy và suy đi nghĩ lại trong lòng.'",
  explainEn:
    "You don't have to have the whole year figured out today—Mary started the story simply by trusting God one quiet step at a time.",
  explainVn:
    "Bạn không cần phải giải quyết hết cả năm trong hôm nay—Mẹ Maria cũng bắt đầu chỉ bằng cách âm thầm tín thác từng bước một.",
  explainDeepEn:
    "Friends often feel pressured on January 1st to reinvent their entire lives overnight. Mary's example offers a calmer wisdom: holiness doesn't begin with loud resolutions, it begins with paying attention to where God is already speaking right in front of you.",
  explainDeepVn:
    "Nhiều người hay thấy áp lực vào ngày đầu năm mới khi nghĩ mình phải thay đổi mọi thứ ngay lập tức. Gương của Mẹ Maria mang lại một sự khôn ngoan bình an hơn: sự thánh thiện không bắt đầu từ những lời hứa ồn ào, mà từ việc lắng nghe xem Chúa đang nói gì ngay trước mắt mình.",
  wordTerm: "Theotokos / Mother of God (Mẹ Thiên Chúa)",
  wordExplainEn:
    "Literally 'God-bearer' in Greek—affirming that the child Mary held was truly God with us, not just a great teacher.",
  wordExplainVn:
    "Nghĩa gốc tiếng Hy Lạp là 'Người cưu mang Thiên Chúa'—khẳng định Hài Nhi Mẹ ẵm thật sự là Thiên Chúa ở cùng chúng ta.",
  wordDeepEn:
    "When early Christians gathered at the Council of Ephesus in 431 AD, calling Mary 'Theotokos' wasn't just about honoring her—it was about protecting the truth of Jesus. If Jesus is truly God made flesh, then God really knows human hunger, family life, and grief from the inside.",
  wordDeepVn:
    "Khi các Kitô hữu tiên khởi họp Công đồng Êphêsô năm 431, việc gọi Đức Maria là 'Theotokos' không chỉ để tôn vinh Mẹ—mà để bảo vệ chân lý về Chúa Giêsu. Nếu Chúa Giêsu thật sự là Thiên Chúa làm người, thì Thiên Chúa hiểu tận cùng cơn đói, đời sống gia đình và nỗi buồn của con người.",
  dinnerPromptEn:
    "What is one small blessing from this past year that you want to remember and thank God for tonight?",
  dinnerPromptVn:
    "Có một ơn lành nhỏ nào trong năm qua mà bạn muốn ghi nhớ và tạ ơn Chúa tối nay?",
};

const MASS_TIMES_URL = "https://www.catholicchurchtimes.com/mass-times";

export default function HomePage() {
  const [lang, setLang] = useState<LanguageMode>("BOTH");
  const [query, setQuery] = useState("");
  const [customMode, setCustomMode] = useState(false);
  const [askResult, setAskResult] = useState<QuickAskResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedToday, setCopiedToday] = useState(false);
  const [copiedAsk, setCopiedAsk] = useState(false);
  const [cardStatusToday, setCardStatusToday] = useState<string | null>(null);
  const [cardStatusAsk, setCardStatusAsk] = useState<string | null>(null);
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
  const [showReminderBar, setShowReminderBar] = useState(false);

  // Deep-dive popup modal (click outside to close)
  const [deepModal, setDeepModal] = useState<DeepModalContent | null>(null);
  const [practiceCount, setPracticeCount] = useState<number>(0);
  const [practicedRefs, setPracticedRefs] = useState<string[]>([]);

  // Audio playback state (ElevenLabs via /api/tts)
  const [hero, setHero] = useState(DAILY_HERO_VERSES[0]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queryInputRef = useRef<HTMLInputElement | null>(null);

  const showEn = lang === "BOTH" || lang === "EN";
const showVn = lang === "BOTH" || lang === "VN";
const [showSundayPrep, setShowSundayPrep] = useState(false);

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
     const dayOfWeek = new Date().getDay(); // 5 = Friday, 6 = Saturday
     setShowSundayPrep(dayOfWeek === 5 || dayOfWeek === 6); 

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
        // ignore storage errors
      }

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
    queryInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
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
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem("viagospel_practiced");
        if (raw) setPracticedRefs(JSON.parse(raw));
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

useEffect(() => {
  if (!askResult?.reference || askResult.safetyAlert) return;
  fetch(`/api/practice-count?ref=${encodeURIComponent(askResult.reference)}`)
    .then((r) => (r.ok ? r.json() : { count: 0 }))
    .then((d) => setPracticeCount(Number(d?.count || 0)))
    .catch(() => setPracticeCount(0));
}, [askResult?.reference, askResult?.safetyAlert]);

const handlePracticeToggle = async () => {
  if (!askResult?.reference || practicedRefs.includes(askResult.reference))
    return;
  const nextRefs = [...practicedRefs, askResult.reference];
  setPracticedRefs(nextRefs);
  setPracticeCount((c) => c + 1);
  try {
    localStorage.setItem("viagospel_practiced", JSON.stringify(nextRefs));
    const res = await fetch("/api/practice-count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: askResult.reference }),
    });
    if (res.ok) {
      const d = await res.json();
      if (typeof d?.count === "number") setPracticeCount(d.count);
    }
  } catch {
    // ignore
  }
};
  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const isSaved = (reference: string) =>
    savedItems.some((item) => item.reference === reference);

  const toggleSaveAsk = (item: QuickAskResult) => {
    const next = isSaved(item.reference)
      ? savedItems.filter((s) => s.reference !== item.reference)
      : [item, ...savedItems];
    setSavedItems(next);
    try {
      localStorage.setItem("viagospel_saved", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCopyAsk = async () => {
    if (!askResult) return;
    const text = `ViaGospel • ${askResult.reference}\n\n${askResult.meaningEn}\n\n${askResult.meaningVn}\n\n${askResult.exampleEn}\n\n${askResult.exampleVn}\n\n${askResult.actionEn}\n${askResult.actionVn}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAsk(true);
      setTimeout(() => setCopiedAsk(false), 2500);
    } catch {
      alert("Copy failed—please select and copy manually.");
    }
  };

  const handleShareAskCard = async () => {
    if (!askResult) return;
    setCardStatusAsk("Creating...");
    const result = await generateAndShareImageCard({
      eyebrow: "A Word for You • Lời Chúa Cho Bạn",
      title: askResult.reference,
      enText: askResult.meaningEn,
      vnText: askResult.meaningVn,
      fileName: `viagospel-${askResult.reference.replace(/[^a-z0-9]/gi, "-")}.png`,
    });
    setCardStatusAsk(
      result === "shared"
        ? "Shared ✓"
        : result === "downloaded"
        ? "Saved PNG ✓"
        : "Try again"
    );
    setTimeout(() => setCardStatusAsk(null), 2600);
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

  const handleShareTodayCard = async () => {
    setCardStatusToday("Creating...");
    const result = await generateAndShareImageCard({
      eyebrow: "Family Dinner Prompt • Câu Hỏi Bàn Ăn",
      title: todayMass.date,
      enText: todayMass.dinnerPromptEn,
      vnText: todayMass.dinnerPromptVn,
      fileName: "viagospel-family-prompt.png",
    });
    setCardStatusToday(
      result === "shared"
        ? "Shared ✓"
        : result === "downloaded"
        ? "Saved PNG ✓"
        : "Try again"
    );
    setTimeout(() => setCardStatusToday(null), 2600);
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
      className="min-h-screen bg-cover bg-center bg-fixed text-stone-800 font-serif"
      style={{ backgroundImage: "url('/hero-bg.jpg')" }}
    >
      <div className="min-h-screen bg-stone-950/35">
        {/* Clean, Proportional Single-Row Header */}
        <header className="sticky top-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-stone-200/80 shadow-sm font-sans">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            {/* Left: Brand */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-amber-900 text-amber-50 flex items-center justify-center font-serif text-lg font-bold shadow-sm">
                ✝
              </div>
              <div className="leading-tight">
                <h1 className="font-serif text-lg font-bold text-stone-900 tracking-tight">
                  ViaGospel
                </h1>
                <p className="font-serif text-[11px] italic text-stone-500 hidden sm:block">
                  Walk the Gospel Daily • Sống Lời Chúa
                </p>
              </div>
            </div>

            {/* Center: Quick Actions (Desktop) */}
            <nav className="hidden md:flex items-center gap-2">
              <a
                href={MASS_TIMES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold px-3.5 py-2 rounded-full bg-amber-900 hover:bg-amber-800 text-white transition shadow-sm"
              >
                📍 Mass Times
              </a>
              <button
                type="button"
                onClick={handleInstallClick}
                className="text-xs font-medium px-3.5 py-2 rounded-full bg-white hover:bg-amber-50 border border-stone-200 text-stone-700 transition"
              >
                📲 Add App
              </button>
              <button
                type="button"
                onClick={() => setShowReminderBar((prev) => !prev)}
                className={`text-xs font-medium px-3.5 py-2 rounded-full border transition ${
                  reminderEnabled
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-white hover:bg-amber-50 border-stone-200 text-stone-700"
                }`}
              >
                {reminderEnabled ? `🔔 ${reminderTime}` : "🔔 Reminder"}
              </button>
            </nav>

            {/* Right: Language Switcher */}
            <div className="flex items-center bg-stone-200/80 p-1 rounded-full shrink-0">
              {(["BOTH", "EN", "VN"] as LanguageMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLang(mode)}
                  className={`text-[11px] font-bold px-3 py-1 rounded-full transition ${
                    lang === mode
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {mode === "BOTH" ? "EN+VN" : mode}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile-only compact pill bar */}
          <div className="md:hidden max-w-5xl mx-auto px-4 pb-2.5 flex items-center justify-center gap-2">
            <a
              href={MASS_TIMES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-amber-900 text-white"
            >
              📍 Mass Times
            </a>
            <button
              type="button"
              onClick={handleInstallClick}
              className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-700"
            >
              📲 Add App
            </button>
            <button
              type="button"
              onClick={() => setShowReminderBar((prev) => !prev)}
              className={`text-[11px] font-medium px-3 py-1.5 rounded-full border ${
                reminderEnabled
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-stone-200 text-stone-700"
              }`}
            >
              {reminderEnabled ? `🔔 ${reminderTime}` : "🔔 Reminder"}
            </button>
          </div>

          {/* Collapsible iOS tip */}
          {showIosTip && (
            <div className="max-w-5xl mx-auto px-4 pb-3">
              <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-center">
                On iPhone/iPad: tap <strong>Share</strong> in Safari, then{" "}
                <strong>&ldquo;Add to Home Screen.&rdquo;</strong>
              </p>
            </div>
          )}

          {/* Collapsible Reminder Picker */}
          {showReminderBar && (
            <div className="max-w-5xl mx-auto px-4 pb-3">
              <div className="flex items-center justify-center gap-3 bg-white border border-stone-200 rounded-xl px-4 py-2.5 max-w-sm mx-auto shadow-sm">
                <span className="text-xs font-medium text-stone-600">
                  Daily time:
                </span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => {
                    const newTime = e.target.value;
                    setReminderTime(newTime);
                    localStorage.setItem(
                      "viagospel_reminder",
                      JSON.stringify({
                        enabled: reminderEnabled,
                        time: newTime,
                      })
                    );
                  }}
                  aria-label="Daily reminder time"
                  className="text-xs px-2.5 py-1 rounded-lg border border-stone-200 bg-stone-50 text-stone-900"
                />
                <button
                  type="button"
                  onClick={handleToggleReminder}
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition ${
                    reminderEnabled
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-900 text-white hover:bg-amber-800"
                  }`}
                >
                  {reminderEnabled ? "Turn Off" : "Turn On"}
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Hero Daily Verse */}
        <section className="max-w-3xl mx-auto px-4 pt-9 pb-7 text-center">
          <p className="text-2xl sm:text-3xl font-medium text-white drop-shadow-md leading-snug">
            &ldquo;{showEn ? hero.en : hero.vn}&rdquo;
          </p>
          {lang === "BOTH" && (
            <p className="text-base sm:text-lg text-amber-100 drop-shadow-sm mt-2.5 italic">
              {hero.vn}
            </p>
          )}
          <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-amber-200 drop-shadow-sm mt-3.5">
            {hero.reference}
          </p>
        </section>

        {/* Main 2-Column Parchment Workspace */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* TODAY'S MASS */}
            <section className="order-2 lg:order-1 lg:col-span-7 rounded-3xl bg-[#FAF6F0]/95 backdrop-blur-md shadow-xl border border-white/80 p-6 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-stone-200/80">
                <div>
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-amber-900/80">
                    Today&apos;s Mass • {todayMass.date}
                  </p>
                  <h2 className="text-2xl sm:text-[26px] font-semibold text-stone-900 leading-snug mt-1">
                    {todayMass.feastEn}
                  </h2>
                  <p className="text-base text-stone-600 italic mt-0.5">
                    {todayMass.feastVn}
                  </p>
                  <p className="font-sans text-xs font-semibold text-amber-900 mt-2">
                    {todayMass.citations}
                  </p>
                </div>

                {/* Listen + EN/VN Bible Reference Buttons */}
                <div className="flex flex-wrap sm:flex-col gap-1.5 shrink-0 sm:items-end font-sans">
                  <button
                    type="button"
                    onClick={() =>
                      toggleAudio(
                        "today",
                        `${todayMass.feastEn}. ${todayMass.summaryEn}`,
                        `${todayMass.feastVn}. ${todayMass.summaryVn}`
                      )
                    }
                    className="text-xs font-semibold px-4 py-2 rounded-full bg-amber-900 hover:bg-amber-800 text-white shadow-sm transition"
                  >
                    {audioLoadingId === "today"
                      ? "..."
                      : speakingId === "today"
                      ? "⏹ Stop"
                      : "▶ Listen"}
                  </button>
                  <div className="flex gap-1.5">
                    <a
                      href={todayMass.usccbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-amber-50 text-stone-800 border border-stone-200/90 shadow-xs transition"
                    >
                      USCCB Text ↗
                    </a>
                    <a
                      href={todayMass.vietCatholicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-amber-50 text-stone-800 border border-stone-200/90 shadow-xs transition"
                    >
                      Kinh Thánh (VN) ↗
                    </a>
                  </div>
                </div>
              </div>

              {/* Card 1: In 30 Seconds */}
              <button
                type="button"
                onClick={() =>
                  setDeepModal({
                    eyebrow: "In 30 Seconds • Tóm Tắt 30 Giây",
                    title: todayMass.feastEn,
                    bodyEn: todayMass.summaryDeepEn || todayMass.summaryEn,
                    bodyVn: todayMass.summaryDeepVn || todayMass.summaryVn,
                  })
                }
                className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-5 border border-stone-200/80 shadow-sm transition flex items-start justify-between gap-3"
              >
                <div className="space-y-2 flex-1">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    In 30 Seconds • Tóm Tắt 30 Giây
                  </p>
                  {showEn && (
                    <p className="text-[16px] leading-relaxed text-stone-900">
                      {todayMass.summaryEn}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[15.5px] leading-relaxed text-stone-700 ${
                        showEn ? "italic" : ""
                      }`}
                    >
                      {todayMass.summaryVn}
                    </p>
                  )}
                  <p className="font-sans text-xs font-semibold text-amber-900/90 pt-1">
                    Read deeper (150 words) • Đọc thêm →
                  </p>
                </div>
                <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-1 transition text-xl leading-none mt-1">
                  →
                </span>
              </button>

              {/* Card 2: How to Explain It */}
              <button
                type="button"
                onClick={() =>
                  setDeepModal({
                    eyebrow: "How to Explain It • Cách Kể Lại Tự Nhiên",
                    title: "Sharing Today's Gospel",
                    bodyEn: todayMass.explainDeepEn || todayMass.explainEn,
                    bodyVn: todayMass.explainDeepVn || todayMass.explainVn,
                  })
                }
                className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-5 border border-stone-200/80 shadow-sm transition flex items-start justify-between gap-3"
              >
                <div className="space-y-2 flex-1">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    How to Explain It • Cách Kể Lại Tự Nhiên
                  </p>
                  {showEn && (
                    <p className="text-[16px] leading-relaxed text-stone-900">
                      &ldquo;{todayMass.explainEn}&rdquo;
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[15.5px] leading-relaxed text-stone-700 ${
                        showEn ? "italic" : ""
                      }`}
                    >
                      &ldquo;{todayMass.explainVn}&rdquo;
                    </p>
                  )}
                  <p className="font-sans text-xs font-semibold text-amber-900/90 pt-1">
                    Read deeper (150 words) • Đọc thêm →
                  </p>
                </div>
                <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-1 transition text-xl leading-none mt-1">
                  →
                </span>
              </button>

              {/* Card 3: One Word Unpacked */}
              <button
                type="button"
                onClick={() =>
                  setDeepModal({
                    eyebrow: "One Word Unpacked • Giải Nghĩa Từ Khoá",
                    title: todayMass.wordTerm,
                    bodyEn: todayMass.wordDeepEn || todayMass.wordExplainEn,
                    bodyVn: todayMass.wordDeepVn || todayMass.wordExplainVn,
                  })
                }
                className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-5 border border-stone-200/80 shadow-sm transition flex items-start justify-between gap-3"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      One Word Unpacked • Giải Nghĩa Từ Khoá
                    </p>
                    <span className="font-sans text-xs font-semibold px-3 py-0.5 rounded-full bg-amber-100/90 text-amber-950">
                      {todayMass.wordTerm}
                    </span>
                  </div>
                  {showEn && (
                    <p className="text-[16px] leading-relaxed text-stone-900">
                      {todayMass.wordExplainEn}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[15.5px] leading-relaxed text-stone-700 ${
                        showEn ? "italic" : ""
                      }`}
                    >
                      {todayMass.wordExplainVn}
                    </p>
                  )}
                  <p className="font-sans text-xs font-semibold text-amber-900/90 pt-1">
                    Read deeper (150 words) • Đọc thêm →
                  </p>
                </div>
                <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-1 transition text-xl leading-none mt-1">
                  →
                </span>
              </button>

              {/* Family Dinner Prompt with 1-Tap Shareable Image Card */}
              <div className="rounded-2xl bg-stone-100/90 p-5 border border-stone-200/75 space-y-3">
                <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Family Dinner Prompt • Câu Hỏi Bàn Ăn
                </p>
                {showEn && (
                  <p className="text-[16px] leading-relaxed text-stone-900 font-medium">
                    {todayMass.dinnerPromptEn}
                  </p>
                )}
                {showVn && (
                  <p
                    className={`text-[15.5px] leading-relaxed text-stone-700 ${
                      showEn ? "italic" : ""
                    }`}
                  >
                    {todayMass.dinnerPromptVn}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1 font-sans">
                  <button
                    type="button"
                    onClick={handleShareTodayCard}
                    className="text-xs font-semibold px-4 py-2 rounded-full bg-amber-900 hover:bg-amber-800 text-white shadow-sm transition"
                  >
                    {cardStatusToday || "🖼 Share Image Card"}
                  </button>
                  <button
                    type="button"
                    onClick={handleShareToday}
                    className="text-xs font-semibold px-4 py-2 rounded-full bg-white hover:bg-stone-50 text-stone-800 border border-stone-300/80 transition"
                  >
                    {copiedToday ? "Copied Text ✓" : "Copy Text"}
                  </button>
                </div>
              </div>
              {/* #4A: Saint of the Day (Bilingual) */}
              <div className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-sm space-y-2">
                <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-amber-900">
                  Saint of the Day • Thánh Nhân Hôm Nay
                </p>
                <p className="text-[16.5px] font-bold text-stone-900">
                  {todayMass.saintNameEn || "St. Basil & St. Gregory"}
                </p>
                <p className="text-[14.5px] italic text-stone-600 -mt-1">
                  {todayMass.saintNameVn || "Thánh Basiliô & Thánh Grêgôriô"}
                </p>
                {showEn && (
                  <p className="text-[15.5px] leading-relaxed text-stone-900 pt-1">
                    {todayMass.saintBioEn ||
                      "Two brilliant 4th-century friends who proved faith and intellect belong together. Today, encourage one friend with an honest word of wisdom."}
                  </p>
                )}
                {showVn && (
                  <p
                    className={`text-[15px] leading-relaxed text-stone-700 ${
                      showEn ? "italic" : ""
                    }`}
                  >
                    {todayMass.saintBioVn ||
                      "Hai vị thánh bạn thân thế kỷ thứ 4, chứng minh đức tin và trí tuệ luôn song hành. Hôm nay, hãy khích lệ một người bạn bằng một lời chân thành."}
                  </p>
                )}
              </div>

              {/* #4B: Sunday Homily Prep (Fridays & Saturdays only) */}
              {showSundayPrep && (
                <div className="rounded-2xl bg-amber-50/90 p-5 border border-amber-200/80 shadow-sm space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="font-sans text-[11px] font-bold uppercase tracking-wider text-amber-900">
                      Sunday Homily Prep • Chuẩn Bị Tin Mừng Chúa Nhật
                    </p>
                    <span className="font-sans text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-amber-950 border border-amber-200">
                      {todayMass.sundayPrepRef || "Upcoming Sunday Gospel"}
                    </span>
                  </div>
                  {showEn && (
                    <p className="text-[15.5px] leading-relaxed text-stone-900">
                      {todayMass.sundayPrepEn ||
                        "Preparing for Mass this weekend? Read Sunday's Gospel ahead of time with your family or catechism class so the homily resonates more deeply."}
                    </p>
                  )}
                  {showVn && (
                    <p
                      className={`text-[15px] leading-relaxed text-stone-700 ${
                        showEn ? "italic" : ""
                      }`}
                    >
                      {todayMass.sundayPrepVn ||
                        "Chuẩn bị đi lễ cuối tuần? Hãy đọc trước Tin Mừng Chúa Nhật cùng gia đình hoặc lớp giáo lý để lắng nghe bài giảng sâu sắc hơn."}
                    </p>
                  )}
                  <div className="pt-1 font-sans">
                    <a
                      href={todayMass.usccbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-amber-900 hover:underline"
                    >
                      Read Sunday Readings (USCCB) ↗
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* ASK SCRIPTURE + QUICK LINKS */}
            <aside className="order-1 lg:order-2 lg:col-span-5 space-y-6">
              {/* Find a Verse or Situation Card */}
              <div className="rounded-3xl bg-[#FAF6F0]/95 backdrop-blur-md shadow-xl border border-white/80 p-6 space-y-4">
                <div>
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-amber-900">
                    Find a Verse or Situation
                  </p>
                  <h3 className="text-xl font-bold text-stone-900 mt-0.5">
                    Ask Scripture • Tìm Lời Chúa
                  </h3>
                  <p className="text-[15px] text-stone-600 mt-1">
                    Type a verse (e.g., &ldquo;John 3:16&rdquo;) or tap how your heart feels right now.
                  </p>
                </div>

                <form onSubmit={handleQuickAsk} className="space-y-2.5">
                  <input
                    ref={queryInputRef}
                    type="text"
                    maxLength={150}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      customMode
                        ? "How are you feeling today?"
                        : 'e.g., "John 3:16" or "How do I forgive?"'
                    }
                    className="font-sans w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-[15px] text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-700/35 shadow-inner"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !query.trim()}
                    className="font-sans w-full rounded-2xl bg-amber-900 hover:bg-amber-800 disabled:opacity-75 text-white font-semibold text-sm py-3 shadow-sm transition"
                  >
                    {isLoading ? "Searching Scripture..." : "Ask ViaGospel"}
                  </button>
                </form>

                {/* Organized 2-Column Mood Pills */}
                <div className="space-y-2.5 pt-1 font-sans">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    How are you feeling? • Tâm trạng
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {MOOD_PILLS.map((pill) => (
                      <button
                        key={pill.label}
                        type="button"
                        onClick={() => {
                          setCustomMode(false);
                          setQuery(pill.query);
                          runSearch(pill.query);
                        }}
                        className="text-xs font-bold px-3 py-2 rounded-full bg-white hover:bg-amber-50 text-stone-900 border border-stone-300/80 shadow-xs transition text-center truncate"
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleWriteYourOwn}
                    className="w-full text-xs font-bold px-4 py-2.5 rounded-full bg-amber-900 hover:bg-amber-800 text-white shadow-sm transition"
                  >
                    ✎ Write your own • Tự viết cảm xúc
                  </button>
                </div>

                {/* Saved Verses Drawer */}
                {savedItems.length > 0 && (
                  <div className="pt-3 border-t border-stone-200/80 font-sans">
                    <button
                      type="button"
                      onClick={() => setShowSaved((prev) => !prev)}
                      className="text-xs font-semibold text-amber-900 hover:text-amber-700 transition"
                    >
                      ★ Saved Verses • Câu đã lưu ({savedItems.length}){" "}
                      {showSaved ? "▲" : "▼"}
                    </button>
                    {showSaved && (
                      <div className="mt-2.5 space-y-1.5">
                        {savedItems.map((item) => (
                          <div
                            key={item.reference}
                            className="flex items-center justify-between gap-2 rounded-xl bg-white border border-stone-200/70 px-3 py-2"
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
                              className="text-[11px] text-stone-400 hover:text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Quick Ask 4-Card Result */}
                {askResult && (
                  <div className="pt-4 border-t border-stone-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="text-lg font-bold text-stone-900">
                        {askResult.reference}
                      </h4>
                      <div className="flex items-center gap-1.5 flex-wrap font-sans">
                        {!askResult.safetyAlert && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                toggleAudio(
                                  "ask",
                                  `${askResult.reference}. ${askResult.meaningEn} ${askResult.exampleEn} ${askResult.actionEn}`,
                                  `${askResult.meaningVn} ${askResult.exampleVn} ${askResult.actionVn}`
                                )
                              }
                              className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-900 hover:bg-amber-800 text-white shadow-sm transition"
                            >
                              {audioLoadingId === "ask"
                                ? "..."
                                : speakingId === "ask"
                                ? "⏹ Stop"
                                : "▶ Listen"}
                            </button>
                            <button
                              type="button"
                              onClick={handleShareAskCard}
                              className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300/70 transition"
                            >
                              {cardStatusAsk || "🖼 Card"}
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyAsk}
                              className="text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800"
                            >
                              {copiedAsk ? "✓" : "Copy"}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSaveAsk(askResult)}
                              className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                                isSaved(askResult.reference)
                                  ? "border-amber-400 bg-amber-100 text-amber-950"
                                  : "border-stone-200 bg-white text-stone-700"
                              }`}
                            >
                              {isSaved(askResult.reference) ? "★" : "☆"}
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setAskResult(null);
                          }}
                          className="text-xs text-stone-400 hover:text-stone-700 pl-1"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className={`space-y-2.5 transition-opacity ${isLoading ? "opacity-50 pointer-events-none" : "opacity-100"}`}>
                      {/* Card 1 */}
                      <button
                        type="button"
                        onClick={() =>
                          setDeepModal({
                            eyebrow: askResult.safetyAlert
                              ? "You Are Not Alone"
                              : "1. What It Means • Ý Nghĩa",
                            title: askResult.reference,
                            bodyEn:
                              askResult.meaningDeepEn || askResult.meaningEn,
                            bodyVn:
                              askResult.meaningDeepVn || askResult.meaningVn,
                          })
                        }
                        className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-3.5 border border-stone-200/70 transition flex items-start justify-between gap-2"
                      >
                        <div className="flex-1">
                          <p className="font-sans text-[10px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                            {askResult.safetyAlert
                              ? "You Are Not Alone"
                              : "1. What It Means • Ý Nghĩa"}
                          </p>
                          {showEn && (
                            <p className="text-[15px] leading-relaxed text-stone-900">
                              {askResult.meaningEn}
                            </p>
                          )}
                          {showVn && (
                            <p
                              className={`text-[15px] leading-relaxed text-stone-700 ${
                                showEn
                                  ? "mt-2 pt-2 border-t border-stone-100 italic"
                                  : ""
                              }`}
                            >
                              {askResult.meaningVn}
                            </p>
                          )}
                          <p className="font-sans text-[11px] font-semibold text-amber-900/90 mt-2">
                            Read deeper (150 words) • Đọc thêm →
                          </p>
                        </div>
                        <span className="font-sans text-stone-400 group-hover:text-amber-900 transition text-lg leading-none mt-1">
                          →
                        </span>
                      </button>

                      {/* Card 2 */}
                      <button
                        type="button"
                        onClick={() =>
                          setDeepModal({
                            eyebrow: askResult.safetyAlert
                              ? "Support & Helplines"
                              : "2. Real-Life Example • Ví Dụ",
                            title: askResult.reference,
                            bodyEn:
                              askResult.exampleDeepEn || askResult.exampleEn,
                            bodyVn:
                              askResult.exampleDeepVn || askResult.exampleVn,
                          })
                        }
                        className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-3.5 border border-stone-200/70 transition flex items-start justify-between gap-2"
                      >
                        <div className="flex-1">
                          <p className="font-sans text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                            {askResult.safetyAlert
                              ? "Support & Helplines"
                              : "2. Real-Life Example • Ví Dụ"}
                          </p>
                          {showEn && (
                            <p className="text-[15px] leading-relaxed text-stone-900">
                              {askResult.exampleEn}
                            </p>
                          )}
                          {showVn && (
                            <p
                              className={`text-[15px] leading-relaxed text-stone-700 ${
                                showEn
                                  ? "mt-2 pt-2 border-t border-stone-100 italic"
                                  : ""
                              }`}
                            >
                              {askResult.exampleVn}
                            </p>
                          )}
                          <p className="font-sans text-[11px] font-semibold text-amber-900/90 mt-2">
                            Read deeper (150 words) • Đọc thêm →
                          </p>
                        </div>
                        <span className="font-sans text-stone-400 group-hover:text-amber-900 transition text-lg leading-none mt-1">
                          →
                        </span>
                      </button>

                      {/* Card 3 */}
                      <button
                        type="button"
                        onClick={() =>
                          setDeepModal({
                            eyebrow: askResult.safetyAlert
                              ? "Emergency"
                              : "3. One Small Step • Thực Hành",
                            title: askResult.reference,
                            bodyEn:
                              askResult.actionDeepEn || askResult.actionEn,
                            bodyVn:
                              askResult.actionDeepVn || askResult.actionVn,
                          })
                        }
                        className="w-full text-left group rounded-2xl bg-white hover:bg-amber-50/50 p-3.5 border border-stone-200/70 transition flex items-start justify-between gap-2"
                      >
                        <div className="flex-1">
                          <p className="font-sans text-[10px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                            {askResult.safetyAlert
                              ? "Emergency"
                              : "3. One Small Step • Thực Hành"}
                          </p>
                          {showEn && (
                            <p className="text-[15px] leading-relaxed text-stone-900">
                              {askResult.actionEn}
                            </p>
                          )}
                          {showVn && (
                            <p
                              className={`text-[15px] leading-relaxed text-stone-700 ${
                                showEn
                                  ? "mt-2 pt-2 border-t border-stone-100 italic"
                                  : ""
                              }`}
                            >
                              {askResult.actionVn}
                            </p>
                          )}
                          <p className="font-sans text-[11px] font-semibold text-amber-900/90 mt-2">
                            Read deeper (150 words) • Đọc thêm →
                          </p>
                        </div>
                        <span className="font-sans text-stone-400 group-hover:text-amber-900 transition text-lg leading-none mt-1">
                          →
                        </span>
                      </button>

                      {!askResult.safetyAlert &&
                        (askResult.prayerEn || askResult.prayerVn) && (
                          <div className="rounded-2xl bg-amber-50/80 p-3.5 border border-amber-200/60">
                            <p className="font-sans text-[10px] font-bold uppercase tracking-wider text-amber-900 mb-1">
                              4. Short Prayer • Lời Nguyện
                            </p>
                            {showEn && askResult.prayerEn && (
                              <p className="text-[15px] leading-relaxed text-stone-900">
                                {askResult.prayerEn}
                              </p>
                            )}
                            {showVn && askResult.prayerVn && (
                              <p
                                className={`text-[15px] leading-relaxed text-stone-700 ${
                                  showEn
                                    ? "mt-2 pt-2 border-t border-amber-200/50 italic"
                                    : ""
                                }`}
                              >
                                {askResult.prayerVn}
                              </p>

                            )}
                          </div>
                        )}
                    </div>
                    {/* #3: I practiced this today + live counter */}
                   {!askResult.safetyAlert && (
                     <div className="pt-1 font-sans">
                       <button
                         type="button"
                         onClick={handlePracticeToggle}
                         disabled={practicedRefs.includes(
                           askResult.reference
                         )}
                         className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold transition ${
                           practicedRefs.includes(askResult.reference)
                             ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                             : "bg-white hover:bg-emerald-50/60 border-stone-200 text-stone-800"
                         }`}
                       >
                         <span>
                           {practicedRefs.includes(askResult.reference)
                             ? "✓ I practiced this today • Đã thực hành"
                             : "☐ I practiced this today • Đã thực hành"}
                         </span>
                         <span className="text-[11px] font-medium text-stone-500">
                           {practiceCount > 0
                             ? `${practiceCount} today`
                             : "Be first"}
                         </span>
                       </button>
                     </div>
                   )}
                    {/* #2: Follow-Up Prompt Chips */}
                      {!askResult.safetyAlert && (
                        <div className="pt-2 space-y-2 font-sans">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                            Continue Exploring • Khám Phá Thêm
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {[
                              {
                                label: "1-min prayer • Lời nguyện",
                                prompt: `For ${askResult.reference}, give me a gentle 1-minute Catholic prayer.`,
                              },
                              {
                                label: "Work & home • Áp dụng",
                                prompt: `How do I apply ${askResult.reference} practically at work or with family today?`,
                              },
                              {
                                label: "Catechism • Giáo Lý",
                                prompt: `What does the Catholic Catechism teach about ${askResult.reference}?`,
                              },
                            ].map((chip) => (
                              <button
                                key={chip.label}
                                type="button"
                                onClick={() => {
                                  setQuery(chip.prompt);
                                  runSearch(chip.prompt);
                                }}
                                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-amber-50 text-amber-950 border border-amber-300/80 shadow-xs transition"
                              >
                                {chip.label} →
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* kpv.vn-Style Quick Links Card */}
              <div className="rounded-3xl bg-[#FAF6F0]/95 backdrop-blur-md shadow-xl border border-white/80 p-5 space-y-2">
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-stone-500 px-2 pb-1">
                  Quick Links • Truy Cập Nhanh
                </p>

                <a
                  href={MASS_TIMES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white hover:bg-amber-50/60 px-4 py-3 border border-stone-200/75 transition group"
                >
                  <div>
                    <p className="text-[15.5px] font-semibold text-stone-900">
                      📍 Catholic Mass Times
                    </p>
                    <p className="font-sans text-xs text-stone-500">
                      Find nearby churches &amp; schedules
                    </p>
                  </div>
                  <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-0.5 transition">
                    →
                  </span>
                </a>

                <a
                  href={todayMass.usccbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white hover:bg-amber-50/60 px-4 py-3 border border-stone-200/75 transition group"
                >
                  <div>
                    <p className="text-[15.5px] font-semibold text-stone-900">
                      📖 Daily Readings (USCCB)
                    </p>
                    <p className="font-sans text-xs text-stone-500">
                      Full official English liturgy text
                    </p>
                  </div>
                  <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-0.5 transition">
                    →
                  </span>
                </a>

                <a
                  href={todayMass.vietCatholicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white hover:bg-amber-50/60 px-4 py-3 border border-stone-200/75 transition group"
                >
                  <div>
                    <p className="text-[15.5px] font-semibold text-stone-900">
                      🇻🇳 Kinh Thánh Tiếng Việt
                    </p>
                    <p className="font-sans text-xs text-stone-500">
                      Bài đọc &amp; Các Giờ Kinh Phụng Vụ (KPV)
                    </p>
                  </div>
                  <span className="font-sans text-stone-400 group-hover:text-amber-900 group-hover:translate-x-0.5 transition">
                    →
                  </span>
                </a>
              </div>
            </aside>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-stone-950/75 backdrop-blur-md border-t border-white/15 py-7 px-4 text-center font-sans">
          <div className="max-w-2xl mx-auto space-y-1.5">
            <p className="font-serif text-sm font-semibold text-amber-200">
              ViaGospel.com
            </p>
            <p className="text-xs text-stone-100">
              Daily Catholic reflections &amp; bilingual (English / Vietnamese) Scripture companion.
            </p>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Not an official publication of the USCCB or the Holy See. For sacramental, moral, or crisis guidance, please speak with your parish priest or a licensed professional.
            </p>
          </div>
        </footer>
      </div>

      {/* Deep-Dive Popup Modal (~150 words, click outside to close) */}
      {deepModal && (
        <div
          onClick={() => setDeepModal(null)}
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-[#FAF6F0] border border-stone-200 shadow-2xl p-6 sm:p-7 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-amber-900">
                  {deepModal.eyebrow}
                </p>
                <h3 className="text-2xl font-bold text-stone-900 mt-1">
                  {deepModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeepModal(null)}
                aria-label="Close"
                className="font-sans w-8 h-8 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 flex items-center justify-center text-sm font-bold shrink-0"
              >
                ×
              </button>
            </div>

            {showEn && (
              <p className="text-[16px] leading-relaxed text-stone-900">
                {deepModal.bodyEn}
              </p>
            )}
            {showVn && (
              <p
                className={`text-[15.5px] leading-relaxed text-stone-700 ${
                  showEn ? "pt-4 border-t border-stone-200 italic" : ""
                }`}
              >
                {deepModal.bodyVn}
              </p>
            )}

            <p className="font-sans text-[11px] text-stone-400 text-center pt-2">
              Tap anywhere outside to close • Chạm ra ngoài để đóng
            </p>
          </div>
        </div>
      )}
    </div>
  );
}