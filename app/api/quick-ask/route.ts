// File: app/api/quick-ask/route.ts
// What it does: Pre-caches popular verses AND 6 emotional-support moods
//               (Lost, Anxious, Depressed, Lovesick, Desperate, Tired) using
//               both Old and New Testament Scripture for instant (<50ms) replies.

import { NextResponse } from "next/server";

interface CachedEntry {
  reference: string;
  meaningEn: string;
  meaningVn: string;
  exampleEn: string;
  exampleVn: string;
  actionEn: string;
  actionVn: string;
}

const CRISIS_KEYWORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "self harm",
  "hitting me",
  "abuse",
  "tự tử",
  "muốn chết",
  "bạo hành",
];

function normalizeKey(q: string): string {
  return q
    .toLowerCase()
    .trim()
    .replace(/[,.;?!]+/g, ":")
    .replace(/\s+/g, " ");
}

const INSTANT_CACHE = new Map<string, CachedEntry>([
  [
    "john 3:16",
    {
      reference: "John 3:16",
      meaningEn:
        "John 3:16 captures the heart of the entire Gospel: God's love is not something we earn by being perfect, but a gift He chose to give first by sending His Son. In Catholic teaching, believing in Jesus means trusting Him with our whole life and letting His grace gradually reshape how we love and live.",
      meaningVn:
        "Giăng 3:16 tóm gọn trái tim của cả Tin Mừng: tình yêu Thiên Chúa không phải phần thưởng mình phải hoàn hảo mới có được, mà là món quà Ngài chủ động trao ban qua Con Một của Ngài. Theo giáo huấn Công giáo, tin vào Chúa Giê-su nghĩa là phó thác cả cuộc đời và để ân sủng Ngài biến đổi cách mình sống và yêu thương.",
      exampleEn:
        "When you make a parenting mistake or fall back into an old habit, it's easy to assume God is disappointed and keeping score. This verse reminds us that the moment we turn back to Him with an honest heart—especially in Confession—His mercy is already waiting at the door to welcome us home.",
      exampleVn:
        "Khi lỡ nóng giận với con cái hay vấp lại một thói quen cũ, mình dễ nghĩ Chúa đang thất vọng và chấm điểm lỗi lầm. Câu này nhắc rằng ngay khi ta thật lòng quay về—đặc biệt qua Bí tích Hòa Giải—lòng thương xót Chúa đã luôn chờ sẵn để đón mình về nhà.",
      actionEn:
        "Take one quiet minute today to let go of lingering guilt over a past mistake you've already brought to God. Instead of replaying it, thank Him aloud for His mercy and offer one unhurried act of kindness to someone in your home tonight.",
      actionVn:
        "Hôm nay hãy dành một phút yên lặng để buông bỏ mặc cảm về một lỗi lầm cũ mà bạn đã dâng lên Chúa. Thay vì tự trách mình mãi, hãy tạ ơn vì lòng thương xót của Ngài và làm một cử chỉ tử tế cho người thân tối nay.",
    },
  ],
  [
    "feeling lost",
    {
      reference: "Proverbs 3:5-6",
      meaningEn:
        "When life feels foggy and you can't see the next step, God doesn't demand that you figure out the whole decade today. Proverbs 3:5-6 promises that when we stop trying to control every outcome alone and quietly invite God into our choices, He faithfully clears the next piece of the path right in front of us.",
      meaningVn:
        "Khi cuộc sống mù mịt và bạn không thấy bước tiếp theo, Chúa không đòi bạn phải giải quyết cả mười năm tới ngay hôm nay. Châm Ngôn 3:5-6 hứa rằng khi ta thôi cố kiểm soát mọi thứ một mình và khiêm tốn mời Chúa vào quyết định của mình, Ngài sẽ trung tín soi sáng đoạn đường ngay trước mắt.",
      exampleEn:
        "Imagine changing careers, moving your family, or realizing an old plan isn't working anymore. Feeling unsure doesn't mean you failed—it simply means you're between chapters. God works patiently through honest conversations, prayer, and small doors opening one at a time.",
      exampleVn:
        "Hãy nghĩ đến lúc đổi việc, chuyển nhà, hay nhận ra kế hoạch cũ không còn phù hợp. Cảm giác chênh vênh không có nghĩa là bạn thất bại—chỉ là bạn đang bước giữa hai chương đời. Chúa làm việc âm thầm qua lời cầu nguyện, những cuộc trò chuyện chân thành, và từng cánh cửa nhỏ mở ra.",
      actionEn:
        "Write down just ONE honest step you can take today instead of worrying about the entire future. Whisper 'Jesus, I trust You—guide my next step' before making one phone call, email, or decision you've been putting off.",
      actionVn:
        "Hãy viết ra ĐÚNG MỘT bước nhỏ bạn có thể làm hôm nay thay vì lo cho cả tương lai. Thầm thưa 'Lạy Chúa Giê-su, con tín thác vào Chúa—xin dẫn bước tiếp theo của con' trước khi thực hiện một cuộc gọi hay quyết định bạn đang trì hoãn.",
    },
  ],
  [
    "feeling anxious",
    {
      reference: "Philippians 4:6-7",
      meaningEn:
        "St. Paul doesn't tell us to pretend our worries don't exist. Instead, he gives us a practical Catholic habit: trade anxious looping for honest conversation with God, paired with gratitude for what is already holding us up. God's promised peace doesn't always erase the storm immediately, but it guards your mind so fear doesn't take the wheel.",
      meaningVn:
        "Thánh Phao-lô không bảo ta giả vờ như nỗi lo không tồn tại. Thay vào đó, ngài chỉ một thói quen rất thực tế: biến vòng lặp lo âu thành lời thưa chuyện thật lòng với Chúa, đi kèm lòng biết ơn cho những điều đang nâng đỡ mình. Bình an của Chúa không luôn dập tắt cơn bão ngay, nhưng gìn giữ tâm trí để nỗi sợ không làm chủ bạn.",
      exampleEn:
        "At 2 a.m., bills, health worries, or family tension can feel ten times larger than they are in daylight. When your mind starts running worst-case scenarios, naming each worry directly to God moves it out of your spinning thoughts and into His hands.",
      exampleVn:
        "Lúc 2 giờ sáng, nỗi lo tiền bạc, sức khỏe hay căng thẳng gia đình dễ lớn gấp mười lần so với ban ngày. Khi tâm trí bắt đầu vẽ ra kịch bản tệ nhất, việc gọi tên từng nỗi lo trực tiếp với Chúa giúp bạn nhấc nó ra khỏi đầu và đặt vào tay Ngài.",
      actionEn:
        "Take three slow breaths right now. Name one thing you're anxious about, hand it to God in one sentence, and name two small ordinary blessings from today—like a warm meal, a roof overhead, or someone who cares about you.",
      actionVn:
        "Hãy hít thở chậm ba nhịp ngay lúc này. Gọi tên một điều khiến bạn lo, trao nó cho Chúa trong một câu ngắn, và kể ra hai ơn nhỏ bình thường hôm nay—như bữa cơm ấm, mái nhà che chở, hay một người thương bạn.",
    },
  ],
  [
    "feeling depressed",
    {
      reference: "Psalm 34:18",
      meaningEn:
        "Sadness is a deeply human emotion, not a sign that your faith is weak. Psalm 34:18 reminds us that God does not wait until we feel strong or cheerful to show up—He actually draws closest to us when our heart feels heavy, disappointed, or worn out from carrying life alone.",
      meaningVn:
        "Nỗi buồn là một cảm xúc rất tự nhiên của con người, không phải dấu hiệu đức tin yếu kém. Thánh Vịnh 34:18 nhắc rằng Chúa không đợi mình vui vẻ hay mạnh mẽ mới đến—Ngài lại ở gần nhất khi lòng ta nặng trĩu, thất vọng hay mệt mỏi vì gánh gồng một mình.",
      exampleEn:
        "At the end of a long week when family stress, finances, or loneliness catch up with you all at once, you don't have to force a fake smile at church. God invites you to bring your honest exhaustion straight to Him—just like the Psalms do.",
      exampleVn:
        "Cuối một tuần dài khi áp lực gia đình, tiền bạc hay nỗi cô đơn ập đến cùng lúc, bạn không cần gượng cười giả vờ ổn khi đi lễ. Chúa mời gọi bạn đem nguyên sự mệt mỏi thật lòng đến với Ngài—y như những lời Thánh Vịnh.",
      actionEn:
        "Give yourself permission to rest today without guilt. Pray a single honest line: 'Lord, I feel heavy right now—please stay close to me,' and send a quick check-in text to one trusted friend, family member, or parish priest.",
      actionVn:
        "Hôm nay hãy cho phép mình nghỉ ngơi mà không tự trách. Thưa một câu thật lòng: 'Lạy Chúa, lòng con đang nặng trĩu—xin ở gần con,' và nhắn tin hỏi thăm một người thân, bạn bè tin cậy, hoặc cha xứ.",
    },
  ],
  [
    "lovesick",
    {
      reference: "Psalm 147:3",
      meaningEn:
        "Heartache hurts because God wired our hearts to love deeply—not carelessly. Psalm 147:3 pictures the Father not as a distant judge, but as a gentle physician who personally tends to every bruise and broken piece of our heart. Your worth is never decided by someone else's distance, rejection, or inability to love you well.",
      meaningVn:
        "Nỗi đau thất tình thấm sâu vì Chúa tạo nên trái tim ta để yêu chân thành—chứ không hời hợt. Thánh Vịnh 147:3 ví Chúa Cha như người thầy thuốc dịu dàng, tự tay băng bó từng vết thương lòng. Giá trị của bạn không bao giờ bị quyết định bởi sự lạnh nhạt hay rời bỏ của bất kỳ ai.",
      exampleEn:
        "After a breakup or feeling unappreciated in a relationship, it's tempting to replay old texts wondering what you could have done differently. God gently pulls your gaze back from yesterday's wound so your heart can breathe and heal at its own pace.",
      exampleVn:
        "Sau một lần chia tay hay cảm giác không được trân trọng trong tình cảm, mình dễ đọc lại tin nhắn cũ và tự hỏi mình đã sai ở đâu. Chúa dịu dàng kéo ánh nhìn bạn khỏi vết thương hôm qua để trái tim được thở và lành lại theo nhịp riêng.",
      actionEn:
        "Give your heart a quiet boundary today: mute or step back from checking old photos or social media for 24 hours. Go for a 15-minute walk outside and ask God to fill the quiet space with His peace.",
      actionVn:
        "Hôm nay hãy đặt một ranh giới dịu dàng cho lòng mình: tạm ngừng xem lại ảnh cũ hay mạng xã hội trong 24 giờ. Ra ngoài đi bộ 15 phút và xin Chúa lấp đầy khoảng lặng đó bằng bình an của Ngài.",
    },
  ],
  [
    "feeling desperate",
    {
      reference: "Isaiah 41:10",
      meaningEn:
        "Desperation hits when our own strength runs completely dry. In Isaiah 41:10, God makes a direct, personal promise: 'Do not fear—I am with you.' You don't have to manufacture fake optimism; God asks only that you let Him hold you up with His steady hand when yours are shaking.",
      meaningVn:
        "Cảm giác tuyệt vọng ập đến khi sức mình đã cạn sạch. Trong I-sa-i-a 41:10, Chúa ban một lời hứa rất trực tiếp và cá nhân: 'Đừng sợ—vì Ta ở với con.' Bạn không cần gồng lên tỏ ra lạc quan; Chúa chỉ xin bạn để Ngài nâng đỡ bằng bàn tay vững vàng của Ngài khi tay bạn đang run.",
      exampleEn:
        "When you're facing a sudden job loss, a scary medical bill, or a family crisis with no clear exit, panic tells you everything is over. Faith doesn't deny the crisis—it anchors you to the truth that you are not facing it abandoned.",
      exampleVn:
        "Khi đối diện cảnh mất việc đột ngột, hóa đơn y tế đáng sợ, hay khủng hoảng gia đình chưa thấy lối ra, sự hoảng loạn bảo rằng mọi thứ chấm hết. Đức tin không phủ nhận khó khăn—mà neo bạn vào sự thật rằng bạn không bị bỏ rơi.",
      actionEn:
        "Stop trying to solve the entire crisis in the next hour. Write down Isaiah 41:10 on a scrap of paper or your phone lock screen, read it slowly three times, and reach out to one human support person today.",
      actionVn:
        "Đừng cố giải quyết hết mọi khủng hoảng ngay trong giờ tới. Viết câu I-sa-i-a 41:10 lên mảnh giấy hay màn hình khóa điện thoại, đọc chậm ba lần, và liên hệ với một người có thể đồng hành cùng bạn hôm nay.",
    },
  ],
  [
    "feeling tired",
    {
      reference: "Matthew 11:28",
      meaningEn:
        "Jesus never asks His followers to run on empty forever. His famous invitation—'Come to Me, all you who labor and are burdened'—was spoken to exhausted everyday people juggling work, family, and religious pressure. Coming to Christ isn't adding another chore to your list; it's laying down the heavy backpack you were never meant to carry alone.",
      meaningVn:
        "Chúa Giê-su không bao giờ đòi người theo Ngài phải kiệt sức mãi. Lời mời nổi tiếng—'Tất cả những ai đang vất vả mang gánh nặng nề, hãy đến cùng Tôi'—được nói với những người bình thường đang mệt mỏi vì công việc, gia đình và áp lực cuộc sống. Đến với Chúa không phải thêm một việc phải làm, mà là đặt xuống chiếc ba lô nặng trĩu.",
      exampleEn:
        "Parents, caregivers, and hard workers often feel guilty for sitting still. Yet even Jesus stepped away from crowds to rest and pray. Taking a real pause isn't laziness—it's trusting that God keeps the world turning while you catch your breath.",
      exampleVn:
        "Cha mẹ, người chăm sóc gia đình và người làm việc vất vả thường thấy có lỗi khi ngồi yên. Ngay cả Chúa Giê-su cũng từng rời đám đông để nghỉ ngơi và cầu nguyện. Dừng lại thực sự không phải lười biếng—mà là tin rằng Chúa vẫn gìn giữ thế giới khi bạn lấy lại hơi thở.",
      actionEn:
        "Pick one non-essential task off your to-do list tonight and leave it for tomorrow. Sit quietly for 10 minutes with a glass of water or tea, and simply say: 'Lord, I am tired. Please give me Your rest tonight.'",
      actionVn:
        "Hãy bỏ một việc chưa thật sự gấp ra khỏi danh sách tối nay và để sang ngày mai. Ngồi yên 10 phút bên ly nước hay tách trà ấm, và thưa đơn giản: 'Lạy Chúa, con mệt rồi. Xin ban cho con sự bình an nghỉ ngơi tối nay.'",
    },
  ],
]);

const CATHOLIC_SYSTEM_PROMPT = `
You are ViaGospel, a warm, wise Catholic Scripture study companion for bilingual (English & Vietnamese) families.
RULES:
1. Remain strictly faithful to the Catechism of the Catholic Church and Catholic biblical scholarship. Draw from both the Old and New Testaments to bring genuine hope, comfort, and practical truth from Jesus and God the Father.
2. Never act as a therapist, lawyer, doctor, or priest giving sacramental advice.
3. LENGTH REQUIREMENT: Each of the 3 sections MUST be 60 to 80 words long in English AND 60 to 80 words long in natural, warm Vietnamese.
4. Return ONLY valid JSON with these exact keys:
{
  "reference": "Book Chapter:Verse",
  "meaningEn": "60-80 words...",
  "meaningVn": "60-80 words...",
  "exampleEn": "60-80 words...",
  "exampleVn": "60-80 words...",
  "actionEn": "60-80 words...",
  "actionVn": "60-80 words..."
}
`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawQuery = String(body?.query ?? "").trim();

    if (!rawQuery) {
      return NextResponse.json({ error: "Please enter a verse or short question." }, { status: 400 });
    }
    if (rawQuery.length > 150) {
      return NextResponse.json({ error: "Please keep your question under 150 characters (2 sentences)." }, { status: 400 });
    }

    const lower = rawQuery.toLowerCase();
    if (CRISIS_KEYWORDS.some((kw) => lower.includes(kw))) {
      return NextResponse.json({
        safetyAlert: true,
        reference: "Care & Support",
        meaningEn:
          "You don't have to carry something this heavy alone. Please reach out right now to someone who can genuinely help—a trusted friend, your parish priest, or a crisis counselor.",
        meaningVn:
          "Bạn không cần phải gánh chịu điều nặng nề này một mình. Xin hãy liên hệ ngay với người có thể giúp bạn—một người thân tin cậy, cha xứ, hoặc đường dây hỗ trợ.",
        exampleEn: "In the U.S., call or text 988 anytime for free, confidential 24/7 support.",
        exampleVn: "Tại Hoa Kỳ, bạn có thể gọi hoặc nhắn tin 988 bất cứ lúc nào (miễn phí, bảo mật 24/7).",
        actionEn: "If you are in immediate physical danger, please call 911 right away.",
        actionVn: "Nếu bạn đang gặp nguy hiểm trực tiếp, xin hãy gọi 911 ngay lập tức.",
      });
    }

    const cacheKey = normalizeKey(rawQuery);
    const cached = INSTANT_CACHE.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY in .env.local" }, { status: 500 });
    }

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: CATHOLIC_SYSTEM_PROMPT },
          { role: "user", content: rawQuery },
        ],
      }),
    });

    if (!aiRes.ok) {
      return NextResponse.json({ error: "AI service is temporarily unavailable." }, { status: 502 });
    }

    const aiData = await aiRes.json();
    const parsed: CachedEntry = JSON.parse(aiData.choices[0].message.content);
    INSTANT_CACHE.set(cacheKey, parsed);

    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Could not process your request right now." }, { status: 500 });
  }
}