/* ==========================================================================
   交互式 8051 硬件与计算实验室 (labs.js)
   包含 6 个紧扣本课程 PPT 与教材的交互式工具：
   1. 8051 片内 RAM & SFR 交互式存储地图
   2. 定时器/计数器初值 & TMOD 配置计算器
   3. 串行口 UART 波特率 & SCON/PCON 配置计算器
   4. 存储器/I/O 扩展与 74LS138 地址译码可视化器（遵循课程未用位约定）
   5. LED 数码管段码交互生成器（共阴/共阳 + 7段点击）
   6. 8255A 方式控制字 & PC 置位/复位控制字生成器
   ========================================================================== */

window.LABS = (function () {
  let activeLab = "memory";
  let selectedBank = 0; // RS1 RS0 = 00..11
  let selectedSfrAddr = "D0H";
  let segState = { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 0, dp: 0 };
  let segType = "cc"; // cc = 共阴极, ca = 共阳极

  const LAB_LIST = [
    { id: "memory", label: "① 片内RAM与SFR地图" },
    { id: "timer", label: "② 定时器初值与TMOD计算" },
    { id: "uart", label: "③ 串口波特率与误差计算" },
    { id: "decoder", label: "④ 存储器/IO地址译码器" },
    { id: "led", label: "⑤ 数码管段码交互生成器" },
    { id: "ppi8255", label: "⑥ 8255A控制字生成器" }
  ];

  const SFR_INFO = {
    "80H": { sym: "P0", name: "P0口锁存器", bit: true, reset: "FFH", bits: ["P0.7","P0.6","P0.5","P0.4","P0.3","P0.2","P0.1","P0.0"], note: "漏极开路双向口；作普通I/O需外接上拉电阻；总线扩展时分时复用 A0~A7 与 D0~D7（无需上拉电阻）。" },
    "81H": { sym: "SP", name: "堆栈指针", bit: false, reset: "07H", bits: null, note: "复位初值 07H，故默认堆栈从 08H 起（与第1组工作寄存器重叠），实际程序常设为 30H~6FH。" },
    "82H": { sym: "DPL", name: "数据指针低8位", bit: false, reset: "00H", bits: null, note: "与 DPH 组成 16 位 DPTR，用于 MOVX 访问64KB外RAM、MOVC 查表及 JMP @A+DPTR 散转。" },
    "83H": { sym: "DPH", name: "数据指针高8位", bit: false, reset: "00H", bits: null, note: "数据指针 DPTR 的高 8 位字节。" },
    "87H": { sym: "PCON", name: "电源控制寄存器", bit: false, reset: "0xxxxxxx", bits: ["SMOD","—","—","—","GF1","GF0","PD","IDL"], note: "不可位寻址！D7=SMOD（波特率加倍位）；D1=PD（掉电模式）；D0=IDL（空闲/待机模式）。" },
    "88H": { sym: "TCON", name: "定时器/外部中断控制", bit: true, reset: "00H", bits: ["TF1","TR1","TF0","TR0","IE1","IT1","IE0","IT0"], note: "高4位控制 T1/T0 启停与溢出标志；低4位控制 /INT1、/INT0 触发方式(0低电平/1下降沿)与中断标志。" },
    "89H": { sym: "TMOD", name: "定时器工作方式寄存器", bit: false, reset: "00H", bits: ["GATE","C/T","M1","M0","GATE","C/T","M1","M0"], note: "不可位寻址！高4位控 T1，低4位控 T0。C/T=0定时/1计数；M1M0: 00方式0, 01方式1(16位), 10方式2(8位自动重装), 11方式3。" },
    "8AH": { sym: "TL0", name: "定时器0低8位", bit: false, reset: "00H", bits: null, note: "T0 计数器低字节（方式2中实际参与计数）。" },
    "8BH": { sym: "TL1", name: "定时器1低8位", bit: false, reset: "00H", bits: null, note: "T1 计数器低字节（串口波特率发生器实际计数寄存器）。" },
    "8CH": { sym: "TH0", name: "定时器0高8位", bit: false, reset: "00H", bits: null, note: "T0 计数器高字节（方式2中存自动重装初值）。" },
    "8DH": { sym: "TH1", name: "定时器1高8位", bit: false, reset: "00H", bits: null, note: "T1 计数器高字节（方式2中存波特率自动重装初值）。" },
    "90H": { sym: "P1", name: "P1口锁存器", bit: true, reset: "FFH", bits: ["P1.7","P1.6","P1.5","P1.4","P1.3","P1.2","P1.1","P1.0"], note: "带内部上拉电阻的准双向通用 I/O 口（标准8051无第二功能）。读引脚前需先向锁存器写 1。" },
    "98H": { sym: "SCON", name: "串行口控制寄存器", bit: true, reset: "00H", bits: ["SM0","SM1","SM2","REN","TB8","RB8","TI","RI"], note: "控制 UART 工作方式(0~3)、多机通信(SM2)、允许接收(REN)、第9位收发(TB8/RB8)及收发中断标志(TI/RI 必须软件清0！)。" },
    "99H": { sym: "SBUF", name: "串行数据缓冲器", bit: false, reset: "不定", bits: null, note: "发送与接收两个物理独立缓冲器共用 99H 地址：写 SBUF 启动发送，读 SBUF 读接收数据。" },
    "A0H": { sym: "P2", name: "P2口锁存器", bit: true, reset: "FFH", bits: ["P2.7","P2.6","P2.5","P2.4","P2.3","P2.2","P2.1","P2.0"], note: "准双向口；系统扩展时输出高 8 位地址总线 A8~A15。" },
    "A8H": { sym: "IE", name: "中断允许寄存器", bit: true, reset: "00H", bits: ["EA","—","—","ES","ET1","EX1","ET0","EX0"], note: "两级开关：EA 为总允许开关，其余分别为串口、T1、INT1、T0、INT0 分允许位。复位全 0（关中断）。" },
    "B0H": { sym: "P3", name: "P3口锁存器(双功能)", bit: true, reset: "FFH", bits: ["RD","WR","T1","T0","INT1","INT0","TXD","RXD"], note: "除准双向 I/O 外具重要第二功能：P3.0 RXD, P3.1 TXD, P3.2 /INT0, P3.3 /INT1, P3.4 T0, P3.5 T1, P3.6 /WR, P3.7 /RD。" },
    "B8H": { sym: "IP", name: "中断优先级寄存器", bit: true, reset: "00H", bits: ["—","—","—","PS","PT1","PX1","PT0","PX0"], note: "1=高优先级，0=低优先级。同级按自然优先级：INT0 > T0 > INT1 > T1 > 串行口。" },
    "D0H": { sym: "PSW", name: "程序状态字", bit: true, reset: "00H", bits: ["CY","AC","F0","RS1","RS0","OV","—","P"], note: "CY进位/位累加器；AC辅助进位(半字节进位，DA A依据)；F0用户标志；RS1/RS0选工作寄存器组(0~3)；OV溢出标志(带符号运算)；P奇偶标志(A中1个数为奇则P=1)。" },
    "E0H": { sym: "ACC", name: "累加器 A", bit: true, reset: "00H", bits: ["A.7","A.6","A.5","A.4","A.3","A.2","A.1","A.0"], note: "最繁忙的 8 位寄存器。PUSH/POP 须写直接地址 ACC 而非 A。" },
    "F0H": { sym: "B", name: "B 寄存器", bit: true, reset: "00H", bits: ["B.7","B.6","B.5","B.4","B.3","B.2","B.1","B.0"], note: "专用于 MUL AB（存积高8位）与 DIV AB（存除数/余数），平时可作通用寄存器。" }
  };

  function toHex(n, digits = 2) {
    const h = (n >>> 0).toString(16).toUpperCase().padStart(digits, "0");
    return h + "H";
  }

  function toAsmHex(n, digits = 2) {
    const h = (n >>> 0).toString(16).toUpperCase().padStart(digits, "0");
    return (/^[A-F]/.test(h) ? "0" + h : h) + "H";
  }

  function toBin(n, digits = 8) {
    return (n >>> 0).toString(2).padStart(digits, "0");
  }

  function render(container, initialLab) {
    if (initialLab && LAB_LIST.some(l => l.id === initialLab)) {
      activeLab = initialLab;
    }
    container.innerHTML = `
      <div class="chapter-hero">
        <div class="chapter-hero-badges">
          <span class="badge badge-teal">互动硬件与计算实验室</span>
          <span class="badge badge-blue">覆盖期中/期末全部高频计算与配置大题</span>
        </div>
        <h1>MCS-51 交互式硬件实验室</h1>
        <p class="chapter-hero-desc">直接动手验证课本与 PPT 中的核心硬件原理：片内 RAM/SFR 地址空间、定时器初值与误差、串口波特率误差、存储器/I/O 译码地址范围、数码管段码与 8255A 控制字。</p>
        <div class="lab-tabs" id="labTabs">
          ${LAB_LIST.map(l => `<button class="chip ${l.id === activeLab ? "active" : ""}" data-lab="${l.id}">${l.label}</button>`).join("")}
        </div>
      </div>
      <div id="labBody"></div>
    `;

    container.querySelectorAll("[data-lab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeLab = btn.dataset.lab;
        render(container);
      });
    });

    const body = container.querySelector("#labBody");
    if (activeLab === "memory") renderMemoryLab(body);
    else if (activeLab === "timer") renderTimerLab(body);
    else if (activeLab === "uart") renderUartLab(body);
    else if (activeLab === "decoder") renderDecoderLab(body);
    else if (activeLab === "led") renderLedLab(body);
    else if (activeLab === "ppi8255") render8255Lab(body);
  }

  /* ------------------------------------------------------------------------
     Tool 1: 8051 片内 RAM & SFR 交互式存储地图
     ------------------------------------------------------------------------ */
  function renderMemoryLab(root) {
    const bankStarts = [0x00, 0x08, 0x10, 0x18];
    const bankStart = bankStarts[selectedBank];
    const rs1 = (selectedBank >> 1) & 1;
    const rs0 = selectedBank & 1;

    root.innerHTML = `
      <div class="mem-layout">
        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">8051 片内 RAM (00H–7FH) 与 SFR (80H–FFH) 分区</h2>

          <div class="mem-block" id="bankBlock">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="mem-range">00H ~ 1FH（32B）</span>
                <strong>工作寄存器区（4组 × R0~R7）</strong>
              </div>
              <div style="display:flex;gap:5px;">
                ${[0,1,2,3].map(b => `<button class="chip ${selectedBank === b ? "active" : ""}" data-bank="${b}">组${b} (${(b>>1)&1}${b&1})</button>`).join("")}
              </div>
            </div>
            <p style="margin:8px 0 6px;font-size:13px;color:var(--text-secondary);">
              当前 <code>PSW.4(RS1)=${rs1}, PSW.3(RS0)=${rs0}</code> → 选中第 <strong>${selectedBank}</strong> 组，物理地址 <code>${toHex(bankStart)} ~ ${toHex(bankStart+7)}</code>：
            </p>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
              ${Array.from({length:8}, (_, i) => `
                <div class="result-kpi" style="padding:6px 8px;text-align:center;">
                  <div class="result-kpi-lbl">R${i}</div>
                  <div style="font-family:var(--font-mono);font-weight:700;color:var(--blue);font-size:13px;">${toHex(bankStart + i)}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="mem-block" id="bitBlock">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="mem-range">20H ~ 2FH（16B = 128位）</span>
                <strong>可位寻址区（位地址 00H ~ 7FH）</strong>
              </div>
            </div>
            <div class="form-row" style="margin-top:10px;">
              <div class="form-group" style="margin-bottom:0;">
                <label>输入位地址 (00H~7FH，如 30H) 反查字节与位：</label>
                <input type="text" class="form-control mono" id="bitAddrInput" value="30H" />
              </div>
              <div class="result-kpi" id="bitAddrOut" style="display:flex;flex-direction:column;justify-content:center;"></div>
            </div>
          </div>

          <div class="mem-block">
            <span class="mem-range">30H ~ 7FH（80B）</span>
            <strong>用户通用 RAM 与堆栈区</strong>
            <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary);">
              只能字节寻址（直接寻址或 <code>@R0/@R1</code> 间址）。复位后 <code>SP=07H</code>，工程习惯在 <code>MAIN</code> 中重设 <code>MOV SP, #5FH</code> 或 <code>#60H</code> 避开工作寄存器区与位寻址区。
            </p>
          </div>

          <div class="mem-block" style="border-style:dashed;">
            <span class="mem-range">80H ~ FFH（8052高128B RAM vs SFR）</span>
            <strong>物理独立、靠寻址方式区分！</strong>
            <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary);">
              <strong>直接寻址</strong>访问 <strong>SFR</strong>（唯一方式）；<strong>寄存器间接寻址 <code>@R0/@R1</code></strong> 访问 8052 片内高 128B RAM。
            </p>
          </div>
        </div>

        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">SFR 特殊功能寄存器图谱（点击查看位定义）</h2>
          <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">
            <span class="badge badge-teal">青色边框</span> = 字节地址能被 8 整除（末位 <code>0H</code> 或 <code>8H</code>），<strong>支持位寻址</strong>！
          </p>
          <div class="sfr-grid">
            ${Object.entries(SFR_INFO).map(([addr, info]) => `
              <button class="sfr-cell ${info.bit ? "bit-addr" : ""} ${selectedSfrAddr === addr ? "selected" : ""}" data-sfr="${addr}">
                <div class="sfr-addr">${addr}</div>
                <div class="sfr-sym">${info.sym}</div>
              </button>
            `).join("")}
          </div>
          <div id="sfrDetail" style="margin-top:14px;"></div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-bank]").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedBank = Number(btn.dataset.bank);
        renderMemoryLab(root);
      });
    });

    root.querySelectorAll("[data-sfr]").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedSfrAddr = btn.dataset.sfr;
        renderMemoryLab(root);
      });
    });

    // Bit address converter
    const bitIn = root.querySelector("#bitAddrInput");
    const bitOut = root.querySelector("#bitAddrOut");
    function updateBit() {
      const raw = bitIn.value.trim().toUpperCase().replace(/H$/, "");
      const val = parseInt(raw, 16);
      if (isNaN(val) || val < 0 || val > 0x7F) {
        bitOut.innerHTML = `<div class="result-kpi-lbl">提示</div><div style="font-size:13px;color:var(--red);">请输入 00H ~ 7FH 合法十六进制位址</div>`;
      } else {
        const byteAddr = 0x20 + Math.floor(val / 8);
        const bitPos = val % 8;
        bitOut.innerHTML = `<div class="result-kpi-lbl">对应片内 RAM 单元与位</div><div class="result-kpi-val" style="font-size:15px;">${toHex(byteAddr)} 单元的 D${bitPos} 位 (${toHex(byteAddr)}.${bitPos})</div>`;
      }
    }
    bitIn.addEventListener("input", updateBit);
    updateBit();

    // SFR detail box
    const info = SFR_INFO[selectedSfrAddr];
    const byteVal = parseInt(selectedSfrAddr, 16);
    const detail = root.querySelector("#sfrDetail");
    let bitGridHtml = "";
    if (info.bits) {
      bitGridHtml = `
        <div class="reg-diagram">
          <div class="reg-header">
            <span><span class="reg-name">${info.sym}</span> (${info.name})</span>
            <span>地址 <code>${selectedSfrAddr}</code> · 复位值 <code>${info.reset}</code> · ${info.bit ? "可位寻址" : "不可位寻址"}</span>
          </div>
          <div class="reg-bits">
            ${info.bits.map((b, idx) => {
              const d = 7 - idx;
              const bAddr = info.bit ? toHex(byteVal + d) : "—";
              return `<div class="reg-bit"><div class="reg-bit-idx">D${d}${info.bit ? ` (${bAddr})` : ""}</div><div class="reg-bit-sym">${b}</div></div>`;
            }).join("")}
          </div>
        </div>
      `;
    } else {
      bitGridHtml = `
        <div class="callout">
          <div class="callout-title">${info.sym}（${info.name}） · 地址 <code>${selectedSfrAddr}</code> · 复位值 <code>${info.reset}</code></div>
          <div>本寄存器为 8 位字节寄存器，<strong>不可位寻址</strong>。</div>
        </div>
      `;
    }
    detail.innerHTML = bitGridHtml + `<p style="font-size:13.5px;color:var(--text-secondary);margin:8px 0 0;">${info.note}</p>`;
  }

  /* ------------------------------------------------------------------------
     Tool 2: 定时器/计数器初值 & TMOD 配置计算器
     ------------------------------------------------------------------------ */
  function renderTimerLab(root) {
    root.innerHTML = `
      <div class="lab-grid">
        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">参数配置（紧扣第10章 PPT 例6-1~6-10）</h2>
          <div class="form-row">
            <div class="form-group">
              <label>晶振频率 f_osc (MHz)</label>
              <select class="form-control" id="tmFosc">
                <option value="12" selected>12 MHz（T_M = 1μs）</option>
                <option value="6">6 MHz（T_M = 2μs，例6-1）</option>
                <option value="11.0592">11.0592 MHz（T_M ≈ 1.085μs）</option>
                <option value="24">24 MHz（T_M = 0.5μs）</option>
              </select>
            </div>
            <div class="form-group">
              <label>选择定时器</label>
              <select class="form-control" id="tmUnit">
                <option value="0">T0（入口 000BH）</option>
                <option value="1" selected>T1（入口 001BH）</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>功能模式 (C/T)</label>
              <select class="form-control" id="tmCT">
                <option value="0" selected>0 - 定时模式（f_osc/12）</option>
                <option value="1">1 - 计数模式（外部下降沿）</option>
              </select>
            </div>
            <div class="form-group">
              <label>门控位 (GATE)</label>
              <select class="form-control" id="tmGate">
                <option value="0" selected>0 - 仅由 TRx 启动</option>
                <option value="1">1 - TRx 与 /INTx 同高启动(测脉宽)</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>工作方式 (M1 M0)</label>
            <select class="form-control" id="tmMode">
              <option value="0">方式0：13位（M = 8192）</option>
              <option value="1" selected>方式1：16位（M = 65536，最常用）</option>
              <option value="2">方式2：8位自动重装（M = 256，无重装误差）</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label id="tmTargetLabel">目标定时时间</label>
              <input type="number" class="form-control mono" id="tmTarget" value="50" step="any" min="0.001" />
            </div>
            <div class="form-group" id="tmUnitWrap">
              <label>时间单位</label>
              <select class="form-control" id="tmTimeUnit">
                <option value="us">微秒 (μs)</option>
                <option value="ms" selected>毫秒 (ms)</option>
                <option value="s">秒 (s)</option>
              </select>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
            <button class="chip" data-preset="6,1,0,1,1,ms">例6-1 (6MHz, 1ms)</button>
            <button class="chip" data-preset="12,1,0,1,50,ms">例6-2 (12MHz, 50ms)</button>
            <button class="chip" data-preset="12,1,0,2,250,us">例6-3 (12MHz, 250μs)</button>
            <button class="chip" data-preset="12,0,1,2,100,cnt">例6-7 (计数100件)</button>
          </div>
        </div>

        <div class="card" id="tmOutput"></div>
      </div>
    `;

    const els = {
      fosc: root.querySelector("#tmFosc"),
      unit: root.querySelector("#tmUnit"),
      ct: root.querySelector("#tmCT"),
      gate: root.querySelector("#tmGate"),
      mode: root.querySelector("#tmMode"),
      target: root.querySelector("#tmTarget"),
      tunit: root.querySelector("#tmTimeUnit"),
      tlabel: root.querySelector("#tmTargetLabel"),
      tunitWrap: root.querySelector("#tmUnitWrap"),
      out: root.querySelector("#tmOutput")
    };

    root.querySelectorAll("[data-preset]").forEach(b => {
      b.addEventListener("click", () => {
        const [f, u, ct, m, val, tu] = b.dataset.preset.split(",");
        els.fosc.value = f;
        els.unit.value = u;
        els.ct.value = ct;
        els.gate.value = "0";
        els.mode.value = m;
        els.target.value = val;
        if (tu !== "cnt") els.tunit.value = tu;
        calc();
      });
    });

    function calc() {
      const fosc = parseFloat(els.fosc.value); // MHz
      const unit = parseInt(els.unit.value, 10);
      const ct = parseInt(els.ct.value, 10);
      const gate = parseInt(els.gate.value, 10);
      const mode = parseInt(els.mode.value, 10);
      const target = parseFloat(els.target.value) || 0;
      const tunit = els.tunit.value;

      els.tlabel.textContent = ct === 0 ? "目标定时时间" : "目标外部计数脉冲数 N";
      els.tunitWrap.style.display = ct === 0 ? "block" : "none";

      const Tm = 12 / fosc; // us
      const maxM = mode === 0 ? 8192 : mode === 1 ? 65536 : 256;
      const nibble = (gate << 3) | (ct << 2) | mode;
      const tmod = unit === 1 ? (nibble << 4) : nibble;

      let countsNeeded = target;
      let targetUs = target;
      if (ct === 0) {
        if (tunit === "ms") targetUs = target * 1000;
        else if (tunit === "s") targetUs = target * 1e6;
        countsNeeded = Math.round(targetUs / Tm);
      } else {
        countsNeeded = Math.round(target);
      }

      const maxSingleUs = maxM * Tm;
      let softLoops = 1;
      let singleCounts = countsNeeded;
      let overflowWarn = "";

      if (countsNeeded > maxM) {
        // Suggest a clean software loop count
        softLoops = Math.ceil(countsNeeded / (mode === 1 ? Math.min(maxM, Math.round(50000 / Tm)) : maxM));
        // try exact divisor near 50ms if timing
        if (ct === 0 && mode === 1) {
          const base50ms = Math.round(50000 / Tm);
          if (base50ms <= maxM && countsNeeded % base50ms === 0) {
            softLoops = countsNeeded / base50ms;
            singleCounts = base50ms;
          } else {
            softLoops = Math.ceil(countsNeeded / maxM);
            singleCounts = Math.round(countsNeeded / softLoops);
          }
        } else {
          softLoops = Math.ceil(countsNeeded / maxM);
          singleCounts = Math.round(countsNeeded / softLoops);
        }
        overflowWarn = `单次最大计数值为 ${maxM}（定时上限 ${(maxSingleUs/1000).toFixed(3)} ms），目标超出单次量程！推荐采用 <strong>单次计 ${singleCounts} × 软件计数 ${softLoops} 次</strong> 实现长定时。`;
      }

      const X = Math.max(0, maxM - singleCounts);
      let th = 0, tl = 0;
      if (mode === 0) {
        th = (X >> 5) & 0xFF;
        tl = X & 0x1F;
      } else if (mode === 1) {
        th = (X >> 8) & 0xFF;
        tl = X & 0xFF;
      } else {
        th = X & 0xFF;
        tl = X & 0xFF;
      }

      const tx = unit === 0 ? "0" : "1";
      const vec = unit === 0 ? "000BH" : "001BH";
      const asmCode = `        ORG   0000H
        LJMP  MAIN
        ORG   ${vec}
        LJMP  T${tx}ISR
        ORG   0030H
MAIN:   MOV   TMOD, #${toAsmHex(tmod)}      ; ${toBin(tmod)}B (T${tx}, GATE=${gate}, C/T=${ct}, 方式${mode})
        MOV   TH${tx}, #${toAsmHex(th)}       ; 预置初值 X = ${X} (${toHex(X, mode===2?2:4)})
        MOV   TL${tx}, #${toAsmHex(tl)}
${softLoops > 1 ? `        MOV   R7, #${softLoops}         ; 软件循环计数 ${softLoops} 次\n` : ""}        SETB  ET${tx}             ; 允许 T${tx} 中断
        SETB  EA              ; 开总中断
        SETB  TR${tx}             ; 启动 T${tx}
        SJMP  $

T${tx}ISR:  ${mode === 2 ? `; 方式2硬件自动重装 TH${tx}→TL${tx}，无需软件重装！` : `MOV   TH${tx}, #${toAsmHex(th)}       ; 方式${mode}溢出后必须立即软件重装初值\n        MOV   TL${tx}, #${toAsmHex(tl)}`}
${softLoops > 1 ? `        DJNZ  R7, T${tx}END\n        MOV   R7, #${softLoops}\n` : ""}        CPL   P1.0            ; 定时/计数到达后的处理动作
${softLoops > 1 ? `T${tx}END:  ` : "        "}RETI
        END`;

      els.out.innerHTML = `
        <h2 style="margin-top:0;font-size:17px;">计算结果与推导</h2>
        <div class="result-kpi-grid">
          <div class="result-kpi"><div class="result-kpi-lbl">机器周期 T_M</div><div class="result-kpi-val">${Tm.toFixed(3)} μs</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">TMOD 控制字</div><div class="result-kpi-val">${toHex(tmod)}</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">初值 X (十进制)</div><div class="result-kpi-val">${X}</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">TH${tx} / TL${tx}</div><div class="result-kpi-val">${toHex(th)} / ${toHex(tl)}</div></div>
        </div>
        ${overflowWarn ? `<div class="callout warn"><div class="callout-title">⚠ 超出单次定时/计数上限</div><div>${overflowWarn}</div></div>` : ""}
        <div class="callout formula">
          <div class="callout-title">公式推导</div>
          <div class="formula-box">X = 2^${mode===0?13:mode===1?16:8} - N = ${maxM} - ${singleCounts} = ${X} = ${toHex(X, mode===2?2:4)}</div>
          <div style="font-size:12.5px;color:var(--text-secondary);">
            ${ct === 0 ? `实际单次定时 = ${singleCounts} × ${Tm.toFixed(4)}μs = ${(singleCounts*Tm).toFixed(2)}μs` : `外部计数最高允许频率 f_max = f_osc / 24 = ${(fosc*1000/24).toFixed(1)} kHz`}
            ${mode === 0 ? "（方式0注意：THx存高8位，TLx仅用低5位！）" : ""}
          </div>
        </div>
        <div class="code-card">
          <div class="code-head"><span>8051 汇编初始化与中断模板 (T${tx})</span><button class="copy-btn" data-copy>复制代码</button></div>
          <pre>${asmCode}</pre>
        </div>
      `;
      bindCopyButtons(els.out);
    }

    Object.values(els).forEach(el => {
      if (el && (el.tagName === "INPUT" || el.tagName === "SELECT")) {
        el.addEventListener("input", calc);
        el.addEventListener("change", calc);
      }
    });
    calc();
  }

  /* ------------------------------------------------------------------------
     Tool 3: 串行口 UART 波特率 & SCON/PCON 配置计算器
     ------------------------------------------------------------------------ */
  function renderUartLab(root) {
    root.innerHTML = `
      <div class="lab-grid">
        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">8051 UART 波特率配置（T1方式2）</h2>
          <div class="form-row">
            <div class="form-group">
              <label>晶振频率 f_osc</label>
              <select class="form-control" id="uFosc">
                <option value="11.0592" selected>11.0592 MHz（串口专用零误差）</option>
                <option value="12">12 MHz（对比误差用）</option>
                <option value="6">6 MHz</option>
                <option value="22.1184">22.1184 MHz</option>
              </select>
            </div>
            <div class="form-group">
              <label>目标波特率 (bps)</label>
              <select class="form-control" id="uBaud">
                <option value="1200">1200 bps（例7-4）</option>
                <option value="2400">2400 bps（例7-1）</option>
                <option value="4800">4800 bps</option>
                <option value="9600" selected>9600 bps（最常用）</option>
                <option value="19200">19200 bps</option>
                <option value="57600">57600 bps</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>PCON.7 (SMOD 加倍位)</label>
              <select class="form-control" id="uSmod">
                <option value="0" selected>SMOD = 0（不加倍，PCON=00H）</option>
                <option value="1">SMOD = 1（波特率加倍，PCON=80H）</option>
              </select>
            </div>
            <div class="form-group">
              <label>UART 工作方式</label>
              <select class="form-control" id="uMode">
                <option value="1" selected>方式1：10位异步 (SM0=0, SM1=1)</option>
                <option value="3">方式3：11位异步/多机/校验 (SM0=1, SM1=1)</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>允许接收 (REN)</label>
              <select class="form-control" id="uRen">
                <option value="1" selected>1 - 允许接收</option>
                <option value="0">0 - 仅发送</option>
              </select>
            </div>
            <div class="form-group">
              <label>多机通信控制 (SM2)</label>
              <select class="form-control" id="uSm2">
                <option value="0" selected>0 - 正常点对点通信</option>
                <option value="1">1 - 从机等待地址帧(RB8=1)</option>
              </select>
            </div>
          </div>
          <div class="callout" style="margin-bottom:0;">
            <div class="callout-title">💡 为什么串口实验常用 11.0592MHz？</div>
            <div style="font-size:13px;">切换上面晶振到 <strong>12MHz + 9600bps</strong> 即可看到误差超过 <strong>±2.5%</strong>（达 8.51% 或 -6.99%），会导致收发帧错位！而 <code>11059200 / 384 = 28800</code> 恰好整除各标准波特率，误差为 <strong>0.00%</strong>。</div>
          </div>
        </div>
        <div class="card" id="uOutput"></div>
      </div>
    `;

    const els = {
      fosc: root.querySelector("#uFosc"),
      baud: root.querySelector("#uBaud"),
      smod: root.querySelector("#uSmod"),
      mode: root.querySelector("#uMode"),
      ren: root.querySelector("#uRen"),
      sm2: root.querySelector("#uSm2"),
      out: root.querySelector("#uOutput")
    };

    function calc() {
      const fosc = parseFloat(els.fosc.value) * 1e6;
      const baud = parseInt(els.baud.value, 10);
      const smod = parseInt(els.smod.value, 10);
      const mode = parseInt(els.mode.value, 10);
      const ren = parseInt(els.ren.value, 10);
      const sm2 = parseInt(els.sm2.value, 10);

      const mult = smod === 1 ? 2 : 1;
      const exactReload = 256 - (mult * fosc) / (384 * baud);
      const th1 = Math.max(0, Math.min(255, Math.round(exactReload)));
      const denom = 256 - th1;
      const actualBaud = denom > 0 ? (mult * fosc) / (384 * denom) : 0;
      const errPct = ((actualBaud - baud) / baud) * 100;
      const ok = Math.abs(errPct) <= 2.5 && exactReload >= 0 && exactReload < 256;

      const sm0 = (mode >> 1) & 1;
      const sm1 = mode & 1;
      const scon = (sm0 << 7) | (sm1 << 6) | (sm2 << 5) | (ren << 4);
      const pcon = smod ? 0x80 : 0x00;

      const code = `        MOV   TMOD, #20H      ; T1 定时方式2（8位自动重装，作波特率发生器）
        MOV   PCON, #${toAsmHex(pcon)}      ; SMOD=${smod}（PCON不可位寻址）
        MOV   TH1, #${toAsmHex(th1)}       ; 理论初值 ${exactReload.toFixed(2)}，取整 ${th1} (${toHex(th1)})
        MOV   TL1, #${toAsmHex(th1)}
        MOV   SCON, #${toAsmHex(scon)}      ; 方式${mode}, SM2=${sm2}, REN=${ren}
        CLR   ET1             ; 禁止 T1 中断（防多余中断打断）
        SETB  TR1             ; 启动 T1 开始产生波特率时钟`;

      els.out.innerHTML = `
        <h2 style="margin-top:0;font-size:17px;">串口配置与误差分析</h2>
        <div class="result-kpi-grid">
          <div class="result-kpi"><div class="result-kpi-lbl">TH1 = TL1 初值</div><div class="result-kpi-val">${toHex(th1)} (${th1})</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">实际波特率</div><div class="result-kpi-val">${actualBaud.toFixed(1)} bps</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">相对误差</div><div class="result-kpi-val" style="color:${ok ? "var(--green)" : "var(--red)"};">${errPct >= 0 ? "+" : ""}${errPct.toFixed(2)}%</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">SCON / PCON</div><div class="result-kpi-val">${toHex(scon)} / ${toHex(pcon)}</div></div>
        </div>
        <div class="callout ${ok ? "" : "warn"}">
          <div class="callout-title">${ok ? "✓ 波特率误差在安全范围内（|误差| ≤ 2.5%）" : "⚠ 波特率误差超标（> 2.5%）或超出T1量程！"}</div>
          <div>${ok ? "通信双方帧同步稳定可靠。" : "PPT明确指出误差超过 2.5% 将导致异步通信出错！建议改用 11.0592MHz 晶振，或调整 SMOD=1 / 降低波特率。"}</div>
        </div>
        <div class="callout formula">
          <div class="callout-title">波特率计算公式</div>
          <div class="formula-box">X = 256 - (2^SMOD × f_osc) / (384 × Baud) = 256 - (${mult} × ${(fosc/1e6)}M) / (384 × ${baud}) = ${exactReload.toFixed(3)}</div>
        </div>
        <div class="code-card">
          <div class="code-head"><span>8051 串行口初始化汇编代码</span><button class="copy-btn" data-copy>复制代码</button></div>
          <pre>${code}</pre>
        </div>
      `;
      bindCopyButtons(els.out);
    }

    Object.values(els).forEach(el => {
      if (el && el.tagName === "SELECT") el.addEventListener("change", calc);
    });
    calc();
  }

  /* ------------------------------------------------------------------------
     Tool 4: 存储器 / I/O 扩展与 74LS138 地址译码可视化器
     ------------------------------------------------------------------------ */
  function renderDecoderLab(root) {
    const CHIPS = {
      "2732": { name: "EPROM 2732 (4K×8)", lines: 12, kind: "mem", ctrl: "/PSEN→/OE, MOVC" },
      "2764": { name: "EPROM 2764 (8K×8)", lines: 13, kind: "mem", ctrl: "/PSEN→/OE, MOVC" },
      "6116": { name: "SRAM 6116 (2K×8)", lines: 11, kind: "mem", ctrl: "/RD→/OE, /WR→/WE, MOVX" },
      "6264": { name: "SRAM 6264 (8K×8)", lines: 13, kind: "mem", ctrl: "/RD→/OE, /WR→/WE, MOVX" },
      "ram1k": { name: "SRAM 1K×8 (例4)", lines: 10, kind: "mem", ctrl: "/RD→/OE, /WR→/WE, MOVX" },
      "io1": { name: "简单I/O或DAC0832 (1口)", lines: 0, kind: "io", ctrl: "/RD或/WR联合选通, MOVX" },
      "8255": { name: "8255A 并行接口 (4口, A1A0)", lines: 2, kind: "io", ctrl: "/RD,/WR, MOVX" },
      "adc0809": { name: "ADC0809 8通道 (A2~A0)", lines: 3, kind: "io", ctrl: "MOVX写启动/读结果" }
    };

    // High bits A15..A8 state: "0", "1", "X"
    let highBits = { 15: "0", 14: "0", 13: "0", 12: "X", 11: "X", 10: "X", 9: "X", 8: "X" };
    let chipKey = "2764";

    function draw() {
      const chip = CHIPS[chipKey];
      const bitsHtml = [];
      let minAddr = 0, maxAddr = 0, stdMin = 0, stdMax = 0;
      const xBitIndices = [];

      for (let b = 15; b >= 0; b--) {
        if (b < chip.lines) {
          bitsHtml.push(`<div class="addr-bit-box chip-line"><small>A${b}</small><strong>0~1</strong></div>`);
          maxAddr |= (1 << b);
          stdMax |= (1 << b);
        } else if (b < 8) {
          // Unused low byte (A7..A0): course convention fills with 0
          bitsHtml.push(`<div class="addr-bit-box dontcare" title="未用低8位，课程约定填0"><small>A${b}</small><strong>X→0</strong></div>`);
        } else {
          const st = highBits[b] || "X";
          if (st === "1") {
            minAddr |= (1 << b); maxAddr |= (1 << b);
            stdMin |= (1 << b); stdMax |= (1 << b);
            bitsHtml.push(`<button class="addr-bit-box fixed" data-toggle-bit="${b}" style="cursor:pointer;"><small>A${b}</small><strong>1</strong></button>`);
          } else if (st === "0") {
            bitsHtml.push(`<button class="addr-bit-box fixed" data-toggle-bit="${b}" style="cursor:pointer;"><small>A${b}</small><strong>0</strong></button>`);
          } else {
            xBitIndices.push(b);
            if (chip.kind === "io") {
              stdMin |= (1 << b); stdMax |= (1 << b); // I/O unused high bits -> 1
            }
            bitsHtml.push(`<button class="addr-bit-box dontcare" data-toggle-bit="${b}" style="cursor:pointer;" title="点击切换 0 / 1 / X"><small>A${b}</small><strong>X</strong></button>`);
          }
        }
      }

      // Compute mirror ranges if X bits <= 3
      const mirrorCount = 1 << xBitIndices.length;
      const mirrors = [];
      const showLimit = Math.min(mirrorCount, 8);
      for (let m = 0; m < showLimit; m++) {
        let lo = minAddr, hi = maxAddr;
        xBitIndices.forEach((bitIdx, idx) => {
          if ((m >> (xBitIndices.length - 1 - idx)) & 1) {
            lo |= (1 << bitIdx);
            hi |= (1 << bitIdx);
          }
        });
        mirrors.push(lo === hi ? toHex(lo, 4) : `${toHex(lo, 4)} ~ ${toHex(hi, 4)}`);
      }

      root.innerHTML = `
        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">存储器 / I/O 扩展地址译码可视化（严格遵循第6/7章 PPT 约定）</h2>
          <div class="form-row">
            <div class="form-group">
              <label>选择扩展芯片</label>
              <select class="form-control" id="decChip">
                ${Object.entries(CHIPS).map(([k, v]) => `<option value="${k}" ${k === chipKey ? "selected" : ""}>${v.name}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label>一键载入 PPT 经典例题</label>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button class="chip" data-dec-preset="ex1">第6章例1 (单片2764)</button>
                <button class="chip" data-dec-preset="ex4">第6章例4 (1K RAM Y4)</button>
                <button class="chip" data-dec-preset="ex5_8255">第6章例5 (8255 Y1)</button>
                <button class="chip" data-dec-preset="ex5_adc">第6章例5 (ADC0809 Y3)</button>
                <button class="chip" data-dec-preset="ex8_in">第7章例8 (开关输入 Y0)</button>
              </div>
            </div>
          </div>

          <p style="font-size:13px;color:var(--text-secondary);margin:4px 0 8px;">
            点击下方蓝色/黄色高位地址块（<code>A15~A8</code>）在 <code>0</code>、<code>1</code>、<code>X（无关/未用）</code> 之间切换：
          </p>
          <div class="addr-bit-strip">${bitsHtml.join("")}</div>

          <div class="result-kpi-grid" style="margin-top:14px;">
            <div class="result-kpi"><div class="result-kpi-lbl">片内地址线</div><div class="result-kpi-val">${chip.lines > 0 ? `A0 ~ A${chip.lines - 1} (${chip.lines}根)` : "无 (占1口)"}</div></div>
            <div class="result-kpi"><div class="result-kpi-lbl">按课程约定标准地址</div><div class="result-kpi-val">${stdMin === stdMax ? toHex(stdMin, 4) : `${toHex(stdMin, 4)}~${toHex(stdMax, 4)}`}</div></div>
            <div class="result-kpi"><div class="result-kpi-lbl">重叠/映像组数 (高位X)</div><div class="result-kpi-val">${mirrorCount} 组</div></div>
            <div class="result-kpi"><div class="result-kpi-lbl">控制线与访问指令</div><div class="result-kpi-val" style="font-size:13px;">${chip.ctrl}</div></div>
          </div>

          <div class="callout">
            <div class="callout-title">📌 课程未用地址位约定（CHAP-6 Slide 21/34 & CHAP-7 Slide 44）</div>
            <div style="font-size:13.5px;">
              ① <strong>存储器芯片</strong>（ROM/RAM）：未用的高8位填 <code>0</code>；<br>
              ② <strong>外部 I/O 芯片</strong>（8255/DAC/ADC/74LS373）：未用的高8位填 <code>1</code>；<br>
              ③ 未用的低8位统一填 <code>0</code>。
            </div>
          </div>

          <div style="margin-top:10px;font-size:13.5px;">
            <strong>所有高位重叠地址区间${mirrorCount > 8 ? `（共 ${mirrorCount} 组，仅展示前 8 组）` : ""}：</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
              ${mirrors.map(m => `<span class="badge badge-blue mono">${m}</span>`).join("")}
            </div>
          </div>
        </div>
      `;

      root.querySelector("#decChip").addEventListener("change", e => {
        chipKey = e.target.value;
        draw();
      });

      root.querySelectorAll("[data-toggle-bit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const b = Number(btn.dataset.toggleBit);
          const cur = highBits[b] || "X";
          highBits[b] = cur === "0" ? "1" : cur === "1" ? "X" : "0";
          draw();
        });
      });

      root.querySelectorAll("[data-dec-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.decPreset;
          if (p === "ex1") {
            chipKey = "2764";
            highBits = { 15: "X", 14: "X", 13: "0", 12: "X", 11: "X", 10: "X", 9: "X", 8: "X" };
          } else if (p === "ex4") {
            chipKey = "ram1k";
            highBits = { 15: "0", 14: "0", 13: "1", 12: "1", 11: "0", 10: "0", 9: "X", 8: "X" };
          } else if (p === "ex5_8255") {
            chipKey = "8255";
            highBits = { 15: "0", 14: "0", 13: "1", 12: "X", 11: "X", 10: "X", 9: "X", 8: "X" };
          } else if (p === "ex5_adc") {
            chipKey = "adc0809";
            highBits = { 15: "0", 14: "1", 13: "1", 12: "X", 11: "X", 10: "X", 9: "X", 8: "X" };
          } else if (p === "ex8_in") {
            chipKey = "io1";
            highBits = { 15: "1", 14: "0", 13: "0", 12: "0", 11: "X", 10: "X", 9: "X", 8: "X" };
          }
          draw();
        });
      });
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     Tool 5: LED 数码管段码交互生成器
     ------------------------------------------------------------------------ */
  function renderLedLab(root) {
    const PRESETS = {
      "0": 0x3F, "1": 0x06, "2": 0x5B, "3": 0x4F, "4": 0x66,
      "5": 0x6D, "6": 0x7D, "7": 0x07, "8": 0x7F, "9": 0x6F,
      "A": 0x77, "b": 0x7C, "C": 0x39, "d": 0x5E, "E": 0x79,
      "F": 0x71, "H": 0x76, "L": 0x38, "P": 0x73, "-": 0x40, "灭": 0x00
    };
    const ORDER = ["a","b","c","d","e","f","g","dp"];

    function draw() {
      let ccVal = 0;
      ORDER.forEach((k, i) => { if (segState[k]) ccVal |= (1 << i); });
      const caVal = (~ccVal) & 0xFF;
      const curVal = segType === "cc" ? ccVal : caVal;

      root.innerHTML = `
        <div class="lab-grid">
          <div class="card seg-svg-wrap">
            <h2 style="margin:0;font-size:17px;">点击任意笔段亮/灭（a~g, dp）</h2>
            <svg viewBox="0 0 180 260" width="180" height="260" aria-label="七段数码管">
              <polygon data-seg="a" class="seg-polygon ${segState.a?"on":""}" points="35,20 125,20 113,34 47,34"/>
              <polygon data-seg="b" class="seg-polygon ${segState.b?"on":""}" points="130,26 130,118 116,106 116,38"/>
              <polygon data-seg="c" class="seg-polygon ${segState.c?"on":""}" points="130,132 130,224 116,212 116,144"/>
              <polygon data-seg="d" class="seg-polygon ${segState.d?"on":""}" points="35,230 125,230 113,216 47,216"/>
              <polygon data-seg="e" class="seg-polygon ${segState.e?"on":""}" points="30,132 30,224 44,212 44,144"/>
              <polygon data-seg="f" class="seg-polygon ${segState.f?"on":""}" points="30,26 30,118 44,106 44,38"/>
              <polygon data-seg="g" class="seg-polygon ${segState.g?"on":""}" points="36,125 48,117 112,117 124,125 112,133 48,133"/>
              <circle data-seg="dp" class="seg-polygon ${segState.dp?"on":""}" cx="154" cy="224" r="11"/>
              <text x="80" y="14" text-anchor="middle" font-size="12" fill="currentColor">a</text>
              <text x="142" y="75" font-size="12" fill="currentColor">b</text>
              <text x="142" y="182" font-size="12" fill="currentColor">c</text>
              <text x="80" y="250" text-anchor="middle" font-size="12" fill="currentColor">d</text>
              <text x="14" y="182" font-size="12" fill="currentColor">e</text>
              <text x="14" y="75" font-size="12" fill="currentColor">f</text>
              <text x="80" y="112" text-anchor="middle" font-size="12" fill="currentColor">g</text>
              <text x="154" y="250" text-anchor="middle" font-size="12" fill="currentColor">dp</text>
            </svg>
            <div style="display:flex;gap:8px;">
              <button class="chip ${segType==="cc"?"active":""}" data-stype="cc">共阴极（高电平亮）</button>
              <button class="chip ${segType==="ca"?"active":""}" data-stype="ca">共阳极（低电平亮）</button>
            </div>
          </div>

          <div class="card">
            <h2 style="margin-top:0;font-size:17px;">实时段码编码结果（位序：dp g f e d c b a）</h2>
            <div class="result-kpi-grid">
              <div class="result-kpi"><div class="result-kpi-lbl">共阴极段码</div><div class="result-kpi-val">${toHex(ccVal)}</div></div>
              <div class="result-kpi"><div class="result-kpi-lbl">共阳极段码（互补）</div><div class="result-kpi-val">${toHex(caVal)}</div></div>
              <div class="result-kpi"><div class="result-kpi-lbl">当前模式二进制</div><div class="result-kpi-val" style="font-size:15px;">${toBin(curVal)}B</div></div>
            </div>

            <div class="reg-diagram">
              <div class="reg-header"><span class="reg-name">${segType==="cc"?"共阴极":"共阳极"}各位电平</span><span>高→低位 (D7~D0)</span></div>
              <div class="reg-bits">
                ${["dp","g","f","e","d","c","b","a"].map((k, idx) => {
                  const bit = segType === "cc" ? (segState[k] ? 1 : 0) : (segState[k] ? 0 : 1);
                  return `<div class="reg-bit"><div class="reg-bit-idx">D${7-idx} (${k})</div><div class="reg-bit-sym">${bit}</div></div>`;
                }).join("")}
              </div>
            </div>

            <h3 style="font-size:14px;margin:14px 0 8px;">快速预设字符（含第8章 HELLO-51 字符）</h3>
            <div class="seg-preset-row">
              ${Object.keys(PRESETS).map(ch => `<button class="chip mono" data-preset-ch="${ch}">${ch}</button>`).join("")}
            </div>
            <div class="callout warn" style="margin-top:14px;margin-bottom:0;">
              <div class="callout-title">⚠ 易错提醒</div>
              <div style="font-size:13px;">共阴与共阳段码严格<strong>按位取反（相加为 FFH）</strong>！如字符 <code>H</code> 共阴为 <code>76H</code>，则共阳应为 <code>89H</code>（第8章 PPT 原表有一处印作 09H 属笔误，考试请按 <code>dp g f e d c b a</code> 现场推算最稳妥）。</div>
            </div>
          </div>
        </div>
      `;

      root.querySelectorAll("[data-seg]").forEach(el => {
        el.addEventListener("click", () => {
          const k = el.dataset.seg;
          segState[k] = segState[k] ? 0 : 1;
          draw();
        });
      });
      root.querySelectorAll("[data-stype]").forEach(btn => {
        btn.addEventListener("click", () => {
          segType = btn.dataset.stype;
          draw();
        });
      });
      root.querySelectorAll("[data-preset-ch]").forEach(btn => {
        btn.addEventListener("click", () => {
          const v = PRESETS[btn.dataset.presetCh];
          ORDER.forEach((k, i) => { segState[k] = (v >> i) & 1; });
          draw();
        });
      });
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     Tool 6: 8255A 方式控制字 & PC 置位/复位控制字生成器
     ------------------------------------------------------------------------ */
  function render8255Lab(root) {
    root.innerHTML = `
      <div class="lab-grid">
        <div class="card">
          <h2 style="margin-top:0;font-size:17px;">8255A 方式选择控制字 (D7 = 1)</h2>
          <div class="form-row">
            <div class="form-group">
              <label>A组工作方式 (D6 D5)</label>
              <select class="form-control" id="pGaMode">
                <option value="0" selected>00 - 方式0（基本I/O）</option>
                <option value="1">01 - 方式1（选通I/O）</option>
                <option value="2">1X - 方式2（双向总线）</option>
              </select>
            </div>
            <div class="form-group">
              <label>PA口方向 (D4)</label>
              <select class="form-control" id="pPaDir">
                <option value="0" selected>0 - 输出</option>
                <option value="1">1 - 输入</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>PC高4位 PC7~PC4 (D3)</label>
              <select class="form-control" id="pPchDir">
                <option value="0" selected>0 - 输出</option>
                <option value="1">1 - 输入</option>
              </select>
            </div>
            <div class="form-group">
              <label>B组工作方式 (D2)</label>
              <select class="form-control" id="pGbMode">
                <option value="0" selected>0 - 方式0（基本I/O）</option>
                <option value="1">1 - 方式1（选通I/O）</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>PB口方向 (D1)</label>
              <select class="form-control" id="pPbDir">
                <option value="0">0 - 输出</option>
                <option value="1" selected>1 - 输入</option>
              </select>
            </div>
            <div class="form-group">
              <label>PC低4位 PC3~PC0 (D0)</label>
              <select class="form-control" id="pPclDir">
                <option value="0" selected>0 - 输出</option>
                <option value="1">1 - 输入</option>
              </select>
            </div>
          </div>

          <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;" />
          <h3 style="margin:0 0 10px;font-size:15px;">PC 按位置位/复位控制字 (D7 = 0)</h3>
          <div class="form-row">
            <div class="form-group">
              <label>选择 PC 引脚 (D3~D1)</label>
              <select class="form-control" id="pBitSel">
                ${Array.from({length:8}, (_,i) => `<option value="${i}">PC${i} (${toBin(i,3)}B)</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label>置位 / 复位 (D0)</label>
              <select class="form-control" id="pBitVal">
                <option value="1" selected>1 - 置位 (高电平)</option>
                <option value="0">0 - 复位 (清0)</option>
              </select>
            </div>
          </div>
        </div>
        <div class="card" id="pOut"></div>
      </div>
    `;

    const ids = ["pGaMode","pPaDir","pPchDir","pGbMode","pPbDir","pPclDir","pBitSel","pBitVal"];
    function calc() {
      const ga = parseInt(root.querySelector("#pGaMode").value, 10);
      const pa = parseInt(root.querySelector("#pPaDir").value, 10);
      const pch = parseInt(root.querySelector("#pPchDir").value, 10);
      const gb = parseInt(root.querySelector("#pGbMode").value, 10);
      const pb = parseInt(root.querySelector("#pPbDir").value, 10);
      const pcl = parseInt(root.querySelector("#pPclDir").value, 10);
      const bsel = parseInt(root.querySelector("#pBitSel").value, 10);
      const bval = parseInt(root.querySelector("#pBitVal").value, 10);

      const modeWord = 0x80 | (ga << 5) | (pa << 4) | (pch << 3) | (gb << 2) | (pb << 1) | pcl;
      const bsrWord = (bsel << 1) | bval;

      const code = `; 以第6章例5端口地址为例：PA=3F00H, PB=3F01H, PC=3F02H, 控制口=3F03H
        MOV   DPTR, #3F03H      ; 指向 8255A 控制字寄存器
        MOV   A, #${toAsmHex(modeWord)}         ; 方式控制字 ${toBin(modeWord)}B
        MOVX  @DPTR, A          ; 写入方式控制字
        MOV   A, #${toAsmHex(bsrWord)}         ; PC${bsel} ${bval?"置1":"清0"} 控制字 ${toBin(bsrWord)}B
        MOVX  @DPTR, A          ; 写入置位/复位控制字（同样写向控制口！）`;

      root.querySelector("#pOut").innerHTML = `
        <h2 style="margin-top:0;font-size:17px;">生成结果（适配第6章例5：3F00H~3F03H）</h2>
        <div class="result-kpi-grid">
          <div class="result-kpi"><div class="result-kpi-lbl">方式控制字</div><div class="result-kpi-val">${toHex(modeWord)}</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">方式字二进制</div><div class="result-kpi-val" style="font-size:14.5px;">${toBin(modeWord)}B</div></div>
          <div class="result-kpi"><div class="result-kpi-lbl">PC${bsel} ${bval?"置1":"清0"}控制字</div><div class="result-kpi-val">${toHex(bsrWord)}</div></div>
        </div>
        <div class="reg-diagram">
          <div class="reg-header"><span class="reg-name">方式控制字位拆解</span><span>D7=1 表示方式选择</span></div>
          <div class="reg-bits">
            ${["1 (方式)", (ga>>1)&1, ga&1, pa, pch, gb, pb, pcl].map((v,i) => `
              <div class="reg-bit"><div class="reg-bit-idx">D${7-i}</div><div class="reg-bit-sym">${v}</div></div>
            `).join("")}
          </div>
        </div>
        <div class="code-card">
          <div class="code-head"><span>8255A 初始化汇编代码</span><button class="copy-btn" data-copy>复制代码</button></div>
          <pre>${code}</pre>
        </div>
      `;
      bindCopyButtons(root.querySelector("#pOut"));
    }

    ids.forEach(id => root.querySelector("#" + id).addEventListener("change", calc));
    calc();
  }

  function bindCopyButtons(scope) {
    scope.querySelectorAll("[data-copy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pre = btn.closest(".code-card").querySelector("pre");
        navigator.clipboard?.writeText(pre.textContent).then(() => {
          btn.textContent = "已复制 ✓";
          setTimeout(() => { btn.textContent = "复制代码"; }, 1400);
        }).catch(() => {
          btn.textContent = "请手动选择";
        });
      });
    });
  }

  return { render };
})();
