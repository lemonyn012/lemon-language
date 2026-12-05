/* Lemon Language catalog.
   Edit this file only when adding content. Pages read window.SITE_DATA.

   Required on every item:
     id, section, targetLanguage, level, title, description, link

   section: videos | listening | reading | speaking | writing | resources | exams
   targetLanguage: en | ja | ko | es | zh
   level: beginner | intermediate | advanced | all
     "all" is for exam overviews, which are not leveled lessons.

   Optional: type, date (YYYY-MM-DD), day, durationSec, descriptionI18n, exam
   link: use "待补充" until a real URL exists. Do not invent URLs.

   Morning readings are stored twice (section "reading" and section "speaking")
   via addMorning(), so each piece appears in both sections.
   Homepage 今日晨读 reads the reading copies only.
*/
(function () {
  var items = [];

  function copy(obj) {
    var out = {};
    var key;
    for (key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) out[key] = obj[key];
    }
    return out;
  }

  function add(item) {
    items.push(item);
  }

  function addMorning(base) {
    var sections = ["reading", "speaking"];
    var i;
    for (i = 0; i < sections.length; i++) {
      var item = copy(base);
      item.section = sections[i];
      item.id = base.id + "-" + sections[i];
      items.push(item);
    }
  }

  add({
    id: "ep01",
    section: "videos",
    targetLanguage: "en",
    level: "beginner",
    title: "Business English: How to Talk About Money at Work",
    description: "60 秒商务英语，内容包括薪水、预算、收入与利润、现金流和投资回报率。",
    link: "待补充",
    type: "video",
    durationSec: 60,
    descriptionI18n: {
      "zh-Hans": "60 秒商务英语，内容包括薪水、预算、收入与利润、现金流和投资回报率。",
      "zh-Hant": "60 秒商務英語，內容包括薪水、預算、收入與利潤、現金流和投資報酬率。",
      en: "A 60-second Business English video covering salary, budget, revenue versus profit, cash flow, and ROI.",
      ja: "給与、予算、収益と利益、キャッシュフロー、ROI を扱う 60 秒のビジネス英語。",
      ko: "급여, 예산, 수익과 이익, 현금 흐름, ROI를 다루는 60초 비즈니스 영어.",
      es: "Inglés de negocios en 60 segundos: salario, presupuesto, ingresos y beneficio, flujo de caja y ROI."
    }
  });

  add({
    id: "ep02",
    section: "videos",
    targetLanguage: "en",
    level: "beginner",
    title: "Salary vs Wage vs Income | Business English in 60 Seconds",
    description: "60 秒辨析 salary、wage 与 income。",
    link: "待补充",
    type: "video",
    durationSec: 60,
    descriptionI18n: {
      "zh-Hans": "60 秒辨析 salary、wage 与 income。",
      "zh-Hant": "60 秒辨析 salary、wage 與 income。",
      en: "Salary, wage, and income, compared in 60 seconds of Business English.",
      ja: "salary、wage、income の違いを 60 秒で整理するビジネス英語。",
      ko: "salary, wage, income의 차이를 60초 비즈니스 영어로 정리합니다.",
      es: "Salary, wage e income, comparados en 60 segundos de inglés de negocios."
    }
  });

  add({
    id: "cao-zhi",
    section: "videos",
    targetLanguage: "en",
    level: "intermediate",
    title: "曹植 Cao Zhi",
    description: "曹植的英语介绍。",
    link: "待补充",
    type: "video",
    descriptionI18n: {
      "zh-Hans": "曹植的英语介绍。",
      "zh-Hant": "曹植的英語介紹。",
      en: "An English-language introduction to Cao Zhi (曹植).",
      ja: "曹植（Cao Zhi）の英語紹介。",
      ko: "조식(曹植, Cao Zhi)을 소개하는 영어 영상.",
      es: "Una introducción en inglés a Cao Zhi (曹植)."
    }
  });

  addMorning({
    id: "mr-d1",
    targetLanguage: "en",
    level: "beginner",
    title: "Salary vs Wage vs Income",
    description: "晨读：salary、wage 与 income。",
    link: "待补充",
    type: "晨读",
    date: "2026-11-30",
    day: 1,
    descriptionI18n: {
      "zh-Hans": "晨读：salary、wage 与 income。",
      "zh-Hant": "晨讀：salary、wage 與 income。",
      en: "Morning reading: salary, wage, and income.",
      ja: "朝の音読：salary、wage、income。",
      ko: "아침 읽기: salary, wage, income.",
      es: "Lectura de la mañana: salary, wage e income."
    }
  });

  addMorning({
    id: "mr-d2",
    targetLanguage: "en",
    level: "beginner",
    title: "Revenue vs Profit vs Cash Flow",
    description: "晨读：revenue、profit 与 cash flow。",
    link: "待补充",
    type: "晨读",
    date: "2026-12-01",
    day: 2,
    descriptionI18n: {
      "zh-Hans": "晨读：revenue、profit 与 cash flow。",
      "zh-Hant": "晨讀：revenue、profit 與 cash flow。",
      en: "Morning reading: revenue, profit, and cash flow.",
      ja: "朝の音読：revenue、profit、cash flow。",
      ko: "아침 읽기: revenue, profit, cash flow.",
      es: "Lectura de la mañana: revenue, profit y cash flow."
    }
  });

  addMorning({
    id: "mr-d3",
    targetLanguage: "en",
    level: "beginner",
    title: "Feedback: Learn at the Speed You Get Corrected",
    description: "晨读：以被纠正的速度来学习（Feedback）。",
    link: "待补充",
    type: "晨读",
    date: "2026-12-02",
    day: 3,
    descriptionI18n: {
      "zh-Hans": "晨读：以被纠正的速度来学习（Feedback）。",
      "zh-Hant": "晨讀：以被糾正的速度來學習（Feedback）。",
      en: "Morning reading: feedback, and learning at the speed you are corrected.",
      ja: "朝の音読：訂正される速さで学ぶ（Feedback）。",
      ko: "아침 읽기: 교정받는 속도로 배우기 (Feedback).",
      es: "Lectura de la mañana: feedback, aprender al ritmo al que te corrigen."
    }
  });

  addMorning({
    id: "mr-d4",
    targetLanguage: "en",
    level: "beginner",
    title: "Wallet vs Exchange",
    description: "晨读：wallet 与 exchange。",
    link: "待补充",
    type: "晨读",
    date: "2026-12-03",
    day: 4,
    descriptionI18n: {
      "zh-Hans": "晨读：wallet 与 exchange。",
      "zh-Hant": "晨讀：wallet 與 exchange。",
      en: "Morning reading: wallet and exchange.",
      ja: "朝の音読：wallet と exchange。",
      ko: "아침 읽기: wallet과 exchange.",
      es: "Lectura de la mañana: wallet y exchange."
    }
  });

  addMorning({
    id: "mr-d5",
    targetLanguage: "en",
    level: "beginner",
    title: "Verification Code",
    description: "晨读：verification code。",
    link: "待补充",
    type: "晨读",
    date: "2026-12-04",
    day: 5,
    descriptionI18n: {
      "zh-Hans": "晨读：verification code。",
      "zh-Hant": "晨讀：verification code。",
      en: "Morning reading: verification code.",
      ja: "朝の音読：verification code。",
      ko: "아침 읽기: verification code.",
      es: "Lectura de la mañana: verification code."
    }
  });

  addMorning({
    id: "mr-d6",
    targetLanguage: "en",
    level: "beginner",
    title: "Community College",
    description: "晨读：community college。",
    link: "待补充",
    type: "晨读",
    date: "2026-12-05",
    day: 6,
    descriptionI18n: {
      "zh-Hans": "晨读：community college。",
      "zh-Hant": "晨讀：community college。",
      en: "Morning reading: community college.",
      ja: "朝の音読：community college。",
      ko: "아침 읽기: community college.",
      es: "Lectura de la mañana: community college."
    }
  });

  add({
    id: "ielts",
    section: "exams",
    targetLanguage: "en",
    level: "all",
    title: "IELTS",
    description: "国际英语语言测试系统，考查听力、阅读、写作和口语，分为学术类和培训类。本页只做介绍，不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "国际英语语言测试系统，考查听力、阅读、写作和口语，分为学术类和培训类。本页只做介绍，不提供考期或费用。",
      "zh-Hant": "國際英語語言測試系統，考查聽力、閱讀、寫作和口語，分為學術類和培訓類。本頁只做介紹，不提供考期或費用。",
      en: "The International English Language Testing System. It tests listening, reading, writing, and speaking, in Academic and General Training. This page is an introduction only: no dates or fees.",
      ja: "国際英語力テスト（IELTS）。リスニング、リーディング、ライティング、スピーキングを、アカデミックとジェネラル・トレーニングの2種類で測ります。このページは紹介のみで、試験日や料金は載せていません。",
      ko: "국제 영어 능력 시험 IELTS입니다. 듣기, 읽기, 쓰기, 말하기를 평가하며 Academic과 General Training이 있습니다. 이 페이지는 소개만 하며 시험일과 응시료는 적지 않습니다.",
      es: "El International English Language Testing System. Evalúa comprensión auditiva, lectura, escritura y expresión oral, en modalidad Academic y General Training. Esta página solo presenta el examen: no hay fechas ni precios."
    }
  });

  add({
    id: "toefl",
    section: "exams",
    targetLanguage: "en",
    level: "all",
    title: "TOEFL",
    description: "托福，由 ETS 举办，常见形式是 iBT，考查学术英语的阅读、听力、口语和写作。本页不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "托福，由 ETS 举办，常见形式是 iBT，考查学术英语的阅读、听力、口语和写作。本页不提供考期或费用。",
      "zh-Hant": "托福，由 ETS 舉辦，常見形式是 iBT，考查學術英語的閱讀、聽力、口語和寫作。本頁不提供考期或費用。",
      en: "TOEFL, from ETS. The common form is the iBT, which tests academic reading, listening, speaking, and writing. No dates or fees on this page.",
      ja: "ETS が実施する TOEFL。一般的な iBT は学術英語のリーディング、リスニング、スピーキング、ライティングを測ります。試験日と料金は載せていません。",
      ko: "ETS의 TOEFL입니다. 흔히 보는 iBT는 학술 영어 읽기, 듣기, 말하기, 쓰기를 평가합니다. 시험일과 응시료는 적지 않습니다.",
      es: "TOEFL, de ETS. La forma habitual es el iBT, que evalúa lectura, comprensión auditiva, expresión oral y escritura académicas. Sin fechas ni precios."
    }
  });

  add({
    id: "jlpt",
    section: "exams",
    targetLanguage: "ja",
    level: "all",
    title: "JLPT",
    description: "日本语能力测试，等级从 N5 到 N1，考查语言文字知识、阅读和听力。本页不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "日本语能力测试，等级从 N5 到 N1，考查语言文字知识、阅读和听力。本页不提供考期或费用。",
      "zh-Hant": "日本語能力測試，等級從 N5 到 N1，考查語言文字知識、閱讀和聽力。本頁不提供考期或費用。",
      en: "The Japanese-Language Proficiency Test. Levels run from N5 to N1 and cover language knowledge, reading, and listening. No dates or fees on this page.",
      ja: "日本語能力試験。N5 から N1 まであり、言語知識、読解、聴解を測ります。試験日と料金は載せていません。",
      ko: "일본어능력시험. N5부터 N1까지 있으며 언어 지식, 독해, 청해를 평가합니다. 시험일과 응시료는 적지 않습니다.",
      es: "El Japanese-Language Proficiency Test. Los niveles van de N5 a N1 y cubren conocimiento de la lengua, lectura y comprensión auditiva. Sin fechas ni precios."
    }
  });

  add({
    id: "topik",
    section: "exams",
    targetLanguage: "ko",
    level: "all",
    title: "TOPIK",
    description: "韩国语能力考试。TOPIK I 对应初级（1–2 级），考查听力与阅读；TOPIK II 对应中高级（3–6 级），考查听力、阅读和写作。本页不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "韩国语能力考试。TOPIK I 对应初级（1–2 级），考查听力与阅读；TOPIK II 对应中高级（3–6 级），考查听力、阅读和写作。本页不提供考期或费用。",
      "zh-Hant": "韓國語能力考試。TOPIK I 對應初級（1–2 級），考查聽力與閱讀；TOPIK II 對應中高級（3–6 級），考查聽力、閱讀和寫作。本頁不提供考期或費用。",
      en: "The Test of Proficiency in Korean. TOPIK I (levels 1–2) tests listening and reading. TOPIK II (levels 3–6) tests listening, reading, and writing. No dates or fees on this page.",
      ja: "韓国語能力試験。TOPIK I（1–2級）はリスニングとリーディング、TOPIK II（3–6級）はリスニング、リーディング、ライティングです。試験日と料金は載せていません。",
      ko: "한국어능력시험. TOPIK I(1–2급)은 듣기와 읽기, TOPIK II(3–6급)은 듣기, 읽기, 쓰기입니다. 시험일과 응시료는 적지 않습니다.",
      es: "El Test of Proficiency in Korean. TOPIK I (niveles 1–2) evalúa audio y lectura. TOPIK II (niveles 3–6) evalúa audio, lectura y escritura. Sin fechas ni precios."
    }
  });

  add({
    id: "dele",
    section: "exams",
    targetLanguage: "es",
    level: "all",
    title: "DELE",
    description: "西班牙语作为外语的官方文凭，由塞万提斯学院组织，等级为 A1、A2、B1、B2、C1、C2。本页不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "西班牙语作为外语的官方文凭，由塞万提斯学院组织，等级为 A1、A2、B1、B2、C1、C2。本页不提供考期或费用。",
      "zh-Hant": "西班牙語作為外語的官方文憑，由塞萬提斯學院組織，等級為 A1、A2、B1、B2、C1、C2。本頁不提供考期或費用。",
      en: "Official diplomas of Spanish as a foreign language, organized by Instituto Cervantes, at levels A1, A2, B1, B2, C1, and C2. No dates or fees on this page.",
      ja: "外国語としてのスペイン語の公式資格で、セルバンテス文化センターが実施します。レベルは A1、A2、B1、B2、C1、C2 です。試験日と料金は載せていません。",
      ko: "외국어로서의 스페인어 공식 자격으로, 세르반테스 문화원이 시행합니다. 등급은 A1, A2, B1, B2, C1, C2입니다. 시험일과 응시료는 적지 않습니다.",
      es: "Diplomas oficiales de español como lengua extranjera, organizados por el Instituto Cervantes, en los niveles A1, A2, B1, B2, C1 y C2. Sin fechas ni precios."
    }
  });

  add({
    id: "hsk",
    section: "exams",
    targetLanguage: "zh",
    level: "all",
    title: "HSK",
    description: "汉语水平考试，面向母语非汉语者，常见等级为 HSK 1 级到 6 级。本页不提供考期或费用。",
    link: "待补充",
    type: "exam",
    descriptionI18n: {
      "zh-Hans": "汉语水平考试，面向母语非汉语者，常见等级为 HSK 1 级到 6 级。本页不提供考期或费用。",
      "zh-Hant": "漢語水平考試，面向母語非漢語者，常見等級為 HSK 1 級到 6 級。本頁不提供考期或費用。",
      en: "The Chinese Proficiency Test for non-native speakers. The familiar scale is HSK levels 1 through 6. No dates or fees on this page.",
      ja: "中国語を母語としない人向けの中国語検定（汉语水平考试）。よく知られているのは HSK 1 級から 6 級です。試験日と料金は載せていません。",
      ko: "중국어가 모국어가 아닌 사람을 위한 중국어 수준 시험. 널리 쓰이는 등급은 HSK 1급부터 6급입니다. 시험일과 응시료는 적지 않습니다.",
      es: "El examen de competencia en chino para hablantes no nativos. La escala habitual es HSK 1 a 6. Sin fechas ni precios."
    }
  });

  window.SITE_DATA = items;
})();
