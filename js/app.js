/* Lemon Language UI. Classic script: reads window.SITE_DATA and window.I18N.
   Prefers /api/content when available; falls back to js/data.js seed.
   Interface language is stored in localStorage.
*/
(function () {
  var STORAGE_KEY = "lemon-ui-lang";
  var DEFAULT_LANG = "zh-Hans";
  var FEATURED_MORNING_DATE = "2026-12-05";
  var LANGS = ["zh-Hans", "zh-Hant", "en", "ja", "ko", "es"];
  var LANG_LABELS = {
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
    en: "English",
    ja: "日本語",
    ko: "한국어",
    es: "Español"
  };
  var HTML_LANG = {
    "zh-Hans": "zh-Hans",
    "zh-Hant": "zh-Hant",
    en: "en",
    ja: "ja",
    ko: "ko",
    es: "es"
  };
  var LEARN = [
    { id: "all", key: "filter.all" },
    { id: "en", key: "learn.en" },
    { id: "ja", key: "learn.ja" },
    { id: "ko", key: "learn.ko" },
    { id: "es", key: "learn.es" },
    { id: "zh", key: "learn.zh" }
  ];
  var LEVELS = [
    { id: "all", key: "filter.all" },
    { id: "beginner", key: "level.beginner" },
    { id: "intermediate", key: "level.intermediate" },
    { id: "advanced", key: "level.advanced" }
  ];
  var NAV = [
    { page: "home", key: "nav.home", href: "index.html" },
    { page: "videos", key: "nav.videos", href: "videos.html" },
    { page: "listening", key: "nav.listening", href: "listening.html" },
    { page: "reading", key: "nav.reading", href: "reading.html" },
    { page: "speaking", key: "nav.speaking", href: "speaking.html" },
    { page: "writing", key: "nav.writing", href: "writing.html" },
    { page: "exams", key: "nav.exams", href: "exams.html" },
    { page: "resources", key: "nav.resources", href: "resources.html" }
  ];
  var PAGE_FILE = {
    home: "index.html",
    videos: "videos.html",
    listening: "listening.html",
    reading: "reading.html",
    speaking: "speaking.html",
    writing: "writing.html",
    exams: "exams.html",
    resources: "resources.html",
    privacy: "privacy.html",
    terms: "terms.html",
    contact: "contact.html"
  };
  var EXAM_GROUPS = [
    { lang: "en", key: "group.en" },
    { lang: "ja", key: "group.ja" },
    { lang: "ko", key: "group.ko" },
    { lang: "es", key: "group.es" },
    { lang: "zh", key: "group.zh" }
  ];
  var HOME_LANGS = [
    { id: "en", label: "English", flag: "🇬🇧" },
    { id: "ja", label: "日本語", flag: "🇯🇵" },
    { id: "ko", label: "한국어", flag: "🇰🇷" },
    { id: "es", label: "Español", flag: "🇪🇸" },
    { id: "zh", label: "中文", flag: "🇨🇳" }
  ];
  var EXAM_BAR = ["ielts", "toefl", "jlpt", "topik", "dele", "hsk"];
  var CATALOG_PAGES = {
    videos: "videos",
    listening: "listening",
    reading: "reading",
    speaking: "speaking",
    writing: "writing",
    resources: "resources"
  };

  var state = {
    menuOpen: false,
    searchOpen: false,
    searchQuery: "",
    quizOpen: false,
    openExam: null
  };

  function items() {
    return Array.isArray(window.SITE_DATA) ? window.SITE_DATA : [];
  }

  function getLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && window.I18N && window.I18N[saved]) return saved;
    } catch (err) {}
    return DEFAULT_LANG;
  }

  function t(key) {
    var lang = getLang();
    var dict = (window.I18N && window.I18N[lang]) || {};
    if (dict[key] != null && dict[key] !== "") return dict[key];
    var fallback = (window.I18N && window.I18N[DEFAULT_LANG]) || {};
    if (fallback[key] != null) return fallback[key];
    return key;
  }

  function e(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fill(key, n) {
    return t(key).replace("{n}", String(n));
  }

  function pageId() {
    var app = document.getElementById("app");
    return (app && app.getAttribute("data-page")) || "home";
  }

  function params() {
    var search = new URLSearchParams(location.search);
    return {
      lang: search.get("lang") || "all",
      level: search.get("level") || "all"
    };
  }

  function describe(item) {
    var lang = getLang();
    if (item.descriptionI18n && item.descriptionI18n[lang]) return item.descriptionI18n[lang];
    return item.description || "";
  }

  function isPending(link) {
    return !link || link === "待补充";
  }

  function learnLabel(id) {
    var i;
    for (i = 0; i < LEARN.length; i++) {
      if (LEARN[i].id === id) return t(LEARN[i].key);
    }
    return id || "";
  }

  function levelLabel(id) {
    var i;
    for (i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return t(LEVELS[i].key);
    }
    return id || "";
  }

  function sectionLabel(section) {
    var i;
    for (i = 0; i < NAV.length; i++) {
      if (NAV[i].page === section) return t(NAV[i].key);
    }
    return section || "";
  }

  function inSection(item, section) {
    return item && item.section === section;
  }

  function matchLang(item, lang) {
    if (!lang || lang === "all") return true;
    return item.targetLanguage === lang;
  }

  function matchLevel(item, level) {
    if (!level || level === "all") return true;
    return item.level === level;
  }

  function byDateDesc(a, b) {
    var da = a.date || "";
    var db = b.date || "";
    if (da === db) return 0;
    return da < db ? 1 : -1;
  }

  function morningReadings() {
    return items().filter(function (item) {
      return item.section === "reading" && (item.type === "晨读" || item.date);
    }).sort(byDateDesc);
  }

  function iconSearch() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6"></circle><path d="M16 16l5 5"></path></svg>';
  }

  function iconMenu(open) {
    if (open) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';
  }

  function iconBook() {
    return '<svg class="chip-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H20v16H8.5A3.5 3.5 0 0 0 5 21.5z"></path><path d="M5 5.5V21"></path></svg>';
  }

  function iconHeadset() {
    return '<svg class="chip-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 13a8 8 0 0 1 16 0"></path><path d="M4 13v5a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2z"></path><path d="M20 13v5a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2z"></path></svg>';
  }

  function iconBadge() {
    return '<svg class="chip-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="6"></circle><path d="M9 14.5L8 21l4-2 4 2-1-6.5"></path></svg>';
  }

  function decor() {
    return '' +
      '<div class="decor" aria-hidden="true">' +
        '<span class="d-lemon lemon-a"></span>' +
        '<span class="d-lemon lemon-b"></span>' +
        '<span class="d-lemon lemon-c"></span>' +
        '<span class="d-lemon lemon-d"></span>' +
        '<span class="d-flower flower-a"></span>' +
        '<span class="d-flower flower-b"></span>' +
        '<span class="d-flower flower-c"></span>' +
        '<span class="d-flower flower-d"></span>' +
        '<span class="d-slice slice-a"></span>' +
        '<span class="d-slice slice-b"></span>' +
      '</div>';
  }

  function navLinks(current) {
    return NAV.map(function (item) {
      var active = item.page === current ? ' class="is-active" aria-current="page"' : "";
      return '<a href="' + item.href + '"' + active + '>' + e(t(item.key)) + "</a>";
    }).join("");
  }

  function langButtons() {
    return LANGS.map(function (code) {
      var active = code === getLang() ? " is-active" : "";
      var pressed = code === getLang() ? "true" : "false";
      return '<button type="button" class="' + active.trim() + '" data-set-lang="' + code + '" aria-pressed="' + pressed + '">' + e(LANG_LABELS[code]) + "</button>";
    }).join("");
  }

  function header(current) {
    var menuLabel = state.menuOpen ? t("a11y.closeMenu") : t("a11y.menu");
    return '' +
      '<a class="skip" href="#main">' + e(t("a11y.skip")) + "</a>" +
      '<header class="site-header">' +
        '<div class="header-bar">' +
          '<a class="logo" href="index.html"><img src="assets/lemon-mark.svg" alt="" width="42" height="42"><span>Lemon Language</span></a>' +
          '<nav class="primary-nav" aria-label="main">' + navLinks(current) + "</nav>" +
          '<div class="lang-switch" role="group" aria-label="' + e(t("a11y.lang")) + '">' + langButtons() + "</div>" +
          '<button type="button" class="icon-btn search-btn" data-action="search" aria-label="' + e(t("a11y.search")) + '">' + iconSearch() + "</button>" +
          '<button type="button" class="icon-btn menu-btn" data-action="menu" aria-expanded="' + (state.menuOpen ? "true" : "false") + '" aria-label="' + e(menuLabel) + '">' + iconMenu(state.menuOpen) + "</button>" +
          '<div class="mobile-panel' + (state.menuOpen ? " is-open" : "") + '">' +
            '<nav class="primary-nav">' + navLinks(current) + "</nav>" +
            '<div class="lang-switch" role="group" aria-label="' + e(t("a11y.lang")) + '">' + langButtons() + "</div>" +
          "</div>" +
        "</div>" +
      "</header>";
  }

  function footer() {
    return '' +
      '<footer class="site-footer">' +
        "<p>© 2026 Lemon Language · " + e(t("hero.slogan")) + " · " +
          '<a href="privacy.html">' + e(t("footer.privacy")) + "</a> · " +
          '<a href="terms.html">' + e(t("footer.terms")) + "</a> · " +
          '<a href="contact.html">' + e(t("footer.contact")) + "</a> · " +
          e(t("footer.icp")) +
        "</p>" +
      "</footer>";
  }

  function metaLine(item) {
    var parts = [];
    if (item.targetLanguage) parts.push(learnLabel(item.targetLanguage));
    if (item.level && item.level !== "all") parts.push(levelLabel(item.level));
    if (item.type === "晨读") parts.push(t("card.morning"));
    if (typeof item.durationSec === "number") parts.push(fill("card.seconds", item.durationSec));
    if (item.date) parts.push(item.date);
    return parts.join(" · ");
  }

  function linkLine(item) {
    if (isPending(item.link)) return '<p class="pending">' + e(t("card.pending")) + "</p>";
    return '<p class="pending"><a class="out-link" href="' + e(item.link) + '">' + e(item.link) + "</a></p>";
  }

  function videoCard(item, linked) {
    var thumb = item.id ? ' data-thumb="' + e(item.id) + '"' : "";
    var inner = '' +
      '<div class="thumb"' + thumb + '><span class="play" aria-hidden="true"></span></div>' +
      "<h3>" + e(item.title || "") + "</h3>" +
      '<p class="meta">' + e(metaLine(item)) + "</p>";
    if (linked) {
      var href = (PAGE_FILE[item.section] || "index.html") + "#item-" + encodeURIComponent(item.id);
      return '<a class="card" href="' + href + '">' + inner + "</a>";
    }
    return '<article class="card" id="item-' + e(item.id) + '">' + inner +
      '<p class="desc">' + e(describe(item)) + "</p>" +
      linkLine(item) +
      "</article>";
  }

  function textCard(item) {
    var kicker = "";
    if (item.day) kicker = '<p class="kicker">' + e(fill("meta.day", item.day)) + "</p>";
    return '<article class="card" id="item-' + e(item.id) + '">' +
      kicker +
      "<h3>" + e(item.title || "") + "</h3>" +
      '<p class="meta">' + e(metaLine(item)) + "</p>" +
      '<p class="desc">' + e(describe(item)) + "</p>" +
      linkLine(item) +
      "</article>";
  }

  function emptyState() {
    return '<div class="empty"><h2>' + e(t("empty.title")) + "</h2><p>" + e(t("empty.body")) + "</p></div>";
  }

  function filters(query) {
    var langPills = LEARN.map(function (item) {
      var active = query.lang === item.id ? " is-active" : "";
      return '<button type="button" class="pill' + active + '" data-filter-lang="' + item.id + '" data-focus-key="lang-' + item.id + '">' + e(t(item.key)) + "</button>";
    }).join("");
    var levelPills = LEVELS.map(function (item) {
      var active = query.level === item.id ? " is-active" : "";
      return '<button type="button" class="pill' + active + '" data-filter-level="' + item.id + '" data-focus-key="level-' + item.id + '">' + e(t(item.key)) + "</button>";
    }).join("");
    return '' +
      '<div class="filters">' +
        '<div class="filter-row"><span class="filter-label">' + e(t("filter.language")) + "</span>" + langPills + "</div>" +
        '<div class="filter-row"><span class="filter-label">' + e(t("filter.level")) + "</span>" + levelPills + "</div>" +
      "</div>";
  }

  function homeLangCards() {
    return HOME_LANGS.map(function (item) {
      return '<a class="lang-card" href="videos.html?lang=' + item.id + '"><span class="flag" aria-hidden="true">' + item.flag + "</span><span>" + e(item.label) + "</span></a>";
    }).join("");
  }

  function examById(id) {
    var list = items();
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].id === id && list[i].section === "exams") return list[i];
    }
    return null;
  }

  function examBar() {
    var pills = EXAM_BAR.map(function (id) {
      var exam = examById(id);
      var label = exam ? exam.title : id.toUpperCase();
      return '<a class="exam-pill" href="exams.html#exam-' + e(id) + '">' + e(label) + "</a>";
    }).join("");
    return '<div class="exam-bar"><span class="exam-label">' + e(t("home.exams")) + "</span>" + pills + "</div>";
  }

  function homeMorning() {
    var list = morningReadings();
    if (!list.length) {
      return '<section class="block-gap"><div class="section-head"><h2>' + e(t("home.morning")) + "</h2></div>" + emptyState() + "</section>";
    }
    var featured = list[0];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].date === FEATURED_MORNING_DATE) featured = list[i];
    }
    var recent = list.filter(function (item) { return item.id !== featured.id; });
    var badge = featured.date === FEATURED_MORNING_DATE
      ? '<span class="today-badge">' + e(t("home.today")) + "</span>"
      : "";
    var shortDate = featured.date ? featured.date.slice(5) : "";
    var year = featured.date ? featured.date.slice(0, 4) : "";
    var featureHref = "reading.html#item-" + encodeURIComponent(featured.id);
    var feature = '' +
      '<a class="morning-feature" href="' + featureHref + '">' +
        '<div class="date-plate">' + badge + "<strong>" + e(shortDate) + "</strong><span>" + e(year) + "</span></div>" +
        '<div class="morning-copy">' +
          '<p class="kicker">' + e(featured.day ? fill("meta.day", featured.day) : t("card.morning")) + "</p>" +
          "<h3>" + e(featured.title || "") + "</h3>" +
          '<p class="desc">' + e(describe(featured)) + "</p>" +
          '<p class="meta">' + e(metaLine(featured)) + "</p>" +
        "</div>" +
      "</a>";
    var minis = recent.map(function (item) {
      var href = "reading.html#item-" + encodeURIComponent(item.id);
      return '<a class="mini" href="' + href + '">' +
        '<span class="mini-day">' + e(item.day ? fill("meta.day", item.day) : t("card.morning")) + "</span>" +
        '<span class="mini-date">' + e(item.date || "") + "</span>" +
        "<strong>" + e(item.title || "") + "</strong>" +
      "</a>";
    }).join("");
    var recentBlock = recent.length
      ? '<h3 class="recent-label">' + e(t("home.recent")) + "</h3>" + '<div class="mini-grid">' + minis + "</div>"
      : "";
    return '' +
      '<section class="block-gap">' +
        '<div class="section-head"><h2>' + e(t("home.morning")) + "</h2><p>" + e(t("home.morningHint")) + "</p></div>" +
        feature + recentBlock +
      "</section>";
  }

  function homePage() {
    var videos = items().filter(function (item) { return inSection(item, "videos"); });
    var videoHtml = videos.length
      ? '<div class="card-grid">' + videos.map(function (item) { return videoCard(item, true); }).join("") + "</div>"
      : emptyState();
    return '' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          "<h1>Lemon Language</h1>" +
          '<p class="slogan">' + e(t("hero.slogan")) + "</p>" +
          '<p class="lead">' + e(t("hero.lead")) + "</p>" +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="videos.html">' + e(t("hero.start")) + " →</a>" +
            '<button type="button" class="btn btn-ghost" data-action="quiz">' + e(t("hero.quiz")) + "</button>" +
          "</div>" +
          '<ul class="chips">' +
            "<li>" + iconBook() + e(t("chip.bite")) + "</li>" +
            "<li>" + iconHeadset() + e(t("chip.listen")) + "</li>" +
            "<li>" + iconBadge() + e(t("chip.exam")) + "</li>" +
          "</ul>" +
        "</div>" +
        '<div class="hero-art"><img src="assets/hero-lemon.svg" alt=""></div>' +
      "</section>" +
      '<div class="sheet">' +
        "<section>" +
          '<div class="section-head"><h2>' + e(t("home.choose")) + "</h2><p>" + e(t("home.chooseHint")) + " →</p></div>" +
          '<div class="lang-grid">' + homeLangCards() + "</div>" +
        "</section>" +
        '<section class="block-gap">' +
          '<div class="section-head"><h2>' + e(t("home.featured")) + '</h2><a class="section-link" href="videos.html">' + e(t("home.viewAll")) + " →</a></div>" +
          videoHtml +
        "</section>" +
        homeMorning() +
        examBar() +
      "</div>";
  }

  function catalogPage(section) {
    var query = params();
    var list = items().filter(function (item) {
      return inSection(item, section) && matchLang(item, query.lang) && matchLevel(item, query.level);
    });
    var cards = list.map(function (item) {
      if (section === "videos") return videoCard(item, false);
      return textCard(item);
    }).join("");
    var titleKey = "nav." + section;
    return '' +
      '<div class="page-intro"><h1>' + e(t(titleKey)) + "</h1><p class=\"lead\">" + e(t("page." + section + ".lead")) + "</p></div>" +
      filters(query) +
      '<div class="catalog">' + (list.length ? '<div class="card-grid">' + cards + "</div>" : emptyState()) + "</div>";
  }

  function relatedPrep(exam) {
    return items().filter(function (item) {
      return item !== exam && item.exam === exam.id;
    });
  }

  function examsPage() {
    var groups = EXAM_GROUPS.map(function (group) {
      var cards = items().filter(function (item) {
        return item.section === "exams" && item.targetLanguage === group.lang;
      }).map(function (exam) {
        var open = state.openExam === exam.id;
        var related = relatedPrep(exam);
        var relatedHtml = related.length
          ? "<ul>" + related.map(function (item) {
              return "<li>" + e(item.title || "") + "</li>";
            }).join("") + "</ul>"
          : "<p>" + e(t("exams.prepEmpty")) + "</p>";
        var prep = open ? '<div class="prep">' + relatedHtml + "</div>" : "";
        return '' +
          '<article class="exam-card" id="exam-' + e(exam.id) + '">' +
            "<h3>" + e(exam.title || "") + "</h3>" +
            '<p class="desc">' + e(describe(exam)) + "</p>" +
            '<button type="button" class="btn btn-primary" data-exam="' + e(exam.id) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
              e(open ? t("exams.hide") : t("exams.enter")) +
            "</button>" +
            prep +
          "</article>";
      }).join("");
      if (!cards) cards = emptyState();
      return '<section class="exam-group"><h2>' + e(t(group.key)) + "</h2>" + '<div class="exam-grid">' + cards + "</div></section>";
    }).join("");
    return '' +
      '<div class="page-intro"><h1>' + e(t("nav.exams")) + "</h1><p class=\"lead\">" + e(t("page.exams.lead")) + "</p></div>" +
      '<div class="exam-groups">' + groups + "</div>";
  }

  function legalPage(kind) {
    return '' +
      '<div class="prose-wrap"><article class="prose">' +
        "<h1>" + e(t(kind + ".title")) + "</h1>" +
        "<p>" + e(t(kind + ".p1")) + "</p>" +
        "<p>" + e(t(kind + ".p2")) + "</p>" +
        (t(kind + ".p3") !== kind + ".p3" ? "<p>" + e(t(kind + ".p3")) + "</p>" : "") +
      "</article></div>";
  }

  function notFoundPage() {
    return '' +
      '<div class="prose-wrap"><article class="prose">' +
        "<h1>" + e(t("notfound.title")) + "</h1>" +
        "<p>" + e(t("notfound.body")) + "</p>" +
        '<p><a class="btn btn-primary" href="index.html">' + e(t("notfound.home")) + "</a></p>" +
      "</article></div>";
  }

  function mainContent(current) {
    if (current === "home") return homePage();
    if (CATALOG_PAGES[current]) return catalogPage(CATALOG_PAGES[current]);
    if (current === "exams") return examsPage();
    if (current === "privacy" || current === "terms" || current === "contact") return legalPage(current);
    return notFoundPage();
  }

  function searchResultHtml(query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return "";
    var found = items().filter(function (item) {
      return String(item.title || "").toLowerCase().indexOf(q) !== -1;
    });
    if (!found.length) return '<p class="pending">' + e(t("search.empty")) + "</p>";
    return "<ul class=\"search-results\">" + found.map(function (item) {
      var file = PAGE_FILE[item.section] || "index.html";
      var href = file + "#item-" + encodeURIComponent(item.id);
      if (item.section === "exams") href = "exams.html#exam-" + encodeURIComponent(item.id);
      return "<li><a href=\"" + href + "\"><strong>" + e(item.title || "") + "</strong><small>" +
        e(sectionLabel(item.section)) + "</small></a></li>";
    }).join("") + "</ul>";
  }

  function dialogs() {
    return '' +
      '<dialog id="quiz-dialog">' +
        "<h2>" + e(t("quiz.title")) + "</h2>" +
        "<p>" + e(t("quiz.body")) + "</p>" +
        '<div class="dialog-actions"><button type="button" class="btn btn-primary" data-action="close-quiz">' + e(t("quiz.close")) + "</button></div>" +
      "</dialog>" +
      '<dialog id="search-dialog">' +
        "<h2>" + e(t("search.title")) + "</h2>" +
        '<input class="search-input" id="search-input" type="search" value="' + e(state.searchQuery) + '" placeholder="' + e(t("search.placeholder")) + '" aria-label="' + e(t("search.placeholder")) + '">' +
        '<div id="search-results">' + searchResultHtml(state.searchQuery) + "</div>" +
        '<div class="dialog-actions"><button type="button" class="btn btn-ghost" data-action="close-search">' + e(t("search.close")) + "</button></div>" +
      "</dialog>";
  }

  function setTitle(current) {
    var name = "Lemon Language";
    if (current === "home") document.title = name;
    else if (NAV.some(function (item) { return item.page === current; })) {
      document.title = t("nav." + current) + " · " + name;
    } else if (current === "privacy" || current === "terms" || current === "contact") {
      document.title = t(current + ".title") + " · " + name;
    } else document.title = t("notfound.title") + " · " + name;
  }

  function render() {
    var current = pageId();
    var y = window.scrollY;
    var active = document.activeElement;
    var focusKey = active && active.getAttribute && active.getAttribute("data-focus-key");
    document.documentElement.lang = HTML_LANG[getLang()] || "zh-Hans";
    setTitle(current);
    var root = document.getElementById("app");
    root.innerHTML = decor() + '<div class="shell">' + header(current) + '<main id="main">' + mainContent(current) + "</main>" + footer() + dialogs() + "</div>";
    bindDialogs();
    if (focusKey) {
      var next = document.querySelector('[data-focus-key="' + focusKey + '"]');
      if (next) next.focus();
    }
    window.scrollTo(0, y);
    scrollToHash();
  }

  function scrollToHash() {
    if (!location.hash) return;
    var id = decodeURIComponent(location.hash.slice(1));
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ block: "center" });
  }

  function bindDialogs() {
    var quiz = document.getElementById("quiz-dialog");
    var search = document.getElementById("search-dialog");
    if (quiz) {
      quiz.addEventListener("close", function () { state.quizOpen = false; });
      quiz.addEventListener("click", function (event) {
        if (event.target === quiz) quiz.close();
      });
      if (state.quizOpen && !quiz.open) quiz.showModal();
    }
    if (search) {
      search.addEventListener("close", function () { state.searchOpen = false; });
      search.addEventListener("click", function (event) {
        if (event.target === search) search.close();
      });
      if (state.searchOpen && !search.open) {
        search.showModal();
        var input = document.getElementById("search-input");
        if (input) {
          input.focus();
          var len = input.value.length;
          input.setSelectionRange(len, len);
        }
      }
    }
  }

  function setLang(code) {
    if (!window.I18N || !window.I18N[code]) return;
    try { localStorage.setItem(STORAGE_KEY, code); } catch (err) {}
    render();
  }

  function setFilter(kind, value) {
    var current = params();
    if (kind === "lang") current.lang = value || "all";
    if (kind === "level") current.level = value || "all";
    var parts = [];
    if (current.lang !== "all") parts.push("lang=" + encodeURIComponent(current.lang));
    if (current.level !== "all") parts.push("level=" + encodeURIComponent(current.level));
    var file = (location.pathname.split("/").pop() || "index.html").split("?")[0];
    var next = file + (parts.length ? "?" + parts.join("&") : "") + (location.hash || "");
    try {
      history.replaceState(null, "", next);
      render();
    } catch (err) {
      location.href = next;
    }
  }

  function onClick(event) {
    var langBtn = event.target.closest("[data-set-lang]");
    if (langBtn) {
      setLang(langBtn.getAttribute("data-set-lang"));
      return;
    }
    var actionEl = event.target.closest("[data-action]");
    if (actionEl) {
      var action = actionEl.getAttribute("data-action");
      if (action === "menu") {
        state.menuOpen = !state.menuOpen;
        render();
        return;
      }
      if (action === "search") {
        state.searchOpen = true;
        render();
        return;
      }
      if (action === "close-search") {
        state.searchOpen = false;
        var search = document.getElementById("search-dialog");
        if (search && search.open) search.close();
        return;
      }
      if (action === "quiz") {
        state.quizOpen = true;
        render();
        return;
      }
      if (action === "close-quiz") {
        state.quizOpen = false;
        var quiz = document.getElementById("quiz-dialog");
        if (quiz && quiz.open) quiz.close();
        return;
      }
    }
    var langFilter = event.target.closest("[data-filter-lang]");
    if (langFilter) {
      setFilter("lang", langFilter.getAttribute("data-filter-lang"));
      return;
    }
    var levelFilter = event.target.closest("[data-filter-level]");
    if (levelFilter) {
      setFilter("level", levelFilter.getAttribute("data-filter-level"));
      return;
    }
    var examBtn = event.target.closest("[data-exam]");
    if (examBtn) {
      var id = examBtn.getAttribute("data-exam");
      state.openExam = state.openExam === id ? null : id;
      render();
    }
  }

  function onInput(event) {
    if (event.target.id !== "search-input") return;
    state.searchQuery = event.target.value;
    var box = document.getElementById("search-results");
    if (box) box.innerHTML = searchResultHtml(state.searchQuery);
  }

  function loadRemoteCatalog() {
    if (typeof fetch !== "function") return;
    fetch("/api/content", { credentials: "same-origin" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.items) || !data.items.length) return;
        window.SITE_DATA = data.items;
        render();
      })
      .catch(function () {});
  }

  var root = document.getElementById("app");
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  render();
  loadRemoteCatalog();
})();
