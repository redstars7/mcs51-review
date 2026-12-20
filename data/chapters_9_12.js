/* ==========================================================================
   第9章 ~ 第12章 课程精讲数据（严格对齐 CHAP-9~12 PPT 与配套教材）
   ========================================================================== */
window.REVIEW_DATA.registerChapters([
  {
    id: "ch09",
    shortCode: "CH-09",
    shortTitle: "中断系统",
    title: "第9章 中断系统",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-9 中断系统 (62页)",
    bookRef: "教材第5章 中断系统 (P141~159)",
    summary: "掌握 8051 五大中断源、入口向量地址与自然优先级，熟背 TCON/SCON/IE/IP 位定义及中断标志硬件/软件清除规则，吃透中断响应 6 条件、3~8 机器周期响应时间、堆栈压栈顺序、汇编中断编程及 I/O 扩展外部中断。",
    tags: ["5大中断源", "入口向量", "IE/IP/TCON", "响应时间3~8周期", "RETI与现场保护"],
    relatedLab: "memory",
    sections: [
      {
        title: "中断概念、5 大中断源与入口向量（期末必默写！）",
        points: [
          "<strong>中断的 3 大作用</strong>：① <strong>分时操作</strong>（协调高速 CPU 与慢速外设）；② <strong>实时处理</strong>；③ <strong>故障处理</strong>。",
          "<strong>8051 中断构成</strong>：<strong>5 个中断源</strong>、<strong>6 个中断请求信号</strong>（串口发送 <code>TI</code> 与接收 <code>RI</code> 经或门共用 1 个中断源）、4 个可位寻址 SFR（<code>TCON</code>、<code>SCON</code>、<code>IE</code>、<code>IP</code>）及 <strong>2 个不可寻址的内部优先级触发器</strong>（支持 <strong>2 级</strong> 中断嵌套）。",
          "<strong>入口地址间隔仅 8 字节</strong>（<code>0003H → 000BH → 0013H → 001BH → 0023H</code>），故通常在入口处放置 <code>LJMP</code> 或 <code>SJMP</code> 跳转至主 ROM 区的中断服务程序（ISR）。"
        ],
        tables: [
          {
            caption: "8051 五大中断源核心参数总表（CHAP-9 Slide 17~34）",
            headers: ["自然优先级", "中断源", "外部引脚", "入口地址", "中断标志", "标志清除方式（高频考点！）"],
            rows: [
              ["<strong>1（最高）</strong>", "外部中断 0 (<code>/INT0</code>)", "<code>P3.2</code>", "<code>0003H</code>", "<code>IE0</code>", "下降沿：<strong>硬件自动清0</strong>；低电平：需引脚恢复高电平"],
              ["<strong>2</strong>", "定时器 0 (<code>T0</code>)", "—", "<code>000BH</code>", "<code>TF0</code>", "中断方式：<strong>硬件自动清0</strong>；查询方式：软件清0"],
              ["<strong>3</strong>", "外部中断 1 (<code>/INT1</code>)", "<code>P3.3</code>", "<code>0013H</code>", "<code>IE1</code>", "下降沿：<strong>硬件自动清0</strong>；低电平：需引脚恢复高电平"],
              ["<strong>4</strong>", "定时器 1 (<code>T1</code>)", "—", "<code>001BH</code>", "<code>TF1</code>", "中断方式：<strong>硬件自动清0</strong>；查询方式：软件清0"],
              ["<strong>5（最低）</strong>", "串行口 (<code>TX / RX</code>)", "—", "<code>0023H</code>", "<code>TI / RI</code>", "<strong>无论中断还是查询，均必须软件清0！</strong>"]
            ]
          }
        ]
      },
      {
        title: "中断相关 4 个 SFR 寄存器位图",
        registers: [
          {
            name: "TCON",
            title: "定时器/外部中断控制寄存器",
            meta: "地址 88H · 可位寻址 · 复位 00H",
            bits: [
              { sym: "TF1", desc: "T1溢出标志" },
              { sym: "TR1", desc: "T1运行控制" },
              { sym: "TF0", desc: "T0溢出标志" },
              { sym: "TR0", desc: "T0运行控制" },
              { sym: "IE1", desc: "INT1标志" },
              { sym: "IT1", desc: "0电平/1边沿" },
              { sym: "IE0", desc: "INT0标志" },
              { sym: "IT0", desc: "0电平/1边沿" }
            ]
          },
          {
            name: "IE",
            title: "中断允许寄存器（两级控制）",
            meta: "地址 A8H · 可位寻址 · 复位 00H",
            bits: [
              { sym: "EA", desc: "总中断允许" },
              { sym: "—", desc: "保留" },
              { sym: "—", desc: "保留" },
              { sym: "ES", desc: "串口允许" },
              { sym: "ET1", desc: "T1允许" },
              { sym: "EX1", desc: "INT1允许" },
              { sym: "ET0", desc: "T0允许" },
              { sym: "EX0", desc: "INT0允许" }
            ]
          },
          {
            name: "IP",
            title: "中断优先级寄存器（1=高, 0=低）",
            meta: "地址 B8H · 可位寻址 · 复位 00H",
            bits: [
              { sym: "—", desc: "保留" },
              { sym: "—", desc: "保留" },
              { sym: "—", desc: "保留" },
              { sym: "PS", desc: "串口优先级" },
              { sym: "PT1", desc: "T1优先级" },
              { sym: "PX1", desc: "INT1优先级" },
              { sym: "PT0", desc: "T0优先级" },
              { sym: "PX0", desc: "INT0优先级" }
            ]
          }
        ],
        points: [
          "<strong>外部中断触发信号宽度要求（Slide 22）</strong>：CPU 每机器周期 <code>S5P2</code> 采样一次 <code>/INT0, /INT1</code>。<strong>下降沿触发</strong>要求高、低电平各至少保持 <strong>1 个机器周期</strong>；<strong>低电平触发</strong>要求低电平持续到 CPU 响应为止，且在 <code>RETI</code> 前撤除，否则重复进入中断。"
        ]
      },
      {
        title: "中断响应条件、过程、响应时间与子程序对比",
        points: [
          "<strong>中断响应 6 条件（须同时满足）</strong>：① 有中断源请求（标志=1）；② <code>EA=1</code>；③ 该源分允许位=1；④ <strong>无同级或高级中断正在服务</strong>；⑤ <strong>现行指令已执行完毕</strong>；⑥ <strong>若现行指令为 <code>RETI</code> 或访问 <code>IE / IP</code> 的指令，还须再执行完下一条指令</strong>。（后 3 条的反面即 3 种<strong>中断受阻/延后条件</strong>）",
          "<strong>硬件自动完成 vs 软件完成（必考！）</strong>：<strong>硬件自动</strong>完成「置位内部优先级触发器、清部分中断标志（TI/RI 除外）、<strong>保护断点 PC 入栈（先压 PCL，后压 PCH）</strong>、装入入口向量、执行 <code>RETI</code> 时清优先级标志并弹出 PC」；<strong>用户软件</strong>负责「<strong>保护现场（PUSH ACC/PSW/DPTR 等）与恢复现场</strong>、清除 TI/RI」。",
          "<strong>中断响应时间：最短 3 机器周期，最长 8 机器周期</strong>（无同/高级中断服务时）：<br>• <strong>最短 3 周期</strong> = 查询(1) + 硬件保护断点长调用(2)；<br>• <strong>最长 8 周期</strong> = 刚遇 <code>RETI</code> 或访问 <code>IE/IP</code>(2) + 必须再执行的下一条最长指令 <code>MUL/DIV</code>(4) + 保护断点(2)。"
        ],
        traps: [
          "<strong><code>RETI</code> 与 <code>RET</code> 绝不可互换！</strong> 二者都从堆栈弹出 2 字节断点到 PC，但 <code>RETI</code> 额外<strong>清除内部不可寻址的优先级标志触发器</strong>；若用 <code>RET</code> 代替，系统会永远以为该级中断仍在服务，再也不响应同级/低级中断！",
          "<strong>高优先级中断嵌套规则</strong>：低级中断可被高级打断；高级中断不可被任何中断打断，且返回主程序后至少再执行 1 条指令才能响应新中断。"
        ]
      },
      {
        title: "汇编中断程序设计、堆栈追踪与 I/O 扩展外部中断",
        codeExamples: [
          {
            title: "例 5-2 堆栈压栈顺序演示 & 双中断标准模板（CHAP-9 Slide 53~56）",
            code: `        ORG   0000H
        LJMP  MAIN
        ORG   0003H
        LJMP  INT0SUB         ; 外部中断0入口 (0003H)
        ORG   001BH
        LJMP  T1SUB           ; 定时器1入口 (001BH)
        ORG   0040H
MAIN:   MOV   SP, #6FH        ; 设栈底指针 6FH
        SETB  IT0             ; INT0 下降沿触发
        SETB  PX0             ; 设 INT0 为高优先级
        SETB  EX0             ; 允许 INT0
        SETB  ET1             ; 允许 T1
        SETB  EA              ; 开总中断
        ; ... 主程序执行 ...
        SJMP  $

        ORG   1000H
INT0SUB:PUSH  ACC             ; 保护现场（入栈顺序）
        PUSH  DPH
        PUSH  DPL
        PUSH  PSW
        SETB  RS0             ; 切换第1组工作寄存器
        ; ... 中断服务处理 ...
        CLR   RS0             ; 恢复第0组工作寄存器
        POP   PSW             ; 逆序恢复现场（FILO）
        POP   DPL
        POP   DPH
        POP   ACC
        RETI                  ; 中断返回（清优先级标志并弹出断点PC）`,
            explain: "<strong>Slide 56 经典入栈考点</strong>：设 <code>SP=6FH</code>，主程序执行完 <code>0051H</code> 指令后响应中断（下一条断点为 <code>0052H</code>），则入栈单元依次为：<code>(70H)=52H (PCL先压!)</code>、<code>(71H)=00H (PCH后压!)</code>、<code>(72H)=ACC</code>、<code>(73H)=DPH</code>、<code>(74H)=DPL</code>、<code>(75H)=PSW</code>，此时 <code>SP=75H</code>。"
          },
          {
            title: "单元 5：与门 + I/O 口（P1.0~P1.3）查询法扩展 4 路外部中断（Slide 58~59）",
            code: `; 硬件：4个中断源/按键 K0~K3 接 P1.0~P1.3，同时经 4输入与门接 /INT0
INT0SUB:SETB  KEYFLAG         ; ISR极简：仅置标志位立即返回
        RETI

; 主程序循环查询标志并按软件优先级依次判别：
LOOP:   JNB   KEYFLAG, LOOP
        CLR   KEYFLAG
        JNB   P1.0, K0_PROC   ; 最先判断 → 软件优先级最高
        JNB   P1.1, K1_PROC
        JNB   P1.2, K2_PROC
        JNB   P1.3, K3_PROC
        SJMP  LOOP`,
            explain: "任一中断源变低，4 输入与门输出产生下降沿触发 <code>/INT0</code>；查询 <code>P1.0~P1.3</code> 的先后顺序决定了各扩展源的软件优先级。"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材5-4 & 5-5 ★：8051 有几个中断源？各入口地址是多少？有几个优先级，同级同时请求如何响应？",
        a: "5 个中断源：<code>/INT0 (0003H)</code>、<code>T0 (000BH)</code>、<code>/INT1 (0013H)</code>、<code>T1 (001BH)</code>、<code>串行口 TI/RI (0023H)</code>。通过 <code>IE</code> 实行总开关 <code>EA</code> + 分允许位两级控制。通过 <code>IP</code> 设为高/低 <strong>2 个优先级</strong>；同级同时请求时按自然优先级依次响应：<code>/INT0 → T0 → /INT1 → T1 → 串行口</code>。"
      },
      {
        star: true,
        q: "教材5-6 ★：各中断源对应的中断标志是什么？如何产生、如何清除？",
        a: "<code>/INT0</code>→<code>IE0</code>（符合触发条件置1，下降沿硬件自动清0，低电平需外引脚变高撤除）；<code>T0</code>→<code>TF0</code>、<code>T1</code>→<code>TF1</code>（溢出置1，中断响应硬件自动清0，查询方式软件清0）；<code>/INT1</code>→<code>IE1</code>（同IE0）；<code>串行口</code>→<code>TI/RI</code>（收发完一帧置1，<strong>必须软件清0</strong>）。"
      },
      {
        star: true,
        q: "教材5-8 & 5-9 & 5-10 ★：试述 8051 中断响应条件、响应过程及响应时间（为什么不能立即响应？）。",
        a: "<strong>6 条件</strong>：有请求标志、<code>EA=1</code>、分允许=1、无同/高级在服务、现行指令执行完、若现行指令为 <code>RETI</code> 或访问 <code>IE/IP</code> 则须再执行完下条指令。<br><strong>原因与时间</strong>：因需等待现行指令结束、受阻于 <code>RETI/IE/IP</code> 或同高级中断服务，故不能立即响应；无同高级服务时响应时间为 <strong>3~8 个机器周期</strong>。"
      },
      {
        q: "教材5-12 & 5-13：响应中断与调用子程序有何异同？C51 中断函数有何特点？",
        a: "<strong>异同</strong>：均硬件自动压栈 PC 断点、软件保护现场、均可嵌套；但中断随机发生、入口固定、时间不固定、以 <code>RETI</code> 返回（清优先级标志），子程序主动调用、入口自定、以 <code>RET</code> 返回。<br><strong>C51 中断函数</strong>：格式 <code>void isr(void) interrupt n [using m]</code>（n=0~4 依次对应 INT0/T0/INT1/T1/UART），编译器自动生成入口跳转、自动 <code>PUSH/POP</code> 保护恢复现场、自动使用 <code>RETI</code> 返回；注意点：无参数无返回值、不能被主程序直接调用、尽量简短。"
      }
    ]
  },

  {
    id: "ch10",
    shortCode: "CH-10",
    shortTitle: "定时器与计数器",
    title: "第10章 定时器与计数器",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-10 定时器与计数器 (79页)",
    bookRef: "教材第6章 定时器/计数器 (P160~179)",
    summary: "掌握 8051 双 16 位加法定时器 T0/T1 的结构、TMOD/TCON 控制位、定时 vs 计数本质区别（最高外部计数频率 f_osc/24）、4 种工作方式（重点方式1与方式2）、初值精确计算公式、飞读防错、长定时/测脉宽/扩展中断与实时时钟设计。",
    tags: ["TMOD/TCON", "方式1与方式2", "初值公式", "飞读", "长定时与方波"],
    relatedLab: "timer",
    sections: [
      {
        title: "定时与计数原理、SFR 结构与最高外部计数频率",
        points: [
          "<strong>加法计数器结构</strong>：8051 片内 T0、T1 为 <strong>16 位加法计数器</strong>（独立芯片如 8253/8254 多为减法计数器），累加到全 1 再来 1 脉冲回全 0 并置溢出标志 <code>TFx=1</code>。",
          "<strong>定时 vs 计数核心区别（脉冲来源不同！）</strong>：<br>• <strong>定时模式（<code>C/T=0</code>）</strong>：对内部晶振 12 分频脉冲（即机器周期 <code>T_M = 12/f_osc</code>）加 1 计数，不消耗 CPU 时间；<br>• <strong>计数模式（<code>C/T=1</code>）</strong>：对外部引脚 <code>T0(P3.4)</code> 或 <code>T1(P3.5)</code> 输入脉冲的<strong>下降沿</strong>加 1 计数。",
          "<strong>外部脉冲最高计数频率（必考！）</strong>：CPU 每机器周期采样一次引脚，识别下降沿需高、低电平各大于 1 个机器周期，故最高外部计数频率 <strong><code>f_max = 1 / (2·T_M) = f_osc / 24</code></strong>（如 12MHz 时最高 500kHz）。"
        ],
        registers: [
          {
            name: "TMOD",
            title: "定时器/计数器工作方式寄存器（高4位T1，低4位T0）",
            meta: "地址 89H · 不可位寻址！ · 复位 00H",
            bits: [
              { sym: "GATE", desc: "T1门控位" },
              { sym: "C/T", desc: "T1 0定/1计" },
              { sym: "M1", desc: "T1方式高位" },
              { sym: "M0", desc: "T1方式低位" },
              { sym: "GATE", desc: "T0门控位" },
              { sym: "C/T", desc: "T0 0定/1计" },
              { sym: "M1", desc: "T0方式高位" },
              { sym: "M0", desc: "T0方式低位" }
            ]
          }
        ]
      },
      {
        title: "四种工作方式与初值计算公式（期末核心计算大题！）",
        tables: [
          {
            caption: "T0 / T1 四种工作方式对照（CHAP-10 Slide 16~21）",
            headers: ["M1 M0", "方式", "位数与模值 M", "12MHz 最大单次定时", "核心特点与误差分析"],
            rows: [
              ["<code>0 0</code>", "方式 0", "13 位（THx高8 + TLx低5），<code>M=8192</code>", "<code>8.192 ms</code>", "兼容 8048，较少使用"],
              ["<code>0 1</code>", "<strong>方式 1</strong>", "16 位（THx + TLx），<code>M=65536</code>", "<code>65.536 ms</code>", "<strong>最常用</strong>；溢出后须<strong>软件立即重装初值</strong>，因响应延迟存在微小定时误差"],
              ["<code>1 0</code>", "<strong>方式 2</strong>", "8 位自动重装（TLx计数，THx存初值），<code>M=256</code>", "<code>256 μs</code>", "溢出时硬件自动将 THx 重装入 TLx，<strong>无重装误差</strong>，专用于精密短定时与<strong>串口波特率</strong>"],
              ["<code>1 1</code>", "方式 3", "仅 T0 拆为 TL0(8位定/计) + TH0(8位定)", "<code>256 μs</code>", "T1 在方式 3 停止计数，较少应用"]
            ]
          }
        ],
        formulas: [
          {
            title: "定时 / 计数初值通用公式（必背！可去「实验室②」秒算验证）",
            expr: "X = M - N = 2^L - (t / T_M) = 2^L - (t · f_osc / 12)",
            note: "其中 <code>M = 2^L</code>（方式0为8192、方式1为65536、方式2为256），<code>T_M = 12 / f_osc</code>。<br>• <strong>例6-1</strong>：6MHz(T_M=2μs) 定时 1ms → N=500，方式1，<code>X = 65536 - 500 = 65036 = FE0CH</code>（<code>TH1=0FEH, TL1=0CH</code>）。<br>• <strong>例6-2</strong>：12MHz(T_M=1μs) 定时 50ms → N=50000，方式1，<code>X = 65536 - 50000 = 15536 = 3CB0H</code>（<code>TH1=3CH, TL1=0B0H</code>）。<br>• <strong>例6-3</strong>：12MHz 定时 250μs → N=250，方式2，<code>X = 256 - 250 = 6</code>（<code>TH1=TL1=06H</code>）。"
          }
        ],
        points: [
          "<strong>初始化 4 步骤</strong>：① 写 <code>TMOD</code>（不可位寻址）→ ② 装 <code>THx / TLx</code> 初值 → ③ 设 <code>IE</code> 开/关中断 → ④ <code>SETB TRx</code> 启动。",
          "<strong>短 / 中 / 长定时分级实现</strong>：几 μs 级用软件 <code>NOP</code>；≤256μs 用方式 2；≤65.536ms 用方式 1；更长定时（如 1s、1min）采用 <strong>方式 1（如 50ms）+ 软件循环计数器（如计 20 次 = 1s）</strong>。"
        ],
        traps: [
          "<strong>计数器的“飞读”相位误差（Slide 36~37）</strong>：直接先后读 <code>TH0</code> 和 <code>TL0</code> 时若恰逢 <code>00FFH → 0100H</code> 进位，会错读为 <code>0000H</code> 或 <code>01FFH</code>！解决法：<code>RDT0: MOV A,TH0 / MOV R1,TL0 / CJNE A,TH0,RDT0 / MOV R0,A / RET</code>（前后两次读高字节一致才采信）。",
          "<strong>软件最高频方波计算（例6-4/6-5）</strong>：12MHz 下 <code>LOOP: CPL P1.0(1T) ; SJMP LOOP(2T)</code> → 高/低各 3μs，周期 6μs，占空比 50%，精确频率 <code>166.67kHz</code>；<code>SETB P1.0; CLR P1.0; SJMP LOOP</code> → 高 1μs 低 3μs，周期 4μs，占空比 25%，频率 <code>250kHz</code>。"
        ]
      },
      {
        title: "PPT 五大经典应用实例（方波、计数、测脉宽、扩中断、实时时钟）",
        codeExamples: [
          {
            title: "例 6-6：12MHz 用 T1 方式 1 中断在 P1.0 输出 2ms 方波（半周期 1ms）",
            code: `        ORG   0000H
        LJMP  MAIN
        ORG   001BH
        LJMP  T1SUB
        ORG   0030H
MAIN:   MOV   TMOD, #10H      ; T1 定时方式1 (M1M0=01)
        MOV   TH1, #0FCH      ; X = 65536 - 1000 = 64536 = FC18H
        MOV   TL1, #18H
        SETB  ET1
        SETB  EA
        SETB  TR1             ; 启动 T1
        SJMP  $

T1SUB:  MOV   TH1, #0FCH      ; 方式1溢出后必须重装初值！
        MOV   TL1, #18H
        CPL   P1.0            ; 每 1ms 翻转一次 → 周期 2ms 方波
        RETI`,
            explain: "若改用查询方式，主循环为 <code>JNB TF1, $</code> → <code>CLR TF1</code>（查询法必须软件清 TF1！）→ 重装初值 → <code>CPL P1.0</code>。"
          },
          {
            title: "例 6-7 & 例 6-8 & 例 6-9：工件计数 / 脉宽测量 / 扩展外部中断核心配置",
            code: `; --- 例6-7：T0计数方式2，每满100件(P3.4输入脉冲)溢出中断打包 ---
        MOV   TMOD, #06H      ; 0000 0110B: T0 计数(C/T=1), 方式2(自动重装)
        MOV   TH0, #9CH       ; X = 256 - 100 = 156 = 9CH
        MOV   TL0, #9CH

; --- 例6-8：利用 GATE=1 测量 /INT1(P3.3) 高电平脉宽（12MHz, T1方式1） ---
        MOV   TMOD, #90H      ; 1001 0000B: T1 GATE=1, C/T=0, 方式1
        CLR   TR1
        MOV   TH1, #00H
        MOV   TL1, #00H
        JB    P3.3, $         ; 等待引脚变低
        SETB  TR1             ; 开启允许（此时P3.3=0尚不计数）
        JNB   P3.3, $         ; 等待上升沿 → 开始硬件计数
        JB    P3.3, $         ; 等待下降沿 → 硬件自动停止计数
        CLR   TR1             ; 读 TH1:TL1 即脉宽微秒数！

; --- 例6-9：利用 T0 扩展 1 个下降沿外部中断（P3.4引脚） ---
        MOV   TMOD, #06H      ; T0 计数方式2
        MOV   TH0, #0FFH      ; 初值 FFH：每来 1 个下降沿即溢出触发 TF0 中断！
        MOV   TL0, #0FFH`,
            explain: "记住三个万能配置字：<code>06H</code>（T0 方式2 计数）、<code>90H</code>（T1 GATE=1 测脉宽）、初值 <code>0FFH</code>（1 个脉冲即溢出变身外部中断源，可将 8051 外部中断扩至 4 个）。"
          },
          {
            title: "例 6-10：12MHz 实时时钟 T0 中断核心（50ms×20=1s，BCD 进位）",
            code: `; RAM 分配：43H(50ms计数), 42H(秒), 41H(分), 40H(时) — 均存压缩BCD码
T0INT:  PUSH  PSW
        PUSH  ACC
        MOV   TH0, #3CH       ; 重装 50ms 初值 (3CB0H)
        MOV   TL0, #0B0H
        INC   43H
        MOV   A, 43H
        CJNE  A, #20, T0RET   ; 未满 20 次(1秒)直接返回
        MOV   43H, #00H
        MOV   A, 42H
        ADD   A, #01H
        DA    A               ; 压缩 BCD 十进制调整！
        MOV   42H, A
        CJNE  A, #60H, T0RET  ; 秒未满 60 返回（分满60H、时满24H同理递增清零）
        MOV   42H, #00H
        ; ... 分(41H)、时(40H) 进位逻辑同上 ...
T0RET:  POP   ACC
        POP   PSW
        RETI`,
            explain: "结合第 4 章 <code>DA A</code> 的绝佳综合应用：存压缩 BCD 码后，拆十位/个位显示只需 <code>ANL A,#0FH</code> 与 <code>SWAP A</code>，免去 <code>DIV AB</code>！"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材6-3（PPT布置作业 P181 2~6,8,9）：晶振为 6MHz 和 12MHz 时，方式 1 和方式 2 的最大定时时间各是多少？",
        a: "• <strong>12MHz（T_M = 1μs）</strong>：方式 1 最大 <code>65536 × 1μs = 65.536 ms</code>；方式 2 最大 <code>256 × 1μs = 256 μs</code>。<br>• <strong>6MHz（T_M = 2μs）</strong>：方式 1 最大 <code>65536 × 2μs = 131.072 ms</code>；方式 2 最大 <code>256 × 2μs = 512 μs</code>。"
      },
      {
        star: true,
        q: "教材6-8（作业题）：12MHz 晶振，仅用 T1 定时，在 P1.0 输出周期 2ms 方波，P1.1 输出周期 500μs 方波，如何编程？",
        a: "找两个半周期的最大公约数：P1.0 半周期 <code>1000μs</code>，P1.1 半周期 <code>250μs</code>，公约数为 <strong>250μs</strong>！选 T1 <strong>方式 2（8位自动重装）</strong> 定时 250μs（<code>TMOD=#20H, TH1=TL1=#06H</code>）。每次中断（250μs）：先 <code>CPL P1.1</code>，再对软计数器 <code>R7</code>（初值4）执行 <code>DJNZ R7, RET1</code>，满 4 次（1000μs）时重装 <code>R7=#4</code> 并 <code>CPL P1.0</code>！"
      },
      {
        star: true,
        q: "教材6-9（作业题）：12MHz 晶振，在 P1.0 产生频率 100Hz、占空比 30% 的方波。",
        a: "周期 <code>T = 1/100Hz = 10ms</code>，高电平 <strong>3ms</strong>，低电平 <strong>7ms</strong>。用 T0 方式 1 中断：每次中断检测 <code>P1.0</code> 状态：若当前为高（需变低），则 <code>CLR P1.0</code> 并装 7ms 初值 <code>65536-7000 = 58536 = E4A8H</code>；若当前为低（需变高），则 <code>SETB P1.0</code> 并装 3ms 初值 <code>65536-3000 = 62536 = F448H</code>（亦可用 1ms 时基软计数 3 次高/7 次低）。"
      }
    ]
  },

  {
    id: "ch11",
    shortCode: "CH-11",
    shortTitle: "模拟接口技术 (A/D与D/A)",
    title: "第11章 模拟接口技术",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-11 模拟接口技术 (104页)",
    bookRef: "教材第9章 模拟接口技术 (P285~320)",
    summary: "掌握模拟 I/O 通道（传感器→放大滤波→MUX→S/H→A/D & D/A）、量化与编码、D/A 权电阻与 T 型 R-2R 网络、D/A 与 A/D 核心技术指标辨析，重点吃透并行芯片 DAC0832（三方式/单双极性/信号发生器）与 ADC0809（逐次逼近/三步控制/温度采集实例）。",
    tags: ["MUX与S/H", "R-2R网络", "分辨率vs精度", "DAC0832", "ADC0809"],
    sections: [
      {
        title: "模拟通道组成、MUX、采样保持 S/H 与量化编码",
        points: [
          "<strong>模拟输入通道链路</strong>：控制对象 → 传感器（温度/电压、4~20mA 电流、频率）→ 放大滤波 → <strong>多路开关 MUX</strong>（如 4选1 <code>CD4052</code>、8选1 <code>CD4051</code>、16选1 <code>CD4067</code>）→ <strong>采样保持器 S/H</strong> → <strong>A/D 转换器</strong> → I/O 接口 → CPU。",
          "<strong>采样保持器 S/H 作用</strong>：由模拟开关 S + 保持电容 <code>C_H</code> + 缓冲放大器组成；当被测信号变化较快、在 A/D 转换时间 <code>t_c</code> 内变化量不可忽略时，必须加 S/H 冻结采样电平。",
          "<strong>双极性编码对比（FSR=±5V, 4位）</strong>：① <strong>符号-数值码</strong>（0111=+7, 0000=+0, 1000=-0, 1111=-7，存在 ±0）；② <strong>偏移二进制码</strong>（1111=+7, <strong>1000=0V</strong>, 0000=-8=-5V，最常用于双极性 DAC 如 <code>80H→0V</code>）。"
        ],
        formulas: [
          {
            title: "量化单位、电压分辨率与量化误差公式（必考计算！）",
            expr: "LSB = q = FSR / 2^n  ；  理想量化误差 = ± (1/2) LSB = ± FSR / 2^(n+1)",
            note: "• 8位、5V 满量程：<code>LSB = 5000mV / 256 ≈ 19.53mV</code>（如 DAC0832、ADC0809）；<br>• 12位、5V 满量程：<code>LSB = 5000mV / 4096 ≈ 1.22mV</code>（雨课堂 Slide 44 原题）；<br>• 14位、5V 满量程：<code>LSB = 5000mV / 16384 ≈ 0.305mV</code>，量化误差 <code>±0.153mV</code>（教材 9-1 作业题）。"
          }
        ],
        traps: [
          "<strong>三大易混指标辨析（雨课堂 Slide 43/85 & 教材 9-3 必考！）</strong>：<br>• <strong>分辨率</strong>：<strong>仅由位数 n 决定</strong>（电压分辨率由 n 和满量程 FSR 决定）；<br>• <strong>量化误差</strong>：<strong>理论上为 ±1/2 LSB，由位数（分辨率）决定，而非由精度决定！</strong>（Slide 85 判断题：“A/D精度决定量化误差” → <strong>错！</strong>）；<br>• <strong>转换精度</strong>：实际转换值与理论值之最大偏差，由器件制作误差（量化误差、零点、温漂、微分/积分线性度 DNLE/INLE）共同决定。"
        ]
      },
      {
        title: "D/A 转换原理（R-2R）与 DAC0832 芯片详解",
        points: [
          "<strong>T 型 R-2R 电阻网络优势</strong>：相比权电阻网络，仅需 <code>R</code> 和 <code>2R</code> 两种阻值便于集成；各节点等效电阻均为 <code>2R</code>，总等效电阻为 <code>R</code>；经 <code>R_f = R</code> 的运放 I/V 转换后输出电压 <strong><code>V_o = -V_REF · (D / 2^n)</code></strong>（最大输出比 <code>-V_REF</code> 少 1 LSB）。",
          "<strong>DAC0832 核心特征</strong>：8 位并行、<strong>电流输出型</strong>（<code>IOUT1 + IOUT2 = 常数</code>，必须外接运放实现 I/V 变换）、建立时间 <code>1μs</code>、20 脚、内部含<strong>两级锁存器</strong>（输入寄存器 <code>LE1</code> 受 <code>ILE, /CS, /WR1</code> 控；DAC 寄存器 <code>LE2</code> 受 <code>/XFER, /WR2</code> 控）。"
        ],
        tables: [
          {
            caption: "DAC0832 三种工作方式与单/双极性输出（CHAP-11 Slide 50~52, 66）",
            headers: ["工作方式", "控制端接法", "特点与典型应用场景"],
            rows: [
              ["<strong>直通方式</strong>", "<code>ILE=+5V</code>，<code>/CS, /WR1, /WR2, /XFER</code> 全接地", "两级锁存器均直通，无锁存能力，不直接挂总线，需外部锁存数据"],
              ["<strong>单缓冲方式</strong>", "输入寄存器受控（<code>/CS</code> 接译码，<code>/WR1</code> 接 <code>/WR</code>）；<code>/XFER, /WR2</code> 接地", "仅需一次 <code>MOVX @DPTR, A</code> 写入即锁存并转换，用于<strong>单路 D/A 输出</strong>"],
              ["<strong>双缓冲方式</strong>", "输入寄存器与 DAC 寄存器均独立受控", "先分时把各路数据送入各芯片输入寄存器，再同时发 <code>/XFER+/WR2</code> 信号，用于<strong>多路 DAC0832 同步输出</strong>！"]
            ]
          }
        ],
        codeExamples: [
          {
            title: "DAC0832 三角波发生器核心代码 & 双极性输出规律（Slide 52, 62）",
            code: `; 双极性三运放电路 (V_REF=+5V)：00H → -5V,  80H → 0V,  FFH → +5V
; 单缓冲方式由 P1.0 控 /CS+/WR1，P0 送数据，生成连续三角波：
TRIANG: MOV   A, #DMIN        ; 从波谷 DMIN 开始上升
UPLOOP: CLR   P1.0            ; 选通锁存并转换
        MOV   P0, A
        SETB  P1.0
        LCALL DELAY           ; 改变 DELAY 可直接调节输出波形频率！
        INC   A
        CJNE  A, #DMAX, UPLOOP
DNLOOP: CLR   P1.0            ; 达波峰 DMAX 后开始下降（峰值仅输出一次）
        MOV   P0, A
        SETB  P1.0
        LCALL DELAY
        DEC   A
        CJNE  A, #DMIN, DNLOOP
        SJMP  UPLOOP`,
            explain: "教材 9-8 作业考点：修改 DAC 波形发生器频率的两种方法——① 改变每个采样点间的延时/定时时间；② 在固定采样率下改变每周期点数（查表步长）。"
          }
        ]
      },
      {
        title: "A/D 转换原理（逐次逼近型）与 ADC0809 详解",
        points: [
          "<strong>A/D 两大类型对比</strong>：① <strong>逐次逼近型</strong>（中速，如 <code>ADC0809</code> 8位/120μs、<code>AD574A</code> 12位）：内部由 <code>SAR + DAC + 比较器</code> 构成，类比二进制砝码天平，从 MSB 到 LSB 逐位试探（4位+5V 测 3V：1000(2.5V留)→1100(3.75V去)→1010(3.125V去)→1001(2.8125V留)）；② <strong>双积分型</strong>（慢速、抗工频干扰强，如 <code>MC14433 / ICL7135</code>）。",
          "<strong>ADC0809 关键引脚</strong>：<code>IN0~IN7</code>（8 路模拟输入）、<code>C B A</code>（000~111 选通道，常接 <code>A2~A0</code>）、<code>ALE</code>（上升沿锁存通道地址）、<code>START</code>（下降沿启动转换）、<code>CLK</code>（时钟，最大 640kHz，常用 500kHz）、<code>EOC</code>（转换中为低电平，<strong>转换结束变高电平</strong>）、<code>OE</code>（高电平三态输出 <code>D7~D0</code>）。",
          "<strong>ADC0809 控制三过程（Slide 91 填空必背！）</strong>：<strong>① 启动转换</strong>（<code>MOVX @DPTR, A</code> 产生 <code>/WR</code> 同时驱动 <code>ALE</code> 与 <code>START</code>）→ <strong>② 等待转换结束</strong>（查询 <code>EOC</code> 变高 / <code>EOC</code> 经反相器接 <code>/INT1</code> 触发中断 / 固定延时 &gt;120μs）→ <strong>③ 读入转换结果</strong>（<code>MOVX A, @DPTR</code> 产生 <code>/RD</code> 驱动 <code>OE</code> 读数据）。"
        ],
        codeExamples: [
          {
            title: "ADC0809 8 路模拟信号轮流采集汇编程序（教材 9-5 作业 & PPT Slide 88~99）",
            code: `; 硬件假设：ADC0809 通道 0~7 端口地址 7F00H~7F07H (如第6章例5)，EOC 接 P3.3
; 功能：轮流采集 IN0~IN7，结果依次存入片内 RAM 30H~37H
ADC_ALL:MOV   DPTR, #7F00H    ; 指向通道 IN0 地址
        MOV   R0, #30H        ; 结果缓冲区首址
        MOV   R7, #08H        ; 共 8 个通道
AD_LP:  MOVX  @DPTR, A        ; ① 写空操作：锁存通道地址并启动 A/D 转换
        NOP                   ; 稍等 EOC 变低
WAIT:   JNB   P3.3, WAIT      ; ② 查询等待 EOC=1（转换结束）
        MOVX  A, @DPTR        ; ③ 读出转换结果（使能 OE）
        MOV   @R0, A          ; 存入缓冲区
        INC   DPTR            ; 指向下一通道 (7F01H...7F07H)
        INC   R0
        DJNZ  R7, AD_LP
        RET`,
            explain: "注意 PPT 温度采集实例（Slide 99）中硬件 <code>EOC</code> 经反相接入或低有效判断写作 <code>JB ADC_EOC, Wait_EOC</code>，而原始芯片引脚 <code>EOC</code> 为<strong>高电平有效（转换结束=1）</strong>，写题时务必确认 <code>EOC</code> 到引脚之间是否加了反相器！"
          }
        ]
      },
      {
        title: "教材补充：串行 A/D (TLC549)、串行 D/A (LTC1446) 与 A/D 扩展按键",
        points: [
          "<strong>串行接口芯片</strong>（教材 9.2/9.3 节，PPT 未细讲）：<code>TLC549</code>（8位串行 SPI 接口 A/D，仅需 <code>/CS, I/O CLK, DATA OUT</code> 3 线）；<code>LTC1446</code>（双路 12 位串行 D/A，极大节省 MCU 引脚）。",
          "<strong>单路 A/D 扩展多按键原理</strong>（教材 9-6 题）：将 16 个按键分别接入不同抽头的串联电阻分压网络，按下不同按键在 ADC 输入端产生各不相同的离散分压值，读取 A/D 数值区间即可判别键值，仅占 1 根模拟引脚！"
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材9-1（PPT作业 P324 1~5, 7~10）：某 14 位 ADC，满量程输入电压为 5V，求电压分辨率和理想量化误差。",
        a: "电压分辨率 <code>LSB = 5V / 2^14 = 5000mV / 16384 ≈ 0.3052 mV</code>；理想量化误差 = <code>± 1/2 LSB ≈ ± 0.1526 mV</code>。"
      },
      {
        star: true,
        q: "教材9-4 & 9-7（作业题）：电流输出型 DAC 如何转为电压输出？什么情况下必须使用 DAC0832 双缓冲方式？",
        a: "① 在 <code>IOUT1</code>、<code>IOUT2</code> 端外接运算放大器构成 I/V 变换电路（利用芯片内置反馈电阻 <code>R_FB</code>），输出 <code>V_o = -I_OUT1 · R_FB</code>；再接第二/三级运放可实现双极性输出。<br>② 当系统需要<strong>多路 DAC0832 同步更新模拟输出</strong>（如 X-Y 绘图仪、双轴伺服控制）时，必须采用双缓冲方式：先依次把各通道数据写入各自输入寄存器，最后发统一的 <code>/XFER + /WR2</code> 信号让所有通道同时转换输出。"
      }
    ]
  },

  {
    id: "ch12",
    shortCode: "CH-12",
    shortTitle: "串行总线与通信技术",
    title: "第12章 串行总线及通信技术",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-12 串行总线及通信技术 (93页)",
    bookRef: "教材第7章 串行总线与通信技术 (P180~222)",
    summary: "掌握串行异步帧格式与波特率、奇偶/BCC/CRC 校验，精通 8051 UART 结构、SCON/PCON/SBUF、4 种工作方式与波特率精确公式（11.0592MHz 零误差初值表）、双机与多机通信（SM2/TB8/RB8），对比 RS-232C 与 RS-485，并补充教材 I²C / SPI / 1-Wire(DS18B20) 核心考点。",
    tags: ["异步帧格式", "SCON/PCON", "波特率计算", "RS-232/485", "多机通信", "I2C/SPI/1-Wire"],
    relatedLab: "uart",
    sections: [
      {
        title: "总线分类、串行异步/同步通信与差错校验",
        points: [
          "<strong>三类总线</strong>：芯片总线（片内 DB/AB/CB）、系统总线（内总线：并行 PCI/VXI，串行 I²C/SPI/1-Wire）、通信总线（外总线：并行 IEEE488，串行 RS-232/RS-485）。",
          "<strong>异步通信帧格式（必背顺序！）</strong>：空闲高电平 <code>1</code> → <strong>起始位</strong>（1位 <code>0</code>）→ <strong>数据位</strong>（5~8位，<strong>低位 LSB 在前，高位 MSB 在后</strong>）→ <strong>奇偶校验位</strong>（可选 1 位）→ <strong>停止位</strong>（1 / 1.5 / 2 位 <code>1</code>）。",
          "<strong>同步通信</strong>：至少 3 线（数据、同步时钟、GND），以数据块传送（同步字符 + 数据块 + 校验），无起止位效率高，如 HDLC 协议。",
          "<strong>传送方向 3 种</strong>：<strong>单工</strong>（单向，广播）、<strong>半双工</strong>（分时双向，对讲机/RS-485）、<strong>全双工</strong>（同时双向，电话/RS-232/UART）。",
          "<strong>差错校验 3 种</strong>：① <strong>奇偶校验</strong>（整帧含校验位 1 的个数为奇/偶，只能检奇数位错且不能纠错；雨课堂例：ASCII <code>'B'=42H(1000010)</code> 有 2 个 1，D7 奇校验填 <code>1</code> 得 <strong><code>C2H</code></strong>）；② <strong>累加和校验 BCC</strong>（难检字节换序错）；③ <strong>循环冗余校验 CRC</strong>（多项式除法取余，检错率达 <strong>99.9999%</strong>，如 CRC-16/CCITT/CRC-32）。"
        ]
      },
      {
        title: "8051 UART 结构、SFR 与 4 种工作方式",
        points: [
          "<strong>物理独立的双 SBUF（地址 99H）</strong>：发送缓冲器只写不读（<code>MOV SBUF, A</code> 启动发送），接收缓冲器只读不写（<code>MOV A, SBUF</code> 读出已接收数据）。引脚为 <code>RXD(P3.0)</code> 与 <code>TXD(P3.1)</code>。",
          "<strong>16 倍采样抗干扰（Slide 49）</strong>：异步接收端以 16 倍波特率采样 <code>RXD</code>，取第 <strong>7、8、9</strong> 三个采样点“三中取二”确定逻辑电平。",
          "<strong>TB8 与奇偶标志 P 的对应关系（Slide 50）</strong>：8051 中 <code>PSW.0(P)=1</code> 表示 A 中有奇数个 1，故<strong>偶校验设 <code>TB8 = P</code></strong>，<strong>奇校验设 <code>TB8 = /P</code></strong>。"
        ],
        registers: [
          {
            name: "SCON",
            title: "串行口控制寄存器",
            meta: "地址 98H · 可位寻址 · 复位 00H",
            bits: [
              { sym: "SM0", desc: "方式高位" },
              { sym: "SM1", desc: "方式低位" },
              { sym: "SM2", desc: "多机通信位" },
              { sym: "REN", desc: "1允许接收" },
              { sym: "TB8", desc: "发第9位" },
              { sym: "RB8", desc: "收第9位" },
              { sym: "TI", desc: "发中断(软清)" },
              { sym: "RI", desc: "收中断(软清)" }
            ]
          },
          {
            name: "PCON",
            title: "电源控制寄存器（含波特率加倍位 SMOD）",
            meta: "地址 87H · 不可位寻址！",
            bits: [
              { sym: "SMOD", desc: "1波特率×2" },
              { sym: "—", desc: "保留" },
              { sym: "—", desc: "保留" },
              { sym: "—", desc: "保留" },
              { sym: "GF1", desc: "通用标志1" },
              { sym: "GF0", desc: "通用标志0" },
              { sym: "PD", desc: "掉电模式" },
              { sym: "IDL", desc: "空闲模式" }
            ]
          }
        ],
        tables: [
          {
            caption: "8051 UART 4 种工作方式总表（CHAP-12 Slide 44~54）",
            headers: ["SM0 SM1", "方式", "帧格式与特点", "波特率"],
            rows: [
              ["<code>0 0</code>", "方式 0", "8 位<strong>同步移位寄存器</strong>（RXD 传数据，TXD 出移位时钟，LSB 先），用于配 <code>74HC164/165</code> 扩展 I/O", "固定 <code>f_osc / 12</code>"],
              ["<code>0 1</code>", "<strong>方式 1</strong>", "<strong>10 位异步 UART</strong>（1起 + 8数 + 1停），最常用点对点全双工", "可变：<code>(2^SMOD / 32) × T1溢出率</code>"],
              ["<code>1 0</code>", "方式 2", "<strong>11 位异步 UART</strong>（1起 + 8数 + 第9位TB8/RB8 + 1停），支持校验与多机通信", "固定：<code>(2^SMOD / 64) × f_osc</code>"],
              ["<code>1 1</code>", "<strong>方式 3</strong>", "<strong>11 位异步 UART</strong>（同方式 2，但波特率可编程），用于双机校验与多机通信", "可变：<code>(2^SMOD / 32) × T1溢出率</code>"]
            ]
          }
        ]
      },
      {
        title: "波特率精确计算与 11.0592MHz 常用初值表（期末必考计算！）",
        formulas: [
          {
            title: "T1 工作于方式 2（8位自动重装，禁止 T1 中断）波特率公式（去「实验室③」交互体验）",
            expr: "Baud = (2^SMOD / 32) × [ f_osc / (12 × (256 - TH1)) ]  ⇒  TH1 = 256 - (2^SMOD · f_osc) / (384 · Baud)",
            note: "<strong>为什么工程必须用 11.0592MHz 晶振？</strong> 因 <code>11.0592MHz / 384 = 28800</code>，可被 1200/2400/4800/9600/19200 整除，<strong>波特率误差 = 0.00%</strong>！若用 12MHz 设 9600bps，误差达 +8.51% / -6.99%，远超 <strong>2.5%</strong> 的允许上限，必然通信错码！"
          }
        ],
        tables: [
          {
            caption: "11.0592MHz 晶振常用波特率 T1 方式 2 初值速背表",
            headers: ["目标波特率", "1200 bps", "2400 bps", "4800 bps", "9600 bps", "19200 bps", "57600 bps"],
            rows: [
              ["<code>SMOD</code>", "<code>0</code>", "<code>0</code>", "<code>0</code>", "<code>0</code>", "<code>1</code>", "<code>1</code>"],
              ["<code>TH1 = TL1</code>", "<code>E8H</code>", "<code>F4H</code>", "<code>FAH</code>", "<code>FDH</code>", "<code>FDH</code>", "<code>FFH</code>"]
            ]
          }
        ],
        traps: [
          "<strong>PPT 原表勘误提示（Slide 56）</strong>：原表末两行将 11.0592MHz、SMOD=1 下的 <code>FEH</code> 标作 38400、<code>FFH</code> 标作 115200；按标准 12T 8051 公式严格核算，<code>FEH</code> 实为 <strong>28800 bps</strong>、<code>FFH</code> 实为 <strong>57600 bps</strong>。考试写公式一步步推导绝对拿满分！",
          "<strong>必考防漏点</strong>：① <code>T1</code> 作波特率发生器时须 <code>CLR ET1</code> 禁止 T1 中断，防止每溢出一次就无意义打断 CPU；② <code>TI</code> 和 <code>RI</code> <strong>必须软件清 0</strong>！"
        ]
      },
      {
        title: "RS-232C、RS-485 与 8051 多机通信原理",
        tables: [
          {
            caption: "RS-232C vs RS-485 核心指标对比（CHAP-12 Slide 71, 82, 90）",
            headers: ["特性", "RS-232C（配 MAX232）", "RS-485（配 MAX485）"],
            rows: [
              ["电气逻辑", "<strong>负逻辑单端电平</strong>：逻辑 <code>1</code> = <strong>-5V~-15V</strong>(-12V)，逻辑 <code>0</code> = <strong>+5V~+15V</strong>(+12V)，-3~+3V 非法", "<strong>差分平衡电平</strong>（V_A - V_B）：<strong>+200mV~+2.5V → 1</strong>，<strong>-2.5V~-200mV → 0</strong>"],
              ["传输距离 / 速率", "短距约 <strong>15 m</strong>；低速（标准 20kbps）", "远距达 <strong>1200 m</strong>（100kbps下）；最高 <strong>10 Mbps</strong>"],
              ["抗干扰与组网", "单端共地抗共模干扰差；仅<strong>点对点全双工</strong>", "差分强抗共模干扰；<strong>一主多从半双工组网</strong>（32~256节点，双绞线首末端各并 <strong>120Ω</strong> 匹配电阻）"],
              ["接口芯片控制", "<code>MAX232</code> 单电源 + 4只 <code>1μF</code> 电容完成 TTL↔232 转换；3线制(TXD/RXD/GND)或5线制(+RTS/CTS)", "<code>MAX485</code> 的 <code>/RE</code>(低收) 与 <code>DE</code>(高发) 并联接 MCU <code>P1.0</code> 切换收发方向（<code>1发/0收</code>）"]
            ]
          }
        ],
        points: [
          "<strong>8051 多机通信 5 步流程（方式 2 或 3，必考简答！）</strong>：<br>① <strong>地址帧 <code>TB8=1</code>，数据帧 <code>TB8=0</code></strong>；<br>② 初始化时所有从机设 <strong><code>SM2=1</code></strong>（仅接收 <code>RB8=1</code> 的地址帧，忽略数据帧）；<br>③ 主机置 <code>TB8=1</code> 广播目标从机地址，所有从机均触发 <code>RI=1</code> 并核对地址；<br>④ <strong>匹配从机</strong>将 <strong><code>SM2=0</code></strong> 并应答主机，其余未匹配从机保持 <code>SM2=1</code>；<br>⑤ 主机置 <code>TB8=0</code> 发数据帧，仅被寻址从机（<code>SM2=0</code>）接收，结束后从机重置 <code>SM2=1</code>。"
        ],
        codeExamples: [
          {
            title: "例 7-4：方式 3 双机偶校验通信（1200bps, 11.0592MHz, 发/收核心）",
            code: `; --- 波特率共用初始化 (11.0592MHz, 1200bps, SMOD=0) ---
        MOV   TMOD, #20H      ; T1 方式2自动重装
        MOV   TH1, #0E8H
        MOV   TL1, #0E8H
        MOV   PCON, #00H      ; SMOD=0
        CLR   ET1             ; 禁止T1中断
        SETB  TR1             ; 启动波特率时钟

; --- 甲机发送 1 字节 (带偶校验 TB8 = P) ---
        MOV   SCON, #0C0H     ; 方式3 (SM0SM1=11), REN=0
SEND:   MOV   A, @R0
        MOV   C, P            ; 取奇偶位 P 作为偶校验位
        MOV   TB8, C
        MOV   SBUF, A         ; 写 SBUF 启动发送
        JNB   TI, $           ; 等待发送完毕
        CLR   TI              ; 必须软件清 TI！

; --- 乙机接收 1 字节并校验 ---
        MOV   SCON, #0D0H     ; 方式3, REN=1 允许接收
RECV:   JNB   RI, $           ; 等待接收完毕
        CLR   RI              ; 必须软件清 RI！
        MOV   A, SBUF         ; 读接收数据（自动刷新 PSW.0 即 P）
        MOV   C, P
        JNB   RB8, CHK0
        JNC   ERR             ; RB8=1 但 P=0 → 校验错
        SJMP  OK
CHK0:   JC    ERR             ; RB8=0 但 P=1 → 校验错
OK:     MOV   @R0, A          ; 校验正确存入缓冲区`,
            explain: "看透 <code>0C0H</code>（仅发方式3）、<code>0D0H</code>（收发方式3，REN=1）、<code>MOV C, P / MOV TB8, C</code> 与必须软件清 <code>TI/RI</code>，任何 8051 串口编程题都能举一反三！"
          }
        ]
      },
      {
        title: "教材第7章拓展：I²C、SPI 与 1-Wire (DS18B20) 串行总线",
        tables: [
          {
            caption: "三大常用板级串行总线对比（教材 7.4~7.6 节）",
            headers: ["总线类型", "连线构成", "器件寻址方式", "核心时序与代表芯片"],
            rows: [
              ["<strong>I²C 总线</strong>", "2 线：<code>SDA</code>（数据）+ <code>SCL</code>（时钟），开漏需接<strong>上拉电阻</strong>", "<strong>软件地址寻址</strong>（7位器件地址 + 1位 R/W 方向位）", "起始条件：SCL=1 时 SDA <strong>下降沿</strong>；停止条件：SCL=1 时 SDA <strong>上升沿</strong>；每字节后 1 位应答 ACK。代表：<code>AT24C02</code> EEPROM"],
              ["<strong>SPI 接口</strong>", "4 线：<code>SCLK</code>、<code>MOSI</code>、<code>MISO</code>、<code>/SS(CS)</code>", "<strong>硬件片选线 <code>/SS</code> 寻址</strong>（低有效）", "全双工高速同步移位，无应答位。代表：<code>TLC549 / W25Q16 / SD卡</code>"],
              ["<strong>1-Wire 单总线</strong>", "仅 <strong>1 根</strong>双向数据线 DQ（+GND，支持寄生供电）", "64 位全球唯一 <strong>ROM 序列号</strong>寻址", "3 种基本时序：<strong>复位/存在脉冲、写时隙（写0/写1）、读时隙</strong>。代表：<strong><code>DS18B20</code> 数字温度传感器</strong>（指令 <code>CCH</code>跳过ROM→<code>44H</code>启动测温→<code>BEH</code>读暂存器）"]
            ]
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材7-5 & 7-6：为什么 T1 作波特率发生器常选方式 2？为什么工程常选 11.0592MHz 晶振？",
        a: "① T1 方式 2 为 <strong>8 位自动重装</strong>，溢出时硬件自动将 <code>TH1</code> 装入 <code>TL1</code>，无需中断和软件重装，既省 CPU 又避免软件重装引入的波特率定时误差。<br>② <code>11.0592MHz / (12 × 32) = 28800Hz</code>，可整除 1200、2400、4800、9600、19200 等标准波特率，使相对误差严格为 <strong>0%</strong>，避免超过 ±2.5% 引起帧错位。"
      },
      {
        star: true,
        q: "教材7-9 & 7-11：单片机与 PC 串口通信为何需电平转换？简述用 RS-485 构建多机通信的过程。",
        a: "① 单片机 UART 为 TTL 电平（<code>+5V=1, 0V=0</code>），而 PC RS-232C 为负逻辑高幅值电平（<code>-12V=1, +12V=0</code>），直接相连不仅逻辑反相还会烧毁 MCU 引脚，需用 <code>MAX232</code> 转换。<br>② RS-485 多机通信：各机经 <code>MAX485</code> 挂接在 A/B 差分双绞线上（首末端并 120Ω 电阻），利用 8051 方式 2/3 的 <code>SM2</code> 与 <code>TB8/RB8</code>（地址帧=1，数据帧=0）实现主机点名、匹配从机清 <code>SM2=0</code> 接收数据、通信完毕恢复 <code>SM2=1</code>。"
      },
      {
        q: "教材7-12 & 7-13：I²C 如何启动和停止总线？I²C 与 SPI 分别如何寻址器件？",
        a: "• <strong>I²C 起止信号</strong>：在 <code>SCL</code> 为高电平期间，<code>SDA</code> 由高变低（下降沿）为<strong>起始信号</strong>；<code>SDA</code> 由低变高（上升沿）为<strong>停止信号</strong>。<br>• <strong>寻址区别</strong>：I²C 采用<strong>软件地址寻址</strong>（首字节发 7 位器件地址 + 1 位读写位）；SPI 采用<strong>硬件片选线 <code>/CS</code>（<code>/SS</code>）寻址</strong>，选中对应从机芯片。"
      }
    ]
  }
]);
