/* ==========================================================================
   微机原理与接口技术 · MCS-51 移动优先全景复习站主程序 (app.js)
   新增移动端与复习方式核心升级：
   - 手机底部 5 栏导航 + 抽屉式 16 章目录
   - 章节三模式切换：完整精讲 / 挖空背诵(点触揭晓) / 考前速背(只看考坑与公式)
   - 章节小节折叠手风琴 + 一键展开/折叠
   - 首页智能推荐下一步 + 4 大碎片时间速刷入口（随手10题 / 判断题快刷 / 不熟闪卡 / 错题本）
   - 闪卡支持手机左右手势滑动切换 + 大按钮熟练度评级
   ========================================================================== */

(function () {
  const STORAGE_KEY = "mcs51_review_site_v1";

  const defaultState = {
    theme: "light",
    masteredChapters: {},
    notes: {},
    wrongIds: [],
    quizStats: { answered: 0, correct: 0 },
    flashcardLevel: {},
    dailyActivity: { date: "", count: 0 }
  };

  let state = loadState();
  let currentView = "dashboard";
  let currentChapterId = null;
  let chapterStudyMode = "full"; // "full" | "cloze" | "cram"
  let allSectionsCollapsed = false;

  let quizSession = {
    mode: "practice", // practice | quick10 | tf | mock | wrong
    filterChapter: "all",
    items: [],
    index: 0,
    answers: {},
    submitted: false,
    timerId: null,
    secondsLeft: 0
  };

  let fcSession = {
    filterChapter: "all",
    onlyWeak: false,
    items: [],
    index: 0,
    flipped: false
  };

  let refTab = "instructions";
  let refInstCat = "all";
  let refInstQuery = "";
  let searchScope = "all";

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = Object.assign(structuredClone(defaultState), JSON.parse(raw));
      if (!parsed.dailyActivity || parsed.dailyActivity.date !== todayStr()) {
        parsed.dailyActivity = { date: todayStr(), count: 0 };
      }
      return parsed;
    } catch {
      return structuredClone(defaultState);
    }
  }

  function bumpDailyActivity() {
    const t = todayStr();
    if (!state.dailyActivity || state.dailyActivity.date !== t) {
      state.dailyActivity = { date: t, count: 0 };
    }
    state.dailyActivity.count++;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
    updateGlobalProgressUI();
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", state.theme === "dark" ? "#0a0f1d" : "#0f766e");

    const ico = document.getElementById("themeIcon");
    const lbl = document.getElementById("themeLabel");
    const mobBtn = document.getElementById("mobileThemeBtn");
    const sym = state.theme === "dark" ? "☀" : "☾";
    if (ico && lbl) {
      ico.textContent = sym;
      lbl.textContent = state.theme === "dark" ? "切换浅色纸感模式" : "切换深色护眼模式";
    }
    if (mobBtn) mobBtn.textContent = sym;
  }

  function updateGlobalProgressUI() {
    const total = window.REVIEW_DATA.chapters.length;
    const done = window.REVIEW_DATA.chapters.filter(c => state.masteredChapters[c.id]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const fill = document.getElementById("topMeterFill");
    const pctEl = document.getElementById("topMeterPct");
    const sideProg = document.getElementById("sidebarProgress");
    if (fill) fill.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
    if (sideProg) sideProg.textContent = `${done}/${total}`;

    const n = state.wrongIds.length;
    const wrongBadge = document.getElementById("wrongCountBadge");
    if (wrongBadge) {
      wrongBadge.hidden = n === 0;
      wrongBadge.textContent = `${n} 错题`;
    }
    const mobileDot = document.getElementById("mobileWrongDot");
    if (mobileDot) mobileDot.hidden = n === 0;

    renderSidebarChapters();
  }

  function renderSidebarChapters() {
    const pptList = document.getElementById("pptChapterList");
    const extraList = document.getElementById("bookExtraChapterList");
    if (!pptList || !extraList) return;

    const pptChaps = window.REVIEW_DATA.chapters.filter(c => c.track === "ppt");
    const extraChaps = window.REVIEW_DATA.chapters.filter(c => c.track === "book_extra");

    const buildBtn = c => {
      const active = currentView === "chapter" && currentChapterId === c.id;
      const done = !!state.masteredChapters[c.id];
      const stars = "★".repeat(c.priority || 1);
      return `
        <button class="chap-btn ${active ? "active" : ""} ${done ? "done" : ""}" data-open-chapter="${c.id}" title="${escapeHtml(c.title)}">
          <span class="chap-num">${done ? "✓" : escapeHtml(c.shortCode)}</span>
          <span class="chap-name">${escapeHtml(c.shortTitle || c.title)}</span>
          <span class="chap-stars">${stars}</span>
        </button>
      `;
    };

    pptList.innerHTML = pptChaps.map(buildBtn).join("");
    extraList.innerHTML = extraChaps.map(buildBtn).join("");

    document.querySelectorAll("[data-open-chapter]").forEach(btn => {
      btn.addEventListener("click", () => {
        openChapter(btn.dataset.openChapter);
        closeMobileSidebar();
      });
    });
  }

  function setActiveNav(view) {
    document.querySelectorAll(".nav-item[data-view]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    document.querySelectorAll(".tab-btn[data-view]").forEach(btn => {
      const isMatch = btn.dataset.view === view || (view === "chapter" && btn.dataset.view === "dashboard");
      btn.classList.toggle("active", isMatch);
    });
  }

  function setBreadcrumb(text) {
    const el = document.getElementById("breadcrumb");
    if (el) el.textContent = text;
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("open");
  }

  /* ========================================================================
     Navigation Entry Points
     ======================================================================== */
  function navigate(view, param, fromHash) {
    if (quizSession.timerId) {
      clearInterval(quizSession.timerId);
      quizSession.timerId = null;
    }
    currentView = view;
    if (view !== "chapter") currentChapterId = null;
    setActiveNav(view);
    renderSidebarChapters();

    if (!fromHash) {
      const h = view === "dashboard" ? "#dashboard"
        : view === "labs" ? `#labs/${param || "memory"}`
        : view === "reference" ? `#reference/${param || refTab}`
        : view === "quiz" ? "#quiz"
        : view === "flashcards" ? "#flashcards"
        : `#${view}`;
      if (location.hash !== h) {
        try { history.replaceState(null, "", h); } catch {}
      }
    }

    const main = document.getElementById("mainContent");
    window.scrollTo({ top: 0, behavior: "instant" });

    if (view === "dashboard") {
      setBreadcrumb("复习总览");
      renderDashboard(main);
    } else if (view === "chapter") {
      openChapter(param || window.REVIEW_DATA.chapters[0]?.id);
    } else if (view === "labs") {
      setBreadcrumb("硬件计算器");
      window.LABS.render(main, param);
    } else if (view === "reference") {
      setBreadcrumb("速查手册");
      renderReference(main, param);
    } else if (view === "quiz") {
      setBreadcrumb("题库与模拟考");
      if (param && param.chapter) {
        startQuiz("practice", param.chapter);
      } else if (param && param.mode) {
        startQuiz(param.mode, param.chapter || "all");
      } else {
        renderQuizHub(main);
      }
    } else if (view === "flashcards") {
      setBreadcrumb("滑动闪卡");
      renderFlashcards(main, param);
    }
  }

  function openChapter(chapId, sectionAnchor, fromHash) {
    const chap = window.REVIEW_DATA.chapters.find(c => c.id === chapId);
    if (!chap) return;
    currentView = "chapter";
    currentChapterId = chap.id;
    allSectionsCollapsed = false;
    setActiveNav("chapter");
    renderSidebarChapters();
    setBreadcrumb(`${chap.shortCode} · ${chap.shortTitle || chap.title}`);
    if (!fromHash) {
      const h = `#chapter/${chap.id}`;
      if (location.hash !== h) {
        try { history.replaceState(null, "", h); } catch {}
      }
    }

    const main = document.getElementById("mainContent");
    renderChapterView(main, chap);

    if (sectionAnchor) {
      setTimeout(() => {
        document.getElementById(sectionAnchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  /* ========================================================================
     1. Dashboard View (Mobile-First Sprint Hub + Dual-Track Chapters)
     ======================================================================== */
  function getNextRecommendation() {
    if (state.wrongIds.length >= 3) {
      return {
        label: `建议优先：消灭错题本中的 ${state.wrongIds.length} 道错题 →`,
        action: () => navigate("quiz", { mode: "wrong" })
      };
    }
    const nextHigh = window.REVIEW_DATA.chapters.find(c => c.priority === 3 && !state.masteredChapters[c.id]);
    if (nextHigh) {
      return {
        label: `推荐下一步：精读核心必考「${nextHigh.shortCode} ${nextHigh.shortTitle}」→`,
        action: () => openChapter(nextHigh.id)
      };
    }
    const weakFc = window.REVIEW_DATA.flashcards.filter(f => (state.flashcardLevel[f.id] || 0) < 3).length;
    if (weakFc > 0) {
      return {
        label: `推荐下一步：用滑动闪卡背完剩余 ${weakFc} 张考点 →`,
        action: () => { fcSession.onlyWeak = true; navigate("flashcards"); }
      };
    }
    return {
      label: "全考点已通关！来一套 25 题限时模拟考检验手感 →",
      action: () => navigate("quiz", { mode: "mock" })
    };
  }

  function renderDashboard(main) {
    const chapters = window.REVIEW_DATA.chapters;
    const pptChaps = chapters.filter(c => c.track === "ppt");
    const extraChaps = chapters.filter(c => c.track === "book_extra");
    const masteredCnt = chapters.filter(c => state.masteredChapters[c.id]).length;
    const totalFC = window.REVIEW_DATA.flashcards.length;
    const masteredFC = Object.values(state.flashcardLevel).filter(v => v === 3).length;
    const weakFC = totalFC - masteredFC;
    const wrongCnt = state.wrongIds.length;
    const acc = state.quizStats.answered > 0
      ? Math.round((state.quizStats.correct / state.quizStats.answered) * 100) + "%"
      : "—";
    const todayCnt = state.dailyActivity?.date === todayStr() ? state.dailyActivity.count : 0;
    const rec = getNextRecommendation();

    main.innerHTML = `
      <section class="hero-banner">
        <div class="hero-text">
          <span class="hero-eyebrow">MCS-51 · 教材401页 + 12讲PPT(922页) 同步站</span>
          <h1 class="hero-title">微机原理与接口技术</h1>
          <p class="hero-desc">
            支持手机端<strong>点触挖空背诵</strong>、<strong>考前速背</strong>、<strong>左右滑动闪卡</strong>与 6 大硬件计算器。碎片时间打开就能刷！
          </p>
          <button class="next-rec-pill" id="heroRecBtn">
            <span>🎯</span>
            <span>${escapeHtml(rec.label)}</span>
          </button>
        </div>
        <div class="hero-stats-grid">
          <div class="hero-stat">
            <div class="hero-stat-val">${masteredCnt}/${chapters.length}</div>
            <div class="hero-stat-lbl">掌握章节</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${todayCnt}</div>
            <div class="hero-stat-lbl">今日已刷</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${acc}</div>
            <div class="hero-stat-lbl">刷题正确率</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-val">${masteredFC}/${totalFC}</div>
            <div class="hero-stat-lbl">牢记闪卡</div>
          </div>
        </div>
      </section>

      <div class="section-head" style="margin-top:6px;">
        <div>
          <h2>碎片时间一键开刷</h2>
          <p>通勤、睡前 3 分钟随时巩固一个核心考点</p>
        </div>
      </div>
      <div class="sprint-grid">
        <button class="sprint-tile" id="sprintQuick10">
          <div class="sprint-tile-top">
            <span class="sprint-ico teal">⚡</span>
            <span class="badge badge-teal">3 分钟</span>
          </div>
          <div class="sprint-title">随手刷 10 题</div>
          <div class="sprint-sub">随机抽取 10 道随堂与期末高频题，逐题秒看解析</div>
        </button>

        <button class="sprint-tile" id="sprintTF">
          <div class="sprint-tile-top">
            <span class="sprint-ico blue">🎯</span>
            <span class="badge badge-blue">排雷专训</span>
          </div>
          <div class="sprint-title">高频判断题快刷</div>
          <div class="sprint-sub">专治哈佛结构、DA A、量化误差、方式1重装等考坑</div>
        </button>

        <button class="sprint-tile" id="sprintWeakFC">
          <div class="sprint-tile-top">
            <span class="sprint-ico purple">❐</span>
            <span class="badge badge-purple">剩 ${weakFC} 张</span>
          </div>
          <div class="sprint-title">滑动背不熟闪卡</div>
          <div class="sprint-sub">左右滑动切换、点击翻面，专攻还未牢记的硬骨头</div>
        </button>

        <button class="sprint-tile" id="sprintWrongOrMock">
          <div class="sprint-tile-top">
            <span class="sprint-ico amber">${wrongCnt > 0 ? "📕" : "⏱"}</span>
            <span class="badge ${wrongCnt > 0 ? "badge-red" : "badge-amber"}">${wrongCnt > 0 ? `${wrongCnt} 错题` : "25 题模拟"}</span>
          </div>
          <div class="sprint-title">${wrongCnt > 0 ? "消灭错题本" : "全真期末模拟考"}</div>
          <div class="sprint-sub">${wrongCnt > 0 ? "集中重做曾答错的题目，答对可一键移出" : "随机 25 题限时 30 分钟，交卷看完整成绩复盘"}</div>
        </button>
      </div>

      <div class="section-head">
        <div>
          <h2>四阶段考前冲刺路线</h2>
          <p>建议按顺序攻克：基础架构 → 指令汇编 → 总线人机 → 四大外设大题</p>
        </div>
      </div>
      <div class="roadmap-grid">
        <div class="roadmap-card">
          <div class="roadmap-phase">STAGE 01 · 基础架构</div>
          <h3>微机概述与 8051 硬件</h3>
          <p>吃透 <strong>CH-02/03</strong>：哈佛结构、128B RAM 分区、位寻址、PSW/SP/P0~P3、复位初值与机器周期。</p>
        </div>
        <div class="roadmap-card t2">
          <div class="roadmap-phase">STAGE 02 · 软件核心</div>
          <h3>111 条指令与汇编编程</h3>
          <p>攻克 <strong>CH-04/05</strong>：7 种寻址、标志位影响、DA A、堆栈与 rel 计算、伪指令与延时子程序。</p>
        </div>
        <div class="roadmap-card t3">
          <div class="roadmap-phase">STAGE 03 · 扩展与人机</div>
          <h3>总线译码、I/O 与键盘显示</h3>
          <p>掌握 <strong>CH-06/07/08</strong>：74LS373/138、未用地址位约定（存储器填0/IO填1）、消抖与动态扫描。</p>
        </div>
        <div class="roadmap-card t4">
          <div class="roadmap-phase">STAGE 04 · 四大外设大题</div>
          <h3>中断 · 定时 · A/D-D/A · 串口</h3>
          <p>拿满 <strong>CH-09~12</strong> 大题分：5 中断入口、T0/T1 初值、DAC0832/ADC0809、波特率与 RS-485 多机。</p>
        </div>
      </div>

      <div class="section-head">
        <div>
          <h2>核心课程 12 讲（PPT ↔ 教材双轨）</h2>
          <p>点击进入可切换「精讲 / 点触挖空背诵 / 考前速背」三种复习方式</p>
        </div>
        <div class="scroll-chips" id="dashFilterBar">
          <button class="chip active" data-df="all">全部 (${pptChaps.length})</button>
          <button class="chip" data-df="high">只看核心必考 ★★★</button>
          <button class="chip" data-df="todo">只看未掌握</button>
        </div>
      </div>
      <div class="chapters-grid" id="dashPptGrid"></div>

      <div class="section-head">
        <div>
          <h2>教材拓展章节（书本第 4、10、11、12 章）</h2>
          <p>C51 程序设计、数字接口测频/测周、系统可靠性软件陷阱与附录 6 综合大题模板</p>
        </div>
      </div>
      <div class="chapters-grid" id="dashExtraGrid"></div>
    `;

    main.querySelector("#heroRecBtn").addEventListener("click", rec.action);
    main.querySelector("#sprintQuick10").addEventListener("click", () => navigate("quiz", { mode: "quick10" }));
    main.querySelector("#sprintTF").addEventListener("click", () => navigate("quiz", { mode: "tf" }));
    main.querySelector("#sprintWeakFC").addEventListener("click", () => {
      fcSession.filterChapter = "all";
      fcSession.onlyWeak = weakFC > 0;
      fcSession.index = 0;
      fcSession.flipped = false;
      navigate("flashcards");
    });
    main.querySelector("#sprintWrongOrMock").addEventListener("click", () => {
      navigate("quiz", { mode: wrongCnt > 0 ? "wrong" : "mock" });
    });

    const renderGrid = (filter) => {
      let list = pptChaps;
      if (filter === "high") list = pptChaps.filter(c => c.priority === 3);
      else if (filter === "todo") list = pptChaps.filter(c => !state.masteredChapters[c.id]);

      const grid = main.querySelector("#dashPptGrid");
      grid.innerHTML = list.length ? list.map(chapterCardHtml).join("") : `<div class="card">当前筛选下没有未掌握章节，太棒了！</div>`;
      bindChapterCards(grid);
    };

    renderGrid("all");

    const extraGrid = main.querySelector("#dashExtraGrid");
    extraGrid.innerHTML = extraChaps.map(chapterCardHtml).join("");
    bindChapterCards(extraGrid);

    main.querySelectorAll("[data-df]").forEach(btn => {
      btn.addEventListener("click", () => {
        main.querySelectorAll("[data-df]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderGrid(btn.dataset.df);
      });
    });
  }

  function chapterCardHtml(c) {
    const done = !!state.masteredChapters[c.id];
    const pBadge = c.priority === 3
      ? `<span class="badge badge-amber">★★★ 必考核心</span>`
      : c.priority === 2
        ? `<span class="badge badge-blue">★★ 常考重点</span>`
        : `<span class="badge badge-gray">★ 基础/拓展</span>`;
    return `
      <article class="chapter-card ${done ? "mastered" : ""}" data-card-chap="${c.id}">
        <div class="chapter-card-top">
          <span class="badge ${done ? "badge-green" : "badge-teal"} mono">${done ? "✓ 已掌握 · " : ""}${escapeHtml(c.shortCode)}</span>
          ${pBadge}
        </div>
        <h3>${escapeHtml(c.title)}</h3>
        <div class="chapter-card-meta">
          <span>📑 ${escapeHtml(c.pptRef)}</span>
          <span>📘 ${escapeHtml(c.bookRef)}</span>
        </div>
        <p class="chapter-card-summary">${escapeHtml(c.summary)}</p>
        <div class="chapter-card-tags">
          ${(c.tags || []).slice(0, 5).map(t => `<span class="tag-pill">${escapeHtml(t)}</span>`).join("")}
        </div>
      </article>
    `;
  }

  function bindChapterCards(scope) {
    scope.querySelectorAll("[data-card-chap]").forEach(card => {
      card.addEventListener("click", () => openChapter(card.dataset.cardChap));
    });
  }

  /* ========================================================================
     2. Chapter Study View (3 Study Modes + Cloze Recall + Accordion Sections)
     ======================================================================== */
  function renderChapterView(main, chap) {
    const chapters = window.REVIEW_DATA.chapters;
    const idx = chapters.findIndex(c => c.id === chap.id);
    const prevChap = idx > 0 ? chapters[idx - 1] : null;
    const nextChap = idx < chapters.length - 1 ? chapters[idx + 1] : null;
    const done = !!state.masteredChapters[chap.id];
    const chapQuizCount = window.REVIEW_DATA.quizzes.filter(q => q.chapter === chap.id).length;
    const chapFcCount = window.REVIEW_DATA.flashcards.filter(f => f.chapter === chap.id).length;

    const isCloze = chapterStudyMode === "cloze";
    const isCram = chapterStudyMode === "cram";

    const renderedSections = chap.sections.map((s, i) => renderStudySection(s, i, isCram)).filter(Boolean);
    const displayExercises = isCram
      ? (chap.exercises || []).filter(ex => ex.star)
      : (chap.exercises || []);

    main.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge badge-teal mono">${escapeHtml(chap.shortCode)}</span>
          <span class="badge badge-blue">📑 ${escapeHtml(chap.pptRef)}</span>
          <span class="badge badge-purple">📘 ${escapeHtml(chap.bookRef)}</span>
          <span class="badge badge-amber">${"★".repeat(chap.priority || 1)} ${chap.priority === 3 ? "期末高频核心" : chap.priority === 2 ? "常考重点" : "基础/拓展"}</span>
        </div>
        <h1>${escapeHtml(chap.title)}</h1>
        <p class="chapter-hero-desc">${escapeHtml(chap.summary)}</p>
        <div class="chapter-hero-toolbar">
          <button class="btn ${done ? "btn-secondary" : "btn-primary"}" id="toggleMasterBtn">
            ${done ? "✓ 已掌握" : "标记已掌握"}
          </button>
          ${chapQuizCount ? `<button class="btn btn-secondary" id="chapQuizBtn">本章刷题 (${chapQuizCount})</button>` : ""}
          ${chapFcCount ? `<button class="btn btn-secondary" id="chapFcBtn">本章闪卡 (${chapFcCount})</button>` : ""}
          ${chap.relatedLab ? `<button class="btn btn-secondary" id="chapLabBtn">⚙ 配套计算器</button>` : ""}
        </div>
      </div>

      <!-- Sticky 3-Mode Review Switcher -->
      <div class="study-mode-bar">
        <div class="segmented-control" role="tablist" aria-label="复习模式">
          <button class="seg-btn ${chapterStudyMode === "full" ? "active" : ""}" data-smode="full">📖 完整精讲</button>
          <button class="seg-btn ${chapterStudyMode === "cloze" ? "active" : ""}" data-smode="cloze">🙈 挖空背诵</button>
          <button class="seg-btn ${chapterStudyMode === "cram" ? "active" : ""}" data-smode="cram">⚡ 考前速背</button>
        </div>
        <div class="mode-tools">
          ${isCloze ? `
            <button class="btn btn-secondary btn-sm" id="revealAllClozeBtn">显示全部</button>
            <button class="btn btn-ghost btn-sm" id="hideAllClozeBtn">重新挖空</button>
          ` : ""}
          <button class="btn btn-ghost btn-sm" id="toggleAllSecBtn">${allSectionsCollapsed ? "展开全部小节" : "折叠全部小节"}</button>
        </div>
      </div>

      ${isCloze ? `
        <div class="cloze-hint-bar">
          <span>💡 <strong>主动回忆背诵模式</strong>：已自动遮盖本章核心术语、十六进制地址与公式，点击任意色块即可揭晓答案！</span>
          <span class="mono" id="clozeCounter">0 / 0</span>
        </div>
      ` : ""}

      ${isCram ? `
        <div class="cloze-hint-bar" style="background:var(--amber-soft);border-color:var(--amber-border);color:var(--amber);">
          <span>⚡ <strong>考前速背模式</strong>：已自动过滤大段文字，仅保留寄存器位图、必背公式、高频考坑（⚠）与重点习题（★）。</span>
        </div>
      ` : ""}

      <div class="toc-strip">
        ${chap.sections.map((s, i) => `<a class="toc-link" href="#sec-${i}">${i + 1}. ${escapeHtml(s.title)}</a>`).join("")}
        ${displayExercises.length ? `<a class="toc-link" href="#sec-exercises">📘 习题精解 (${displayExercises.length})</a>` : ""}
        <a class="toc-link" href="#sec-notes">✎ 个人笔记</a>
      </div>

      <div id="chapterStudyBody" class="${isCloze ? "cloze-mode" : ""}">
        ${renderedSections.length ? renderedSections.join("") : `<div class="card" style="margin-bottom:14px;">本章无单独考坑/公式卡片，请切换至「完整精讲」或「挖空背诵」查看核心要点。</div>`}

        ${displayExercises.length ? `
          <section class="study-section ${allSectionsCollapsed ? "collapsed" : ""}" id="sec-exercises">
            <button class="study-section-head" data-toggle-sec>
              <span class="study-section-title"><span class="sec-idx">习题</span> 教材课后思考题与作业精解 (${displayExercises.length})</span>
              <span class="sec-chevron">▼</span>
            </button>
            <div class="study-section-body">
              <p style="font-size:13px;color:var(--text-muted);margin-top:0;">点击题目展开参考思路与答案（★ 为教材蓝笔重点或 PPT 作业题）：</p>
              ${displayExercises.map(ex => `
                <details class="exercise-item">
                  <summary>${ex.star ? `<span class="badge badge-amber" style="flex-shrink:0;">★ 重点</span>` : ""}<span>${escapeHtml(ex.q)}</span></summary>
                  <div class="exercise-ans">${ex.a}</div>
                </details>
              `).join("")}
            </div>
          </section>
        ` : ""}
      </div>

      <section class="study-section notes-box" id="sec-notes">
        <button class="study-section-head" data-toggle-sec>
          <span class="study-section-title"><span class="sec-idx">笔记</span> 本章个人复习批注（自动本地保存）</span>
          <span class="sec-chevron">▼</span>
        </button>
        <div class="study-section-body">
          <textarea id="chapterNoteArea" placeholder="在此记录本章老师划的考纲重点、自己的易错题提醒或口诀...">${escapeHtml(state.notes[chap.id] || "")}</textarea>
        </div>
      </section>

      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:18px;flex-wrap:wrap;">
        ${prevChap ? `<button class="btn btn-secondary" id="prevChapBtn">← ${escapeHtml(prevChap.shortCode)} ${escapeHtml(prevChap.shortTitle || prevChap.title)}</button>` : `<span></span>`}
        ${nextChap ? `<button class="btn btn-primary" id="nextChapBtn">${escapeHtml(nextChap.shortCode)} ${escapeHtml(nextChap.shortTitle || nextChap.title)} →</button>` : `<button class="btn btn-primary" id="backDashBtn">返回总览</button>`}
      </div>
    `;

    // Bind Study Mode Switcher
    main.querySelectorAll("[data-smode]").forEach(btn => {
      btn.addEventListener("click", () => {
        chapterStudyMode = btn.dataset.smode;
        renderChapterView(main, chap);
      });
    });

    // Bind Collapsible Section Accordions
    main.querySelectorAll("[data-toggle-sec]").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.closest(".study-section")?.classList.toggle("collapsed");
      });
    });

    main.querySelector("#toggleAllSecBtn")?.addEventListener("click", () => {
      allSectionsCollapsed = !allSectionsCollapsed;
      main.querySelectorAll(".study-section").forEach(sec => {
        sec.classList.toggle("collapsed", allSectionsCollapsed);
      });
      main.querySelector("#toggleAllSecBtn").textContent = allSectionsCollapsed ? "展开全部小节" : "折叠全部小节";
    });

    // Activate interactive Cloze Blanks if in Cloze Mode
    if (isCloze) {
      setupClozeTargets(main);
    }

    main.querySelector("#toggleMasterBtn").addEventListener("click", () => {
      state.masteredChapters[chap.id] = !state.masteredChapters[chap.id];
      saveState();
      renderChapterView(main, chap);
    });

    main.querySelector("#chapQuizBtn")?.addEventListener("click", () => navigate("quiz", { chapter: chap.id }));
    main.querySelector("#chapFcBtn")?.addEventListener("click", () => navigate("flashcards", { chapter: chap.id }));
    main.querySelector("#chapLabBtn")?.addEventListener("click", () => navigate("labs", chap.relatedLab));

    const noteArea = main.querySelector("#chapterNoteArea");
    noteArea.addEventListener("input", () => {
      state.notes[chap.id] = noteArea.value;
      saveState();
    });

    main.querySelector("#prevChapBtn")?.addEventListener("click", () => openChapter(prevChap.id));
    main.querySelector("#nextChapBtn")?.addEventListener("click", () => openChapter(nextChap.id));
    main.querySelector("#backDashBtn")?.addEventListener("click", () => navigate("dashboard"));

    main.querySelectorAll("[data-copy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pre = btn.closest(".code-card").querySelector("pre");
        navigator.clipboard?.writeText(pre.textContent).then(() => {
          btn.textContent = "已复制 ✓";
          setTimeout(() => { btn.textContent = "复制代码"; }, 1400);
        }).catch(() => {});
      });
    });
  }

  function setupClozeTargets(main) {
    const body = main.querySelector("#chapterStudyBody");
    if (!body) return;
    // Mark top-level <strong> and <code> inside points, callouts, tables, and exercise answers as tappable cloze targets
    const candidates = body.querySelectorAll(".point-list strong, .point-list code, .callout strong, .callout code, .data-table td strong, .data-table td code, .exercise-ans strong, .exercise-ans code");
    const targets = [];
    candidates.forEach(el => {
      if (el.closest(".cloze-target") || el.closest(".callout-title") || el.closest(".code-card")) return;
      el.classList.add("cloze-target");
      el.setAttribute("tabindex", "0");
      el.setAttribute("title", "点击揭晓考点");
      targets.push(el);
    });

    const counter = main.querySelector("#clozeCounter");
    const updateCounter = () => {
      const rev = targets.filter(t => t.classList.contains("revealed")).length;
      if (counter) counter.textContent = `已揭晓 ${rev} / ${targets.length}`;
    };

    targets.forEach(el => {
      el.addEventListener("click", e => {
        e.stopPropagation();
        el.classList.toggle("revealed");
        updateCounter();
      });
    });

    main.querySelector("#revealAllClozeBtn")?.addEventListener("click", () => {
      targets.forEach(t => t.classList.add("revealed"));
      updateCounter();
    });
    main.querySelector("#hideAllClozeBtn")?.addEventListener("click", () => {
      targets.forEach(t => t.classList.remove("revealed"));
      updateCounter();
    });

    updateCounter();
  }

  function renderStudySection(sec, idx, cramOnly) {
    let body = "";
    if (!cramOnly && sec.intro) {
      body += `<p style="margin:0 0 10px;color:var(--text-secondary);">${sec.intro}</p>`;
    }
    if (!cramOnly && sec.points?.length) {
      body += `<ul class="point-list">${sec.points.map(p => `<li>${p}</li>`).join("")}</ul>`;
    }
    if (sec.registers?.length) {
      for (const r of sec.registers) {
        body += `
          <div class="reg-diagram">
            <div class="reg-header">
              <span><span class="reg-name">${escapeHtml(r.name)}</span> — ${escapeHtml(r.title || "")}</span>
              <span>${escapeHtml(r.meta || "")}</span>
            </div>
            <div class="reg-bits">
              ${r.bits.map((b, i) => `
                <div class="reg-bit">
                  <div class="reg-bit-idx">D${7 - i}</div>
                  <div class="reg-bit-sym">${escapeHtml(b.sym)}</div>
                  <div class="reg-bit-desc">${escapeHtml(b.desc || "")}</div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
    }
    if (!cramOnly && sec.tables?.length) {
      for (const tbl of sec.tables) {
        body += `
          ${tbl.caption ? `<h3>${escapeHtml(tbl.caption)}</h3>` : ""}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr>${tbl.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${tbl.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        `;
      }
    }
    if (sec.formulas?.length) {
      for (const fm of sec.formulas) {
        body += `
          <div class="callout formula">
            <div class="callout-title">📐 ${escapeHtml(fm.title)}</div>
            <div class="formula-box">${escapeHtml(fm.expr)}</div>
            ${fm.note ? `<div style="font-size:13px;color:var(--text-secondary);">${fm.note}</div>` : ""}
          </div>
        `;
      }
    }
    if (sec.traps?.length) {
      body += `
        <div class="callout warn">
          <div class="callout-title">⚠ 高频考坑与易错辨析</div>
          <ul class="point-list" style="margin-bottom:0;">${sec.traps.map(t => `<li>${t}</li>`).join("")}</ul>
        </div>
      `;
    }
    if (!cramOnly && sec.codeExamples?.length) {
      for (const ex of sec.codeExamples) {
        body += `
          <div class="code-card">
            <div class="code-head">
              <span>${escapeHtml(ex.title)}</span>
              <button class="copy-btn" data-copy>复制代码</button>
            </div>
            <pre>${escapeHtml(ex.code)}</pre>
          </div>
          ${ex.explain ? `<p style="margin:-4px 0 12px;font-size:13px;color:var(--text-secondary);"><strong>解析：</strong>${ex.explain}</p>` : ""}
        `;
      }
    }

    if (cramOnly && !body.trim()) return "";

    return `
      <section class="study-section ${allSectionsCollapsed ? "collapsed" : ""}" id="sec-${idx}">
        <button class="study-section-head" data-toggle-sec>
          <span class="study-section-title"><span class="sec-idx">${String(idx + 1).padStart(2, "0")}</span> ${escapeHtml(sec.title)}</span>
          <span class="sec-chevron">▼</span>
        </button>
        <div class="study-section-body">${body}</div>
      </section>
    `;
  }

  /* ========================================================================
     3. Reference & Cheat Sheet View
     ======================================================================== */
  function renderReference(main, initialTab) {
    if (initialTab) refTab = initialTab;
    const tabs = [
      { id: "instructions", label: "指令速查与标志位" },
      { id: "sfrs", label: "SFR 与复位初值" },
      { id: "vectors", label: "中断向量 & P3功能" },
      { id: "formulas", label: "必背 12 条公式" }
    ];

    main.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge badge-teal">考前速查手册</span>
          <span class="badge badge-blue">随时一秒查地址、标志位与公式</span>
        </div>
        <h1>MCS-51 核心速查表</h1>
        <p class="chapter-hero-desc">汇总教材附录与 12 讲 PPT 中最常查、最易混的指令、SFR、中断入口与计算公式。</p>
        <div class="lab-tabs">
          ${tabs.map(t => `<button class="chip ${refTab === t.id ? "active" : ""}" data-reftab="${t.id}">${t.label}</button>`).join("")}
        </div>
      </div>
      <div id="refBody"></div>
    `;

    main.querySelectorAll("[data-reftab]").forEach(btn => {
      btn.addEventListener("click", () => {
        refTab = btn.dataset.reftab;
        renderReference(main);
      });
    });

    const body = main.querySelector("#refBody");
    if (refTab === "instructions") renderInstRef(body);
    else if (refTab === "sfrs") renderSfrRef(body);
    else if (refTab === "vectors") renderVectorRef(body);
    else if (refTab === "formulas") renderFormulaRef(body);
  }

  function renderInstRef(root) {
    const cats = ["all", "数据传送", "算术运算", "逻辑运算", "控制转移", "位操作"];
    root.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">
          <input type="text" class="form-control" id="instFilterInput" placeholder="输入助记符或关键词筛选，如 MOVC / DA / CJNE / 借位..." value="${escapeHtml(refInstQuery)}" />
          <div class="scroll-chips">
            ${cats.map(c => `<button class="chip ${refInstCat === c ? "active" : ""}" data-icat="${c}">${c === "all" ? "全部分类" : c}</button>`).join("")}
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>助记符</th>
                <th>分类</th>
                <th>字节/周期</th>
                <th>标志位影响</th>
                <th>功能与高频考坑</th>
              </tr>
            </thead>
            <tbody id="instTbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const drawRows = () => {
      const q = refInstQuery.trim().toLowerCase();
      const filtered = window.REVIEW_DATA.instructions.filter(it => {
        const okCat = refInstCat === "all" || it.cat === refInstCat;
        const okQ = !q || (it.mnem + " " + it.desc + " " + it.flags).toLowerCase().includes(q);
        return okCat && okQ;
      });
      root.querySelector("#instTbody").innerHTML = filtered.map(it => `
        <tr>
          <td class="mono" style="font-weight:700;color:var(--blue);white-space:nowrap;">${escapeHtml(it.mnem)}</td>
          <td><span class="badge badge-gray">${escapeHtml(it.cat)}</span></td>
          <td class="mono" style="white-space:nowrap;">${escapeHtml(it.cost)}</td>
          <td class="mono" style="font-size:12.5px;white-space:nowrap;">${escapeHtml(it.flags)}</td>
          <td>${it.desc}</td>
        </tr>
      `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px;">未匹配到指令</td></tr>`;
    };

    root.querySelectorAll("[data-icat]").forEach(b => {
      b.addEventListener("click", () => {
        refInstCat = b.dataset.icat;
        renderInstRef(root);
      });
    });
    root.querySelector("#instFilterInput").addEventListener("input", e => {
      refInstQuery = e.target.value;
      drawRows();
    });
    drawRows();
  }

  function renderSfrRef(root) {
    root.innerHTML = `
      <div class="card">
        <div class="callout" style="margin-top:0;">
          <div class="callout-title">💡 SFR 位寻址速记口诀</div>
          <div>凡是字节地址能被 <strong>8 整除</strong>（末位 <code>0H</code> 或 <code>8H</code>）的 SFR 均可位寻址！特别注意 <strong>TMOD (89H)、PCON (87H)、SP (81H)、SBUF (99H)、THx/TLx</strong> 均不可位寻址！</div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>符号</th><th>中文名称</th><th>字节地址</th><th>可位寻址</th><th>复位初值</th><th>核心作用与考点</th></tr>
            </thead>
            <tbody>
              ${window.REVIEW_DATA.sfrs.map(s => `
                <tr>
                  <td class="mono" style="font-weight:800;color:var(--accent);">${escapeHtml(s.sym)}</td>
                  <td style="white-space:nowrap;">${escapeHtml(s.name)}</td>
                  <td class="mono" style="font-weight:700;">${escapeHtml(s.addr)}</td>
                  <td>${s.bitAddr ? `<span class="badge badge-green">可位寻址</span>` : `<span class="badge badge-gray">仅字节</span>`}</td>
                  <td class="mono">${escapeHtml(s.reset)}</td>
                  <td>${s.desc}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderVectorRef(root) {
    root.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <h2 style="margin-top:0;font-size:16.5px;">8051 五大中断源、自然优先级、入口地址与标志清除</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>自然优先级</th><th>中断源</th><th>入口地址</th><th>允许位</th><th>优先级位</th><th>标志位及清除方式</th></tr>
            </thead>
            <tbody>
              ${window.REVIEW_DATA.interruptVectors.map(v => `
                <tr>
                  <td class="mono" style="font-weight:700;">${escapeHtml(v.order)}</td>
                  <td style="white-space:nowrap;"><strong>${escapeHtml(v.source)}</strong></td>
                  <td class="mono" style="font-weight:800;color:var(--blue);">${escapeHtml(v.vector)}</td>
                  <td class="mono">${escapeHtml(v.ie)}</td>
                  <td class="mono">${escapeHtml(v.ip)}</td>
                  <td>${v.clear}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;font-size:16.5px;">P3 口第二功能速查表（必背！）</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>引脚</th><th>第二功能</th><th>功能说明</th><th>所属章节</th></tr></thead>
            <tbody>
              ${window.REVIEW_DATA.p3AltFunctions.map(p => `
                <tr>
                  <td class="mono" style="font-weight:700;white-space:nowrap;">${escapeHtml(p.pin)}</td>
                  <td class="mono" style="font-weight:800;color:var(--accent);">${escapeHtml(p.alt)}</td>
                  <td>${escapeHtml(p.desc)}</td>
                  <td><span class="badge badge-blue">${escapeHtml(p.chap)}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderFormulaRef(root) {
    root.innerHTML = `
      <div class="chapters-grid">
        ${window.REVIEW_DATA.formulas.map(f => `
          <div class="card">
            <span class="badge badge-teal" style="margin-bottom:7px;">${escapeHtml(f.chap)}</span>
            <h3 style="margin:0 0 7px;font-size:15.5px;">${escapeHtml(f.title)}</h3>
            <div class="formula-box">${escapeHtml(f.expr)}</div>
            <p style="margin:8px 0 0;font-size:13px;color:var(--text-secondary);">${f.note}</p>
          </div>
        `).join("")}
      </div>
    `;
  }

  /* ========================================================================
     4. Quiz, Quick-10 Sprint, TF Blitz, Mock Exam & Mistake Notebook
     ======================================================================== */
  function renderQuizHub(main) {
    const allQ = window.REVIEW_DATA.quizzes;
    const tfCount = allQ.filter(q => q.type === "判断题").length;
    const wrongCnt = state.wrongIds.length;
    const chapters = window.REVIEW_DATA.chapters;

    main.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge badge-teal">全课程精选 ${allQ.length} 题</span>
          <span class="badge badge-blue">雨课堂随堂原题 + 教材重点计算题</span>
        </div>
        <h1>题库演练、期末模拟与错题本</h1>
        <p class="chapter-hero-desc">所有题目均附逐项解析与原考点溯源。答错自动收入错题本，随时针对薄弱点开刷。</p>
        <div class="chapter-hero-toolbar">
          <button class="btn btn-primary" id="btnQuick10">⚡ 随手刷 10 题</button>
          <button class="btn btn-secondary" id="btnStartMock">⏱ 25 题限时模拟</button>
          <button class="btn btn-secondary" id="btnTFBlitz">🎯 判断题专训 (${tfCount}题)</button>
          <button class="btn btn-secondary" id="btnStartWrong" ${wrongCnt === 0 ? "disabled" : ""}>📕 错题本 (${wrongCnt})</button>
          ${wrongCnt > 0 ? `<button class="btn btn-ghost btn-sm" id="btnClearWrong">清空错题</button>` : ""}
        </div>
      </div>

      <div class="section-head">
        <div>
          <h2>按章节专项刷题</h2>
          <p>看完一章立刻自测巩固</p>
        </div>
      </div>
      <div class="chapters-grid">
        ${chapters.map(c => {
          const cnt = allQ.filter(q => q.chapter === c.id).length;
          if (!cnt) return "";
          const w = allQ.filter(q => q.chapter === c.id && state.wrongIds.includes(q.id)).length;
          return `
            <div class="chapter-card" data-qchap="${c.id}">
              <div class="chapter-card-top">
                <span class="badge badge-teal mono">${escapeHtml(c.shortCode)}</span>
                ${w > 0 ? `<span class="badge badge-red">${w} 道错题</span>` : `<span class="badge badge-blue">${cnt} 题</span>`}
              </div>
              <h3>${escapeHtml(c.title)}</h3>
              <p class="chapter-card-summary">覆盖本章核心概念、寄存器位定义、随堂测验与典型计算题。</p>
            </div>
          `;
        }).join("")}
      </div>
    `;

    main.querySelector("#btnQuick10").addEventListener("click", () => startQuiz("quick10", "all"));
    main.querySelector("#btnStartMock").addEventListener("click", () => startQuiz("mock", "all"));
    main.querySelector("#btnTFBlitz").addEventListener("click", () => startQuiz("tf", "all"));
    main.querySelector("#btnStartWrong")?.addEventListener("click", () => startQuiz("wrong", "all"));
    main.querySelector("#btnClearWrong")?.addEventListener("click", () => {
      state.wrongIds = [];
      saveState();
      renderQuizHub(main);
    });
    main.querySelectorAll("[data-qchap]").forEach(el => {
      el.addEventListener("click", () => startQuiz("practice", el.dataset.qchap));
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startQuiz(mode, chapterId) {
    if (quizSession.timerId) {
      clearInterval(quizSession.timerId);
      quizSession.timerId = null;
    }
    let pool = window.REVIEW_DATA.quizzes.slice();
    if (mode === "wrong") {
      pool = pool.filter(q => state.wrongIds.includes(q.id));
    } else if (mode === "tf") {
      pool = shuffle(pool.filter(q => q.type === "判断题"));
    } else if (mode === "quick10") {
      pool = shuffle(pool).slice(0, Math.min(10, pool.length));
    } else if (mode === "mock") {
      pool = shuffle(pool).slice(0, Math.min(25, pool.length));
    } else if (chapterId && chapterId !== "all") {
      pool = pool.filter(q => q.chapter === chapterId);
    } else {
      pool = shuffle(pool);
    }

    quizSession = {
      mode,
      filterChapter: chapterId,
      items: pool,
      index: 0,
      answers: {},
      submitted: false,
      timerId: null,
      secondsLeft: mode === "mock" ? 30 * 60 : 0
    };

    if (mode === "mock") {
      quizSession.timerId = setInterval(() => {
        quizSession.secondsLeft--;
        const tEl = document.getElementById("mockTimerText");
        if (tEl) tEl.textContent = formatTime(quizSession.secondsLeft);
        if (quizSession.secondsLeft <= 0) {
          clearInterval(quizSession.timerId);
          quizSession.timerId = null;
          finalizeQuiz(document.getElementById("mainContent"));
        }
      }, 1000);
    }

    renderQuizRunner(document.getElementById("mainContent"));
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  }

  function renderQuizRunner(main) {
    if (!quizSession.items.length) {
      main.innerHTML = `<div class="card"><h3>当前没有题目</h3><button class="btn btn-primary" id="backQHub">返回题库首页</button></div>`;
      main.querySelector("#backQHub").addEventListener("click", () => renderQuizHub(main));
      return;
    }

    if (quizSession.submitted) {
      renderQuizSummary(main);
      return;
    }

    const q = quizSession.items[quizSession.index];
    const chap = window.REVIEW_DATA.chapters.find(c => c.id === q.chapter);
    const chosen = quizSession.answers[q.id];
    const isAnswered = chosen !== undefined;
    const showFeedback = quizSession.mode !== "mock" && isAnswered;
    const keys = ["A", "B", "C", "D"];
    const pct = Math.round(((quizSession.index + 1) / quizSession.items.length) * 100);
    const modeLabel = {
      mock: "期末模拟考",
      wrong: "错题本专项",
      quick10: "随手 10 题",
      tf: "判断题专训",
      practice: "章节刷题"
    }[quizSession.mode] || "随堂刷题";

    main.innerHTML = `
      <div class="quiz-toolbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" id="quitQuizBtn">← 返回</button>
          <span class="badge badge-teal">${modeLabel}</span>
          <span class="mono" style="font-weight:800;font-size:13.5px;">${quizSession.index + 1} / ${quizSession.items.length}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${quizSession.mode === "mock" ? `<span class="badge badge-amber mono">⏱ <span id="mockTimerText">${formatTime(quizSession.secondsLeft)}</span></span>` : ""}
          <button class="btn btn-primary btn-sm" id="finishQuizBtn">交卷</button>
        </div>
      </div>

      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

      <div class="quiz-card">
        <div class="quiz-q-meta">
          <span class="badge badge-blue">${escapeHtml(chap ? `${chap.shortCode} ${chap.shortTitle || chap.title}` : q.chapter)}</span>
          <span class="badge badge-gray">${escapeHtml(q.type || "单选题")}</span>
          ${q.source ? `<span class="badge badge-purple">${escapeHtml(q.source)}</span>` : ""}
        </div>
        <p class="quiz-q-text">${escapeHtml(q.question)}</p>
        <div class="quiz-options">
          ${q.options.map((opt, idx) => {
            let cls = "quiz-opt";
            if (showFeedback) {
              if (idx === q.answer) cls += " correct";
              else if (idx === chosen) cls += " wrong";
            } else if (chosen === idx) {
              cls += " selected";
            }
            return `
              <button class="${cls}" data-opt="${idx}" ${showFeedback ? "disabled" : ""}>
                <span class="opt-key">${keys[idx] || idx + 1}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${showFeedback ? `
          <div class="quiz-explain">
            <div style="font-weight:800;margin-bottom:5px;color:${chosen === q.answer ? "var(--green)" : "var(--red)"};">
              ${chosen === q.answer ? "✓ 回答正确！" : `✗ 回答错误，正确答案是 ${keys[q.answer]}`}
            </div>
            <div><strong>详细解析：</strong>${q.explain}</div>
          </div>
        ` : ""}

        <div class="quiz-nav-bar">
          <button class="btn btn-secondary" id="prevQBtn" ${quizSession.index === 0 ? "disabled" : ""}>← 上一题</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            ${quizSession.mode === "wrong" && isAnswered && chosen === q.answer ? `<button class="btn btn-secondary btn-sm" id="removeWrongBtn">移出错题本 ✓</button>` : ""}
            ${quizSession.index < quizSession.items.length - 1
              ? `<button class="btn btn-primary" id="nextQBtn">下一题 →</button>`
              : `<button class="btn btn-primary" id="submitLastBtn">查看成绩</button>`}
          </div>
        </div>
      </div>
    `;

    main.querySelector("#quitQuizBtn").addEventListener("click", () => {
      if (quizSession.timerId) { clearInterval(quizSession.timerId); quizSession.timerId = null; }
      renderQuizHub(main);
    });
    main.querySelector("#finishQuizBtn").addEventListener("click", () => finalizeQuiz(main));
    main.querySelector("#submitLastBtn")?.addEventListener("click", () => finalizeQuiz(main));
    main.querySelector("#prevQBtn")?.addEventListener("click", () => { quizSession.index--; renderQuizRunner(main); });
    main.querySelector("#nextQBtn")?.addEventListener("click", () => { quizSession.index++; renderQuizRunner(main); });
    main.querySelector("#removeWrongBtn")?.addEventListener("click", () => {
      state.wrongIds = state.wrongIds.filter(id => id !== q.id);
      saveState();
      renderQuizRunner(main);
    });

    main.querySelectorAll("[data-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.opt);
        const firstTime = quizSession.answers[q.id] === undefined;
        quizSession.answers[q.id] = idx;
        if (quizSession.mode !== "mock" && firstTime) {
          state.quizStats.answered++;
          bumpDailyActivity();
          if (idx === q.answer) {
            state.quizStats.correct++;
          } else if (!state.wrongIds.includes(q.id)) {
            state.wrongIds.push(q.id);
          }
          saveState();
        }
        renderQuizRunner(main);
      });
    });
  }

  function finalizeQuiz(main) {
    if (quizSession.timerId) {
      clearInterval(quizSession.timerId);
      quizSession.timerId = null;
    }
    if (quizSession.mode === "mock") {
      for (const q of quizSession.items) {
        const chosen = quizSession.answers[q.id];
        state.quizStats.answered++;
        bumpDailyActivity();
        if (chosen === q.answer) {
          state.quizStats.correct++;
        } else if (!state.wrongIds.includes(q.id)) {
          state.wrongIds.push(q.id);
        }
      }
      saveState();
    }
    quizSession.submitted = true;
    renderQuizSummary(main);
  }

  function renderQuizSummary(main) {
    const items = quizSession.items;
    let right = 0;
    const keys = ["A", "B", "C", "D"];
    items.forEach(q => { if (quizSession.answers[q.id] === q.answer) right++; });
    const score = Math.round((right / items.length) * 100);

    main.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge ${score >= 80 ? "badge-green" : score >= 60 ? "badge-amber" : "badge-red"}">得分 ${score} 分</span>
          <span class="badge badge-blue">答对 ${right} / ${items.length} 题</span>
        </div>
        <h1>${score >= 85 ? "稳操胜券！基础非常扎实" : score >= 60 ? "已过及格线，重点复盘下方错题" : "发现关键薄弱点，建议结合章节精讲重刷"}</h1>
        <div class="chapter-hero-toolbar">
          <button class="btn btn-primary" id="retryBtn">再练一组</button>
          <button class="btn btn-secondary" id="toWrongBtn">去错题本 (${state.wrongIds.length})</button>
          <button class="btn btn-ghost" id="backHubBtn">返回题库</button>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;font-size:16.5px;">逐题解析复盘</h2>
        ${items.map((q, i) => {
          const chosen = quizSession.answers[q.id];
          const ok = chosen === q.answer;
          return `
            <details class="exercise-item" ${ok ? "" : "open"}>
              <summary>
                <span class="badge ${ok ? "badge-green" : "badge-red"}" style="flex-shrink:0;">${ok ? "✓ 对" : "✗ 错"}</span>
                <span>${i + 1}. ${escapeHtml(q.question)}</span>
              </summary>
              <div class="exercise-ans">
                <div><strong>你的选择：</strong>${chosen !== undefined ? `${keys[chosen]}. ${escapeHtml(q.options[chosen])}` : "未作答"} &nbsp;|&nbsp; <strong>正确答案：</strong><span style="color:var(--green);font-weight:700;">${keys[q.answer]}. ${escapeHtml(q.options[q.answer])}</span></div>
                <div style="margin-top:6px;"><strong>解析：</strong>${q.explain}</div>
              </div>
            </details>
          `;
        }).join("")}
      </div>
    `;

    main.querySelector("#retryBtn").addEventListener("click", () => startQuiz(quizSession.mode, quizSession.filterChapter));
    main.querySelector("#toWrongBtn").addEventListener("click", () => startQuiz("wrong", "all"));
    main.querySelector("#backHubBtn").addEventListener("click", () => renderQuizHub(main));
  }

  /* ========================================================================
     5. Swipeable Mobile-First Flashcards
     ======================================================================== */
  function renderFlashcards(main, param) {
    if (param && param.chapter) {
      fcSession.filterChapter = param.chapter;
      fcSession.index = 0;
      fcSession.flipped = false;
    }

    let pool = window.REVIEW_DATA.flashcards.slice();
    if (fcSession.filterChapter !== "all") {
      pool = pool.filter(c => c.chapter === fcSession.filterChapter);
    }
    if (fcSession.onlyWeak) {
      pool = pool.filter(c => (state.flashcardLevel[c.id] || 1) < 3);
    }
    fcSession.items = pool;
    if (fcSession.index >= pool.length) fcSession.index = 0;

    const card = pool[fcSession.index];
    const chapOptions = window.REVIEW_DATA.chapters
      .filter(c => window.REVIEW_DATA.flashcards.some(f => f.chapter === c.id));
    const pct = pool.length ? Math.round(((fcSession.index + 1) / pool.length) * 100) : 100;

    main.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge badge-teal">手势滑动闪卡</span>
          <span class="badge badge-blue">点击翻面 · 左右滑动切卡</span>
        </div>
        <h1>高频考点闪卡背诵</h1>
        <div style="display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin-top:10px;">
          <select class="form-control" id="fcChapSel" style="flex:1;min-width:190px;max-width:280px;">
            <option value="all" ${fcSession.filterChapter === "all" ? "selected" : ""}>全部章节 (${window.REVIEW_DATA.flashcards.length}张)</option>
            ${chapOptions.map(c => `<option value="${c.id}" ${fcSession.filterChapter === c.id ? "selected" : ""}>${escapeHtml(c.shortCode)} ${escapeHtml(c.shortTitle || c.title)}</option>`).join("")}
          </select>
          <button class="chip ${fcSession.onlyWeak ? "active" : ""}" id="fcWeakToggle">只看未掌握</button>
          <span style="margin-left:auto;font-family:var(--font-mono);font-size:13px;color:var(--text-muted);font-weight:700;">
            ${pool.length ? `${fcSession.index + 1} / ${pool.length}` : "0 / 0"}
          </span>
        </div>
      </div>

      ${card ? (() => {
        const cInfo = window.REVIEW_DATA.chapters.find(c => c.id === card.chapter);
        const lvl = state.flashcardLevel[card.id] || 0;
        const lvlBadge = lvl === 3 ? `<span class="badge badge-green">已牢记</span>`
          : lvl === 2 ? `<span class="badge badge-amber">模糊</span>`
            : lvl === 1 ? `<span class="badge badge-red">不熟</span>`
              : `<span class="badge badge-gray">未学习</span>`;
        return `
          <div class="flashcard-stage">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="flashcard ${fcSession.flipped ? "flipped" : ""}" id="fcCard">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="badge badge-blue">${escapeHtml(cInfo ? `${cInfo.shortCode} ${cInfo.shortTitle || cInfo.title}` : card.chapter)}</span>
                ${lvlBadge}
              </div>
              <div class="flashcard-body">
                ${fcSession.flipped
                  ? `<div style="font-size:12px;color:var(--accent);font-weight:700;margin-bottom:8px;">参考答案 / 核心要点</div><div>${card.back}</div>`
                  : `<div style="font-size:12px;color:var(--text-muted);font-weight:700;margin-bottom:8px;">提问（点击卡片翻面 · 左右滑动切卡）</div><div>${escapeHtml(card.front)}</div>`}
              </div>
              <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;">
                <span>${fcSession.flipped ? "点击下方按钮标记熟练度：" : "先在脑中回想 3 秒再翻面"}</span>
                <span class="mono">${escapeHtml(card.id)}</span>
              </div>
            </div>

            <div class="fc-rate-grid">
              <button class="fc-rate-btn r1" data-fclvl="1">1 · 不熟</button>
              <button class="fc-rate-btn r2" data-fclvl="2">2 · 模糊</button>
              <button class="fc-rate-btn r3" data-fclvl="3">3 · 已牢记 ✓</button>
            </div>

            <div class="flashcard-controls">
              <button class="btn btn-secondary" id="fcPrev">← 上一张</button>
              <button class="btn btn-primary" id="fcFlip">${fcSession.flipped ? "翻回问题" : "显示答案"}</button>
              <button class="btn btn-secondary" id="fcNext">下一张 →</button>
            </div>
          </div>
        `;
      })() : `<div class="card" style="text-align:center;padding:38px;">🎉 该筛选条件下所有闪卡已全部牢记！</div>`}
    `;

    main.querySelector("#fcChapSel").addEventListener("change", e => {
      fcSession.filterChapter = e.target.value;
      fcSession.index = 0;
      fcSession.flipped = false;
      renderFlashcards(main);
    });
    main.querySelector("#fcWeakToggle").addEventListener("click", () => {
      fcSession.onlyWeak = !fcSession.onlyWeak;
      fcSession.index = 0;
      fcSession.flipped = false;
      renderFlashcards(main);
    });

    const cardEl = main.querySelector("#fcCard");
    if (cardEl && pool.length) {
      let sx = 0, sy = 0, swiped = false;
      cardEl.addEventListener("touchstart", e => {
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        swiped = false;
      }, { passive: true });
      cardEl.addEventListener("touchend", e => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          swiped = true;
          fcSession.index = dx < 0
            ? (fcSession.index + 1) % pool.length
            : (fcSession.index - 1 + pool.length) % pool.length;
          fcSession.flipped = false;
          renderFlashcards(main);
        }
      }, { passive: true });
      cardEl.addEventListener("click", () => {
        if (swiped) { swiped = false; return; }
        fcSession.flipped = !fcSession.flipped;
        renderFlashcards(main);
      });
    }

    main.querySelector("#fcFlip")?.addEventListener("click", () => {
      fcSession.flipped = !fcSession.flipped;
      renderFlashcards(main);
    });
    main.querySelector("#fcPrev")?.addEventListener("click", () => {
      fcSession.index = (fcSession.index - 1 + pool.length) % pool.length;
      fcSession.flipped = false;
      renderFlashcards(main);
    });
    main.querySelector("#fcNext")?.addEventListener("click", () => {
      fcSession.index = (fcSession.index + 1) % pool.length;
      fcSession.flipped = false;
      renderFlashcards(main);
    });
    main.querySelectorAll("[data-fclvl]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!card) return;
        state.flashcardLevel[card.id] = Number(btn.dataset.fclvl);
        bumpDailyActivity();
        saveState();
        fcSession.index = (fcSession.index + 1) % Math.max(1, pool.length);
        fcSession.flipped = false;
        renderFlashcards(main);
      });
    });
  }

  /* ========================================================================
     6. Global Search Modal (Ctrl+K)
     ======================================================================== */
  function openSearchModal() {
    const modal = document.getElementById("searchModal");
    modal.hidden = false;
    const inp = document.getElementById("globalSearchInput");
    inp.focus();
    inp.select();
    runGlobalSearch(inp.value);
  }

  function closeSearchModal() {
    document.getElementById("searchModal").hidden = true;
  }

  function runGlobalSearch(rawQuery) {
    const box = document.getElementById("searchResults");
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      box.innerHTML = `<div class="search-empty">输入关键词即可跨章节、SFR、指令、题库与闪卡实时检索。<br>试试：<code>TMOD</code>、<code>74LS373</code>、<code>DA A</code>、<code>波特率</code>、<code>ADC0809</code></div>`;
      return;
    }

    const hits = [];

    if (searchScope === "all" || searchScope === "chapter") {
      for (const ch of window.REVIEW_DATA.chapters) {
        ch.sections.forEach((sec, idx) => {
          const blob = [ch.title, sec.title, sec.intro || "", ...(sec.points || []), ...(sec.traps || []), ...(sec.codeExamples || []).map(e => e.title + " " + e.code)].join(" ").replace(/<[^>]+>/g, "");
          const pos = blob.toLowerCase().indexOf(q);
          if (pos !== -1) {
            const snippet = blob.slice(Math.max(0, pos - 28), pos + 82);
            hits.push({
              kind: "章节",
              title: `${ch.shortCode} ${ch.shortTitle || ch.title} → ${sec.title}`,
              snippet: (pos > 28 ? "…" : "") + snippet + "…",
              action: () => openChapter(ch.id, `sec-${idx}`)
            });
          }
        });
      }
    }

    if (searchScope === "all" || searchScope === "instruction") {
      for (const it of window.REVIEW_DATA.instructions) {
        const blob = `${it.mnem} ${it.cat} ${it.flags} ${it.desc}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({
            kind: "指令",
            title: `${it.mnem} (${it.cat} · ${it.cost})`,
            snippet: blob.slice(0, 105),
            action: () => { refInstQuery = it.mnem.split(" ")[0]; navigate("reference", "instructions"); }
          });
        }
      }
    }

    if (searchScope === "all" || searchScope === "sfr") {
      for (const s of window.REVIEW_DATA.sfrs) {
        const blob = `${s.sym} ${s.name} ${s.addr} ${s.desc}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({
            kind: "SFR",
            title: `${s.sym} (${s.name}) · 地址 ${s.addr}`,
            snippet: blob.slice(0, 105),
            action: () => navigate("reference", "sfrs")
          });
        }
      }
    }

    if (searchScope === "all" || searchScope === "quiz") {
      for (const qu of window.REVIEW_DATA.quizzes) {
        const blob = `${qu.question} ${qu.options.join(" ")} ${qu.explain}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({
            kind: "题库",
            title: qu.question.slice(0, 60) + (qu.question.length > 60 ? "…" : ""),
            snippet: qu.explain.replace(/<[^>]+>/g, "").slice(0, 95),
            action: () => navigate("quiz", { chapter: qu.chapter })
          });
        }
      }
    }

    if (searchScope === "all" || searchScope === "flashcard") {
      for (const fc of window.REVIEW_DATA.flashcards) {
        const blob = `${fc.front} ${fc.back}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({
            kind: "闪卡",
            title: fc.front,
            snippet: fc.back.replace(/<[^>]+>/g, "").slice(0, 95),
            action: () => navigate("flashcards", { chapter: fc.chapter })
          });
        }
      }
    }

    if (!hits.length) {
      box.innerHTML = `<div class="search-empty">未找到与「${escapeHtml(rawQuery)}」相关的内容。</div>`;
      return;
    }

    const capped = hits.slice(0, 30);
    box.innerHTML = capped.map((h, i) => `
      <button class="search-hit" data-hit="${i}">
        <div class="search-hit-title"><span class="badge badge-teal">${h.kind}</span><span>${escapeHtml(h.title)}</span></div>
        <div class="search-hit-snippet">${escapeHtml(h.snippet)}</div>
      </button>
    `).join("");

    box.querySelectorAll("[data-hit]").forEach(btn => {
      btn.addEventListener("click", () => {
        closeSearchModal();
        capped[Number(btn.dataset.hit)].action();
      });
    });
  }

  /* ========================================================================
     Bootstrap & Event Bindings
     ======================================================================== */
  function init() {
    applyTheme();
    updateGlobalProgressUI();

    document.querySelectorAll(".nav-item[data-view], .tab-btn[data-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        navigate(btn.dataset.view);
        closeMobileSidebar();
      });
    });

    const toggleTheme = () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    };
    document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);
    document.getElementById("mobileThemeBtn")?.addEventListener("click", toggleTheme);

    document.getElementById("openSidebarBtn")?.addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarBackdrop").classList.add("open");
    });
    document.getElementById("closeSidebarBtn")?.addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebarBackdrop")?.addEventListener("click", closeMobileSidebar);

    document.getElementById("printCheatBtn")?.addEventListener("click", () => window.print());

    document.getElementById("openSearchBtn")?.addEventListener("click", openSearchModal);
    document.getElementById("mobileSearchBtn")?.addEventListener("click", openSearchModal);
    document.getElementById("closeSearchBtn")?.addEventListener("click", closeSearchModal);
    document.getElementById("searchModal")?.addEventListener("click", e => {
      if (e.target.id === "searchModal") closeSearchModal();
    });
    document.getElementById("globalSearchInput")?.addEventListener("input", e => runGlobalSearch(e.target.value));
    document.querySelectorAll("#searchFilters .chip").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#searchFilters .chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        searchScope = btn.dataset.scope;
        runGlobalSearch(document.getElementById("globalSearchInput").value);
      });
    });

    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchModal();
        return;
      }
      if (e.key === "Escape" && !document.getElementById("searchModal").hidden) {
        closeSearchModal();
        return;
      }
      if (currentView === "flashcards" && document.getElementById("searchModal").hidden && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)) {
        if (e.code === "Space") {
          e.preventDefault();
          document.getElementById("fcFlip")?.click();
        } else if (e.key === "ArrowRight") {
          document.getElementById("fcNext")?.click();
        } else if (e.key === "ArrowLeft") {
          document.getElementById("fcPrev")?.click();
        } else if (["1","2","3"].includes(e.key)) {
          document.querySelector(`[data-fclvl="${e.key}"]`)?.click();
        }
      }
    });

    function handleHash() {
      const raw = (location.hash || "").replace(/^#/, "");
      if (!raw || raw === "dashboard") {
        navigate("dashboard", null, true);
      } else if (raw.startsWith("chapter/")) {
        const cid = raw.split("/")[1];
        if (window.REVIEW_DATA.chapters.some(c => c.id === cid)) openChapter(cid, null, true);
        else navigate("dashboard", null, true);
      } else if (raw.startsWith("labs")) {
        navigate("labs", raw.split("/")[1] || "memory", true);
      } else if (raw.startsWith("reference")) {
        navigate("reference", raw.split("/")[1] || "instructions", true);
      } else if (raw === "quiz") {
        navigate("quiz", null, true);
      } else if (raw === "flashcards") {
        navigate("flashcards", null, true);
      } else {
        navigate("dashboard", null, true);
      }
    }

    window.addEventListener("hashchange", handleHash);
    handleHash();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
