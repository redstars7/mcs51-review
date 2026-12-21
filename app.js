/* ==========================================================================
   微机原理与接口技术 · 极简按步复习路线主程序 (app.js)
   核心结构：从上到下严格按「第 1 步 → 第 5 步」顺序推进，零冗余干扰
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
  let currentView = "home";
  let currentChapterId = null;
  let chapterStudyMode = "full"; // full | cloze | cram
  let allSectionsCollapsed = false;

  let quizSession = {
    mode: "practice",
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
    } catch {}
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
    if (metaTheme) metaTheme.setAttribute("content", state.theme === "dark" ? "#0b1120" : "#0f766e");
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = state.theme === "dark" ? "☀" : "☾";
  }

  function updateHeader(isHome, crumbText) {
    const backBtn = document.getElementById("backHomeBtn");
    const brand = document.getElementById("homeBrand");
    const crumb = document.getElementById("pageCrumb");
    if (backBtn) backBtn.hidden = isHome;
    if (brand) brand.hidden = !isHome;
    if (crumb) {
      crumb.hidden = isHome;
      crumb.textContent = crumbText || "";
    }
  }

  function setHash(h) {
    if (location.hash !== h) {
      try { history.replaceState(null, "", h); } catch {}
    }
  }

  /* ========================================================================
     Navigation
     ======================================================================== */
  function navigate(view, param, fromHash) {
    if (quizSession.timerId) {
      clearInterval(quizSession.timerId);
      quizSession.timerId = null;
    }
    currentView = view;
    if (view !== "chapter") currentChapterId = null;

    const main = document.getElementById("mainContent");
    window.scrollTo({ top: 0, behavior: "instant" });

    if (view === "home") {
      if (!fromHash) setHash("#home");
      updateHeader(true);
      renderHomePipeline(main);
    } else if (view === "chapter") {
      openChapter(param || window.REVIEW_DATA.chapters[0]?.id, null, fromHash);
    } else if (view === "labs") {
      const labId = param || "memory";
      if (!fromHash) setHash(`#labs/${labId}`);
      updateHeader(false, "第 4 步 · 硬件计算器");
      window.LABS.render(main, labId);
    } else if (view === "reference") {
      const tab = param || refTab;
      if (!fromHash) setHash(`#reference/${tab}`);
      updateHeader(false, "第 4 步 · 速查一张表");
      renderReference(main, tab);
    } else if (view === "flashcards") {
      if (!fromHash) setHash("#flashcards");
      updateHeader(false, "第 4 步 · 高频闪卡");
      renderFlashcards(main, param);
    } else if (view === "quiz") {
      if (!fromHash) setHash("#quiz");
      updateHeader(false, "第 5 步 · 刷题与模拟考");
      if (param && param.chapter) startQuiz("practice", param.chapter);
      else if (param && param.mode) startQuiz(param.mode, param.chapter || "all");
      else startQuiz("quick10", "all");
    }
  }

  function openChapter(chapId, sectionAnchor, fromHash) {
    const chap = window.REVIEW_DATA.chapters.find(c => c.id === chapId);
    if (!chap) return;
    currentView = "chapter";
    currentChapterId = chap.id;
    allSectionsCollapsed = false;
    if (!fromHash) setHash(`#chapter/${chap.id}`);
    updateHeader(false, `${chap.shortCode} ${chap.shortTitle || chap.title}`);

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
     HOME: Strictly Ordered Top-to-Bottom 5-Step Review Pipeline
     ======================================================================== */
  function renderHomePipeline(main) {
    const chaps = window.REVIEW_DATA.chapters;
    const pptChaps = chaps.filter(c => c.track === "ppt");
    const extraChaps = chaps.filter(c => c.track === "book_extra");

    const step1 = pptChaps.filter(c => ["ch01","ch02","ch03","ch04","ch05"].includes(c.id));
    const step2 = pptChaps.filter(c => ["ch06","ch07","ch08"].includes(c.id));
    const step3 = pptChaps.filter(c => ["ch09","ch10","ch11","ch12"].includes(c.id));

    const donePpt = pptChaps.filter(c => state.masteredChapters[c.id]).length;
    const pct = Math.round((donePpt / pptChaps.length) * 100);
    const nextTodoChap = pptChaps.find(c => !state.masteredChapters[c.id]);

    const totalFC = window.REVIEW_DATA.flashcards.length;
    const doneFC = Object.values(state.flashcardLevel).filter(v => v === 3).length;
    const wrongCnt = state.wrongIds.length;
    const tfCnt = window.REVIEW_DATA.quizzes.filter(q => q.type === "判断题").length;

    const countDone = list => `${list.filter(c => state.masteredChapters[c.id]).length}/${list.length}`;

    const chapRowHtml = c => {
      const done = !!state.masteredChapters[c.id];
      const tag = c.priority === 3
        ? `<span class="badge badge-amber">必考</span>`
        : c.priority === 2
          ? `<span class="badge badge-blue">常考</span>`
          : `<span class="badge badge-gray">基础</span>`;
      return `
        <button class="row-item ${done ? "done" : ""}" data-chap="${c.id}">
          <span class="row-check">${done ? "✓" : ""}</span>
          <div class="row-body">
            <div class="row-title-line">
              <span class="row-code">${escapeHtml(c.shortCode)}</span>
              <span class="row-title">${escapeHtml(c.shortTitle || c.title)}</span>
              ${tag}
            </div>
            <div class="row-sub">${escapeHtml((c.tags || []).slice(0, 4).join(" · "))}</div>
          </div>
          <span class="row-arrow">›</span>
        </button>
      `;
    };

    const continueLabel = nextTodoChap
      ? `继续学习：${nextTodoChap.shortCode} ${nextTodoChap.shortTitle} →`
      : wrongCnt > 0
        ? `核心章节已全通，去消灭 ${wrongCnt} 道错题 →`
        : "全部章节已学完，开始 25 题模拟考 →";

    main.innerHTML = `
      <!-- 顶部简洁总进度 -->
      <section class="summary-banner">
        <div class="summary-top">
          <div>
            <h1 class="summary-title">微机原理与接口技术 · 5 步复习</h1>
            <p class="summary-sub">按下面第 1 步到第 5 步从上往下学即可（同步 12 讲 PPT 与教材）</p>
          </div>
          <div class="summary-pct">${pct}%</div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="summary-meta-row">
          <div class="summary-counters">
            <span>核心章 <strong>${donePpt}/12</strong></span>
            <span>闪卡 <strong>${doneFC}/${totalFC}</strong></span>
            <span>错题 <strong>${wrongCnt}</strong></span>
          </div>
          <button class="btn btn-primary btn-sm" id="continueBtn">${escapeHtml(continueLabel)}</button>
        </div>
      </section>

      <!-- 第 1 步：基础与汇编 -->
      <section class="step-block">
        <div class="step-header">
          <div class="step-num">1</div>
          <div class="step-head-text">
            <h2 class="step-title">第 1 步 · 打牢基础：硬件结构与汇编</h2>
            <p class="step-desc">先吃透 8051 片内 RAM/SFR、寻址方式、标志位和伪指令</p>
          </div>
          <span class="step-status">${countDone(step1)}</span>
        </div>
        <div class="step-list">
          ${step1.map(chapRowHtml).join("")}
        </div>
      </section>

      <!-- 第 2 步：扩展与人机接口 -->
      <section class="step-block">
        <div class="step-header">
          <div class="step-num s2">2</div>
          <div class="step-head-text">
            <h2 class="step-title">第 2 步 · 攻克扩展：存储器、I/O 与显示</h2>
            <p class="step-desc">重点掌握 74LS373/138 地址译码、按键消抖和数码管动态扫描</p>
          </div>
          <span class="step-status">${countDone(step2)}</span>
        </div>
        <div class="step-list">
          ${step2.map(chapRowHtml).join("")}
        </div>
      </section>

      <!-- 第 3 步：四大核心外设（期末大题） -->
      <section class="step-block">
        <div class="step-header">
          <div class="step-num s3">3</div>
          <div class="step-head-text">
            <h2 class="step-title">第 3 步 · 拿满大题：中断、定时、模拟、串口</h2>
            <p class="step-desc">期末分值最高！每章都有必考配置字、计算公式与编程题</p>
          </div>
          <span class="step-status">${countDone(step3)}</span>
        </div>
        <div class="step-list">
          ${step3.map(chapRowHtml).join("")}
        </div>
        <details class="extra-collapse">
          <summary>
            <span>▸ 教材拓展选读（C51 / 数字测频 / 可靠性 / 综合设计题，共 4 章）</span>
            <span class="mono" style="font-size:12px;">${countDone(extraChaps)}</span>
          </summary>
          <div class="step-list">
            ${extraChaps.map(chapRowHtml).join("")}
          </div>
        </details>
      </section>

      <!-- 第 4 步：练计算 + 查表格 + 背闪卡 -->
      <section class="step-block">
        <div class="step-header">
          <div class="step-num s4">4</div>
          <div class="step-head-text">
            <h2 class="step-title">第 4 步 · 练计算 &amp; 背考点</h2>
            <p class="step-desc">亲手验算定时器/波特率/译码大题，再快速过一遍速查表和闪卡</p>
          </div>
        </div>

        <div class="step-sub-group">
          <div class="step-sub-label">⚙ 互动硬件计算器（考前必练）</div>
          <div class="pill-grid">
            <button class="tool-pill" data-lab="memory">RAM 与 SFR</button>
            <button class="tool-pill" data-lab="timer">定时器初值</button>
            <button class="tool-pill" data-lab="uart">串口波特率</button>
            <button class="tool-pill" data-lab="decoder">地址译码器</button>
            <button class="tool-pill" data-lab="led">数码管段码</button>
            <button class="tool-pill" data-lab="ppi8255">8255A控制字</button>
          </div>
        </div>

        <div class="step-sub-group">
          <div class="step-sub-label">⊞ 考前速查一张表</div>
          <div class="pill-grid two">
            <button class="tool-pill" data-ref="instructions">指令与标志位</button>
            <button class="tool-pill" data-ref="sfrs">SFR 复位初值</button>
            <button class="tool-pill" data-ref="vectors">中断入口 &amp; P3</button>
            <button class="tool-pill" data-ref="formulas">12 条必背公式</button>
          </div>
        </div>

        <div class="step-list">
          <button class="row-item" id="openFlashcardsRow">
            <span class="row-check" style="border-color:var(--purple);color:var(--purple);">❐</span>
            <div class="row-body">
              <div class="row-title-line">
                <span class="row-title">滑动背高频考点闪卡</span>
                <span class="badge badge-purple">已牢记 ${doneFC} / ${totalFC}</span>
              </div>
              <div class="row-sub">支持手机左右滑动切卡、点击翻面，专攻未掌握考点</div>
            </div>
            <span class="row-arrow">›</span>
          </button>
        </div>
      </section>

      <!-- 第 5 步：考前刷题与模拟考验收 -->
      <section class="step-block">
        <div class="step-header">
          <div class="step-num s5">5</div>
          <div class="step-head-text">
            <h2 class="step-title">第 5 步 · 考前验收：刷题排雷与模拟考</h2>
            <p class="step-desc">先排概念坑，再清错题，最后做一次 25 题限时模拟</p>
          </div>
          <span class="step-status">共 ${window.REVIEW_DATA.quizzes.length} 题</span>
        </div>
        <div class="step-list">
          <button class="row-item" data-qmode="tf">
            <span class="row-check" style="border-color:var(--blue);color:var(--blue);">1</span>
            <div class="row-body">
              <div class="row-title-line">
                <span class="row-title">高频判断题排雷</span>
                <span class="badge badge-blue">${tfCnt} 题</span>
              </div>
              <div class="row-sub">专治哈佛结构、DA A、量化误差、方式1重装等高频考坑</div>
            </div>
            <span class="row-arrow">›</span>
          </button>

          <button class="row-item" data-qmode="quick10">
            <span class="row-check" style="border-color:var(--accent);color:var(--accent);">2</span>
            <div class="row-body">
              <div class="row-title-line">
                <span class="row-title">随手刷 10 题（随机自测）</span>
                <span class="badge badge-teal">3 分钟</span>
              </div>
              <div class="row-sub">全库随机抽 10 题，做一题立刻看解析</div>
            </div>
            <span class="row-arrow">›</span>
          </button>

          <button class="row-item" data-qmode="wrong" ${wrongCnt === 0 ? "disabled" : ""}>
            <span class="row-check" style="border-color:var(--red);color:var(--red);">3</span>
            <div class="row-body">
              <div class="row-title-line">
                <span class="row-title">复盘错题本</span>
                <span class="badge ${wrongCnt > 0 ? "badge-red" : "badge-green"}">${wrongCnt > 0 ? `待消灭 ${wrongCnt} 题` : "0 错题"}</span>
              </div>
              <div class="row-sub">${wrongCnt > 0 ? "重做答错的题，做对后可一键移出错题本" : "目前没有错题，先去刷一组题吧"}</div>
            </div>
            <span class="row-arrow">›</span>
          </button>

          <button class="row-item" data-qmode="mock">
            <span class="row-check" style="border-color:var(--green);color:var(--green);">4</span>
            <div class="row-body">
              <div class="row-title-line">
                <span class="row-title">期末 25 题限时模拟考</span>
                <span class="badge badge-amber">30 分钟</span>
              </div>
              <div class="row-sub">全真交卷打分 + 逐题解析复盘，检验最终备考水平</div>
            </div>
            <span class="row-arrow">›</span>
          </button>
        </div>
      </section>
    `;

    main.querySelector("#continueBtn").addEventListener("click", () => {
      if (nextTodoChap) openChapter(nextTodoChap.id);
      else if (wrongCnt > 0) navigate("quiz", { mode: "wrong" });
      else navigate("quiz", { mode: "mock" });
    });

    main.querySelectorAll("[data-chap]").forEach(btn => {
      btn.addEventListener("click", () => openChapter(btn.dataset.chap));
    });
    main.querySelectorAll("[data-lab]").forEach(btn => {
      btn.addEventListener("click", () => navigate("labs", btn.dataset.lab));
    });
    main.querySelectorAll("[data-ref]").forEach(btn => {
      btn.addEventListener("click", () => navigate("reference", btn.dataset.ref));
    });
    main.querySelector("#openFlashcardsRow").addEventListener("click", () => {
      fcSession.filterChapter = "all";
      fcSession.onlyWeak = false;
      fcSession.index = 0;
      fcSession.flipped = false;
      navigate("flashcards");
    });
    main.querySelectorAll("[data-qmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        navigate("quiz", { mode: btn.dataset.qmode });
      });
    });
  }

  /* ========================================================================
     CHAPTER VIEW: Single-Column Guided Study (Read/Cloze -> Exercises -> Check -> Next)
     ======================================================================== */
  function renderChapterView(main, chap) {
    const chapters = window.REVIEW_DATA.chapters;
    const idx = chapters.findIndex(c => c.id === chap.id);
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
      <div class="chapter-head-card">
        <div class="chapter-head-badges">
          <span class="badge badge-teal mono">${escapeHtml(chap.shortCode)}</span>
          <span class="badge badge-blue">📑 ${escapeHtml(chap.pptRef)}</span>
          <span class="badge badge-purple">📘 ${escapeHtml(chap.bookRef)}</span>
        </div>
        <h1>${escapeHtml(chap.title)}</h1>
        <p>${escapeHtml(chap.summary)}</p>
      </div>

      <!-- Sticky Study Mode Switcher -->
      <div class="study-mode-bar">
        <div class="segmented-control" role="tablist" aria-label="本章复习方式">
          <button class="seg-btn ${chapterStudyMode === "full" ? "active" : ""}" data-smode="full">📖 正常阅读</button>
          <button class="seg-btn ${chapterStudyMode === "cloze" ? "active" : ""}" data-smode="cloze">🙈 挖空背诵</button>
          <button class="seg-btn ${chapterStudyMode === "cram" ? "active" : ""}" data-smode="cram">⚡ 只看考坑</button>
        </div>
        <div class="mode-tools">
          ${isCloze ? `
            <button class="btn btn-secondary btn-sm" id="revealAllClozeBtn">显示全部</button>
            <button class="btn btn-ghost btn-sm" id="hideAllClozeBtn">重新挖空</button>
          ` : ""}
          <button class="btn btn-ghost btn-sm" id="toggleAllSecBtn">${allSectionsCollapsed ? "展开小节" : "折叠小节"}</button>
        </div>
      </div>

      ${isCloze ? `
        <div class="cloze-hint-bar">
          <span>💡 点击任意蓝色挖空块即可揭晓答案</span>
          <span class="mono" id="clozeCounter">0 / 0</span>
        </div>
      ` : ""}

      ${isCram ? `
        <div class="cloze-hint-bar" style="background:var(--amber-soft);border-color:var(--amber-border);color:var(--amber);">
          <span>⚡ 仅保留寄存器位图、必背公式、高频考坑与重点习题</span>
        </div>
      ` : ""}

      <div id="chapterStudyBody" class="${isCloze ? "cloze-mode" : ""}">
        ${renderedSections.length ? renderedSections.join("") : `<div class="card" style="margin-bottom:12px;">本章无单独考坑/公式卡片，请切换「正常阅读」或「挖空背诵」。</div>`}

        ${displayExercises.length ? `
          <section class="study-section ${allSectionsCollapsed ? "collapsed" : ""}" id="sec-exercises">
            <button class="study-section-head" data-toggle-sec>
              <span class="study-section-title"><span class="sec-idx">习题</span> 教材课后习题精解 (${displayExercises.length})</span>
              <span class="sec-chevron">▼</span>
            </button>
            <div class="study-section-body">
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

      <section class="study-section notes-box collapsed" id="sec-notes">
        <button class="study-section-head" data-toggle-sec>
          <span class="study-section-title"><span class="sec-idx">笔记</span> 记一条本章个人笔记${state.notes[chap.id] ? "（已记录）" : ""}</span>
          <span class="sec-chevron">▼</span>
        </button>
        <div class="study-section-body">
          <textarea id="chapterNoteArea" placeholder="记下老师划的重点或自己易错的地方，自动保存...">${escapeHtml(state.notes[chap.id] || "")}</textarea>
        </div>
      </section>

      <!-- 学完本章：自测 + 打钩 + 进下一章 -->
      <section class="chapter-finish-card">
        <div style="font-size:14px;font-weight:800;">学完本章了？马上做两件小事巩固：</div>
        <div class="chapter-finish-actions">
          ${chapQuizCount ? `<button class="btn btn-secondary btn-sm" id="chapQuizBtn">✓ 刷本章 ${chapQuizCount} 道题</button>` : ""}
          ${chapFcCount ? `<button class="btn btn-secondary btn-sm" id="chapFcBtn">❐ 背本章 ${chapFcCount} 张闪卡</button>` : ""}
          ${chap.relatedLab ? `<button class="btn btn-secondary btn-sm" id="chapLabBtn">⚙ 打开本章计算器</button>` : ""}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
          <button class="btn ${done ? "btn-secondary" : "btn-primary"}" id="toggleMasterBtn" style="flex:1;">
            ${done ? "✓ 已学完（点此取消）" : "✓ 标记本章已学完"}
          </button>
          ${nextChap ? `<button class="btn btn-primary" id="nextChapBtn" style="flex:1;">下一章：${escapeHtml(nextChap.shortCode)} →</button>` : `<button class="btn btn-primary" id="backStepBtn" style="flex:1;">返回步骤列表 →</button>`}
        </div>
      </section>
    `;

    main.querySelectorAll("[data-smode]").forEach(btn => {
      btn.addEventListener("click", () => {
        chapterStudyMode = btn.dataset.smode;
        renderChapterView(main, chap);
      });
    });

    main.querySelectorAll("[data-toggle-sec]").forEach(btn => {
      btn.addEventListener("click", () => btn.closest(".study-section")?.classList.toggle("collapsed"));
    });

    main.querySelector("#toggleAllSecBtn")?.addEventListener("click", () => {
      allSectionsCollapsed = !allSectionsCollapsed;
      main.querySelectorAll("#chapterStudyBody .study-section").forEach(sec => {
        sec.classList.toggle("collapsed", allSectionsCollapsed);
      });
      main.querySelector("#toggleAllSecBtn").textContent = allSectionsCollapsed ? "展开小节" : "折叠小节";
    });

    if (isCloze) setupClozeTargets(main);

    main.querySelector("#toggleMasterBtn").addEventListener("click", () => {
      state.masteredChapters[chap.id] = !state.masteredChapters[chap.id];
      saveState();
      renderChapterView(main, chap);
    });
    main.querySelector("#chapQuizBtn")?.addEventListener("click", () => navigate("quiz", { chapter: chap.id }));
    main.querySelector("#chapFcBtn")?.addEventListener("click", () => navigate("flashcards", { chapter: chap.id }));
    main.querySelector("#chapLabBtn")?.addEventListener("click", () => navigate("labs", chap.relatedLab));
    main.querySelector("#nextChapBtn")?.addEventListener("click", () => {
      if (!state.masteredChapters[chap.id]) {
        state.masteredChapters[chap.id] = true;
        saveState();
      }
      openChapter(nextChap.id);
    });
    main.querySelector("#backStepBtn")?.addEventListener("click", () => navigate("home"));

    const noteArea = main.querySelector("#chapterNoteArea");
    noteArea.addEventListener("input", () => {
      state.notes[chap.id] = noteArea.value;
      saveState();
    });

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
    const candidates = body.querySelectorAll(".point-list strong, .point-list code, .callout strong, .callout code, .data-table td strong, .data-table td code, .exercise-ans strong, .exercise-ans code");
    const targets = [];
    candidates.forEach(el => {
      if (el.closest(".cloze-target") || el.closest(".callout-title") || el.closest(".code-card")) return;
      el.classList.add("cloze-target");
      el.setAttribute("tabindex", "0");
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
          ${ex.explain ? `<p style="margin:-4px 0 11px;font-size:13px;color:var(--text-secondary);"><strong>解析：</strong>${ex.explain}</p>` : ""}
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
     REFERENCE SHEET VIEW
     ======================================================================== */
  function renderReference(main, initialTab) {
    if (initialTab) refTab = initialTab;
    const tabs = [
      { id: "instructions", label: "指令与标志位" },
      { id: "sfrs", label: "SFR 初值" },
      { id: "vectors", label: "中断与 P3" },
      { id: "formulas", label: "12 条公式" }
    ];

    main.innerHTML = `
      <div class="chapter-hero">
        <h1>MCS-51 考前速查一张表</h1>
        <p class="chapter-hero-desc">汇总指令标志位、SFR 复位初值、中断向量入口、P3 第二功能与 12 条必背公式。</p>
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
        <div style="display:flex;flex-direction:column;gap:9px;margin-bottom:12px;">
          <input type="text" class="form-control" id="instFilterInput" placeholder="输入指令筛选，如 MOVC / DA / CJNE..." value="${escapeHtml(refInstQuery)}" />
          <div class="scroll-chips">
            ${cats.map(c => `<button class="chip ${refInstCat === c ? "active" : ""}" data-icat="${c}">${c === "all" ? "全部" : c}</button>`).join("")}
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>助记符</th><th>分类</th><th>字节/周期</th><th>标志位</th><th>功能与考坑</th></tr>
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
          <td class="mono" style="font-size:12px;white-space:nowrap;">${escapeHtml(it.flags)}</td>
          <td>${it.desc}</td>
        </tr>
      `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">未匹配到指令</td></tr>`;
    };

    root.querySelectorAll("[data-icat]").forEach(b => {
      b.addEventListener("click", () => { refInstCat = b.dataset.icat; renderInstRef(root); });
    });
    root.querySelector("#instFilterInput").addEventListener("input", e => { refInstQuery = e.target.value; drawRows(); });
    drawRows();
  }

  function renderSfrRef(root) {
    root.innerHTML = `
      <div class="card">
        <div class="callout" style="margin-top:0;">
          <div class="callout-title">💡 位寻址口诀</div>
          <div>字节地址末位为 <code>0H</code> 或 <code>8H</code>（能被 8 整除）才可位寻址！<strong>TMOD(89H)、PCON(87H)、SP(81H)、SBUF(99H)</strong> 均不可位寻址。</div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>符号</th><th>名称</th><th>地址</th><th>位寻址</th><th>复位值</th><th>核心考点</th></tr></thead>
            <tbody>
              ${window.REVIEW_DATA.sfrs.map(s => `
                <tr>
                  <td class="mono" style="font-weight:800;color:var(--accent);">${escapeHtml(s.sym)}</td>
                  <td style="white-space:nowrap;">${escapeHtml(s.name)}</td>
                  <td class="mono" style="font-weight:700;">${escapeHtml(s.addr)}</td>
                  <td>${s.bitAddr ? `<span class="badge badge-green">可</span>` : `<span class="badge badge-gray">仅字节</span>`}</td>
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
      <div class="card" style="margin-bottom:12px;">
        <h2 style="margin-top:0;font-size:16px;">8051 五大中断源与自然优先级</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>顺序</th><th>中断源</th><th>入口</th><th>允许/优先</th><th>标志与清除方式</th></tr></thead>
            <tbody>
              ${window.REVIEW_DATA.interruptVectors.map(v => `
                <tr>
                  <td class="mono" style="font-weight:700;">${escapeHtml(v.order)}</td>
                  <td style="white-space:nowrap;"><strong>${escapeHtml(v.source)}</strong></td>
                  <td class="mono" style="font-weight:800;color:var(--blue);">${escapeHtml(v.vector)}</td>
                  <td class="mono">${escapeHtml(v.ie)} / ${escapeHtml(v.ip)}</td>
                  <td>${v.clear}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h2 style="margin-top:0;font-size:16px;">P3 口第二功能（必背）</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>引脚</th><th>功能</th><th>说明</th></tr></thead>
            <tbody>
              ${window.REVIEW_DATA.p3AltFunctions.map(p => `
                <tr>
                  <td class="mono" style="font-weight:700;white-space:nowrap;">${escapeHtml(p.pin)}</td>
                  <td class="mono" style="font-weight:800;color:var(--accent);">${escapeHtml(p.alt)}</td>
                  <td>${escapeHtml(p.desc)}</td>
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
            <span class="badge badge-teal" style="margin-bottom:6px;">${escapeHtml(f.chap)}</span>
            <h3 style="margin:0 0 6px;font-size:15px;">${escapeHtml(f.title)}</h3>
            <div class="formula-box">${escapeHtml(f.expr)}</div>
            <p style="margin:7px 0 0;font-size:13px;color:var(--text-secondary);">${f.note}</p>
          </div>
        `).join("")}
      </div>
    `;
  }

  /* ========================================================================
     QUIZ RUNNER (TF / Quick10 / Chapter / Wrong / Mock)
     ======================================================================== */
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
    if (mode === "wrong") pool = pool.filter(q => state.wrongIds.includes(q.id));
    else if (mode === "tf") pool = shuffle(pool.filter(q => q.type === "判断题"));
    else if (mode === "quick10") pool = shuffle(pool).slice(0, Math.min(10, pool.length));
    else if (mode === "mock") pool = shuffle(pool).slice(0, Math.min(25, pool.length));
    else if (chapterId && chapterId !== "all") pool = pool.filter(q => q.chapter === chapterId);
    else pool = shuffle(pool);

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
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderQuizRunner(main) {
    if (!quizSession.items.length) {
      main.innerHTML = `<div class="card"><h3>当前没有待刷题目</h3><button class="btn btn-primary" id="backHomeEmpty">返回复习步骤</button></div>`;
      main.querySelector("#backHomeEmpty").addEventListener("click", () => navigate("home"));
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
      mock: "期末 25 题模拟",
      wrong: "错题本复盘",
      quick10: "随手刷 10 题",
      tf: "高频判断题排雷",
      practice: "本章随堂自测"
    }[quizSession.mode] || "刷题";

    main.innerHTML = `
      <div class="quiz-toolbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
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
            <div><strong>解析：</strong>${q.explain}</div>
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
          if (idx === q.answer) state.quizStats.correct++;
          else if (!state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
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
        if (chosen === q.answer) state.quizStats.correct++;
        else if (!state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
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
        <h1>${score >= 85 ? "非常扎实，继续保持！" : score >= 60 ? "已过及格线，重点复盘下方错题" : "发现薄弱点，先看下面解析"}</h1>
        <div class="chapter-hero-toolbar">
          <button class="btn btn-primary" id="retryBtn">再练一组</button>
          ${state.wrongIds.length > 0 ? `<button class="btn btn-secondary" id="toWrongBtn">去消灭错题 (${state.wrongIds.length})</button>` : ""}
          <button class="btn btn-ghost" id="backHomeSumBtn">返回步骤列表</button>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;font-size:16px;">逐题解析复盘</h2>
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
    main.querySelector("#toWrongBtn")?.addEventListener("click", () => startQuiz("wrong", "all"));
    main.querySelector("#backHomeSumBtn").addEventListener("click", () => navigate("home"));
  }

  /* ========================================================================
     FLASHCARDS VIEW (Swipeable)
     ======================================================================== */
  function renderFlashcards(main, param) {
    if (param && param.chapter) {
      fcSession.filterChapter = param.chapter;
      fcSession.index = 0;
      fcSession.flipped = false;
    }

    let pool = window.REVIEW_DATA.flashcards.slice();
    if (fcSession.filterChapter !== "all") pool = pool.filter(c => c.chapter === fcSession.filterChapter);
    if (fcSession.onlyWeak) pool = pool.filter(c => (state.flashcardLevel[c.id] || 1) < 3);
    fcSession.items = pool;
    if (fcSession.index >= pool.length) fcSession.index = 0;

    const card = pool[fcSession.index];
    const chapOptions = window.REVIEW_DATA.chapters.filter(c => window.REVIEW_DATA.flashcards.some(f => f.chapter === c.id));
    const pct = pool.length ? Math.round(((fcSession.index + 1) / pool.length) * 100) : 100;

    main.innerHTML = `
      <div class="chapter-hero">
        <h1>高频考点滑动闪卡</h1>
        <p class="chapter-hero-desc">点卡片翻面，手机左右滑动切换下一张。</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <select class="form-control" id="fcChapSel" style="flex:1;min-width:180px;">
            <option value="all" ${fcSession.filterChapter === "all" ? "selected" : ""}>全部章节 (${window.REVIEW_DATA.flashcards.length}张)</option>
            ${chapOptions.map(c => `<option value="${c.id}" ${fcSession.filterChapter === c.id ? "selected" : ""}>${escapeHtml(c.shortCode)} ${escapeHtml(c.shortTitle || c.title)}</option>`).join("")}
          </select>
          <button class="chip ${fcSession.onlyWeak ? "active" : ""}" id="fcWeakToggle">只看未牢记</button>
          <span class="mono" style="font-size:13px;color:var(--text-muted);font-weight:700;">${pool.length ? `${fcSession.index + 1}/${pool.length}` : "0/0"}</span>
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
                  ? `<div style="font-size:12px;color:var(--accent);font-weight:700;margin-bottom:8px;">参考答案</div><div>${card.back}</div>`
                  : `<div style="font-size:12px;color:var(--text-muted);font-weight:700;margin-bottom:8px;">提问（点击翻面 · 左右滑动切卡）</div><div>${escapeHtml(card.front)}</div>`}
              </div>
              <div style="font-size:12px;color:var(--text-muted);">${fcSession.flipped ? "选一下掌握程度：" : "先在脑中回想 3 秒再点翻面"}</div>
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
      })() : `<div class="card" style="text-align:center;padding:34px;">🎉 这些闪卡已经全部牢记了！</div>`}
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

    main.querySelector("#fcFlip")?.addEventListener("click", () => { fcSession.flipped = !fcSession.flipped; renderFlashcards(main); });
    main.querySelector("#fcPrev")?.addEventListener("click", () => { fcSession.index = (fcSession.index - 1 + pool.length) % pool.length; fcSession.flipped = false; renderFlashcards(main); });
    main.querySelector("#fcNext")?.addEventListener("click", () => { fcSession.index = (fcSession.index + 1) % pool.length; fcSession.flipped = false; renderFlashcards(main); });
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
     GLOBAL SEARCH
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
      box.innerHTML = `<div class="search-empty">试试搜索：<code>TMOD</code>、<code>74LS373</code>、<code>DA A</code>、<code>波特率</code>、<code>ADC0809</code></div>`;
      return;
    }
    const hits = [];

    if (searchScope === "all" || searchScope === "chapter") {
      for (const ch of window.REVIEW_DATA.chapters) {
        ch.sections.forEach((sec, idx) => {
          const blob = [ch.title, sec.title, sec.intro || "", ...(sec.points || []), ...(sec.traps || [])].join(" ").replace(/<[^>]+>/g, "");
          const pos = blob.toLowerCase().indexOf(q);
          if (pos !== -1) {
            hits.push({
              kind: "章节",
              title: `${ch.shortCode} ${ch.shortTitle || ch.title} → ${sec.title}`,
              snippet: (pos > 24 ? "…" : "") + blob.slice(Math.max(0, pos - 24), pos + 78) + "…",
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
            title: `${it.mnem} (${it.cost})`,
            snippet: blob.slice(0, 95),
            action: () => { refInstQuery = it.mnem.split(" ")[0]; navigate("reference", "instructions"); }
          });
        }
      }
    }
    if (searchScope === "all" || searchScope === "sfr") {
      for (const s of window.REVIEW_DATA.sfrs) {
        const blob = `${s.sym} ${s.name} ${s.addr} ${s.desc}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({ kind: "SFR", title: `${s.sym} (${s.name}) · ${s.addr}`, snippet: blob.slice(0, 95), action: () => navigate("reference", "sfrs") });
        }
      }
    }
    if (searchScope === "all" || searchScope === "quiz") {
      for (const qu of window.REVIEW_DATA.quizzes) {
        const blob = `${qu.question} ${qu.explain}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({ kind: "题库", title: qu.question.slice(0, 56) + "…", snippet: qu.explain.replace(/<[^>]+>/g, "").slice(0, 90), action: () => navigate("quiz", { chapter: qu.chapter }) });
        }
      }
    }
    if (searchScope === "all" || searchScope === "flashcard") {
      for (const fc of window.REVIEW_DATA.flashcards) {
        const blob = `${fc.front} ${fc.back}`.replace(/<[^>]+>/g, "");
        if (blob.toLowerCase().includes(q)) {
          hits.push({ kind: "闪卡", title: fc.front, snippet: fc.back.replace(/<[^>]+>/g, "").slice(0, 90), action: () => navigate("flashcards", { chapter: fc.chapter }) });
        }
      }
    }

    if (!hits.length) {
      box.innerHTML = `<div class="search-empty">未找到「${escapeHtml(rawQuery)}」相关内容。</div>`;
      return;
    }

    const capped = hits.slice(0, 28);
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
     BOOTSTRAP
     ======================================================================== */
  function init() {
    applyTheme();

    document.getElementById("backHomeBtn")?.addEventListener("click", () => navigate("home"));
    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    });

    document.getElementById("openSearchBtn")?.addEventListener("click", openSearchModal);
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
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearchModal(); return; }
      if (e.key === "Escape" && !document.getElementById("searchModal").hidden) { closeSearchModal(); return; }
      if (currentView === "flashcards" && document.getElementById("searchModal").hidden && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)) {
        if (e.code === "Space") { e.preventDefault(); document.getElementById("fcFlip")?.click(); }
        else if (e.key === "ArrowRight") document.getElementById("fcNext")?.click();
        else if (e.key === "ArrowLeft") document.getElementById("fcPrev")?.click();
        else if (["1","2","3"].includes(e.key)) document.querySelector(`[data-fclvl="${e.key}"]`)?.click();
      }
    });

    function handleHash() {
      const raw = (location.hash || "").replace(/^#/, "");
      if (!raw || raw === "home" || raw === "dashboard") navigate("home", null, true);
      else if (raw.startsWith("chapter/")) {
        const cid = raw.split("/")[1];
        if (window.REVIEW_DATA.chapters.some(c => c.id === cid)) openChapter(cid, null, true);
        else navigate("home", null, true);
      } else if (raw.startsWith("labs")) navigate("labs", raw.split("/")[1] || "memory", true);
      else if (raw.startsWith("reference")) navigate("reference", raw.split("/")[1] || "instructions", true);
      else if (raw === "flashcards") navigate("flashcards", null, true);
      else if (raw === "quiz") navigate("quiz", null, true);
      else navigate("home", null, true);
    }

    window.addEventListener("hashchange", handleHash);
    handleHash();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
