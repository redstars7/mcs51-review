/* ==========================================================================
   第1章 ~ 第4章 课程精讲数据（严格对齐 CHAP-1~4 PPT 与配套教材）
   ========================================================================== */
window.REVIEW_DATA.registerChapters([
  {
    id: "ch01",
    shortCode: "CH-01",
    shortTitle: "课程介绍与基本概念",
    title: "第1章 课程介绍",
    track: "ppt",
    priority: 1,
    pptRef: "CHAP-1 课程介绍 (30页)",
    bookRef: "教材第0章 课程概述 (P1~9)",
    summary: "厘清微型计算机（裸机）、微型计算机系统、单片微型计算机（SCM/MCU/微控制器）三层核心概念，明确课程三大要素（微机原理、汇编语言、接口技术）与考核/实验结构。",
    tags: ["微型计算机", "微机系统", "SCM/MCU", "存储程序+程序控制", "6大实验"],
    sections: [
      {
        title: "三大核心概念辨析（易考名词解释与概念选择）",
        tables: [
          {
            caption: "微型计算机 vs 微机系统 vs 微控制器（CHAP-1 Slide 3~9）",
            headers: ["概念", "英文简称", "构成要素与本质特征"],
            rows: [
              ["<strong>微型计算机</strong><br>（主机/裸机）", "Microcomputer", "以<strong>微处理器（CPU）</strong>为核心，配以<strong>内存储器（RAM/ROM）</strong>、<strong>I/O 接口电路</strong>及辅助电路，通过<strong>地址/数据/控制三总线</strong>互连构成的<strong>主机硬件裸机</strong>。"],
              ["<strong>微型计算机系统</strong>", "Microcomputer System", "<strong>微型计算机（主机） + 外围设备</strong>（显示器、键盘、硬盘、打印机等）+ 电源机架 + <strong>足够的软件</strong>（系统软件如 Windows + 应用软件如 Keil/Proteus）。"],
              ["<strong>单片微型计算机 / 微控制器</strong>", "SCM / MCU / EMCU", "将 CPU、存储器、I/O 口、时钟、定时器、中断、串口等集成在<strong>一块硅晶片</strong>上，主攻<strong>测控领域</strong>，构成嵌入式计算机系统分支。"]
            ]
          }
        ],
        points: [
          "<strong>课程三大核心要素</strong>：① 微机原理与结构；② 汇编语言指令及程序设计；③ 硬件接口技术（目标：从“使用电脑”走向<strong>微机系统应用与开发</strong>）。",
          "<strong>课程考核结构（Slide 17）</strong>：平时成绩 <strong>40%</strong>（思政5% + 课堂5% + 作业与随堂测验10% + 6次实验20%）+ 期末闭卷考试 <strong>60%</strong>。",
          "<strong>配套 6 个实践实验</strong>：① 开关量输入输出；② LED 轮换点亮；③ LED 数码管显示；④ 脉冲计数；⑤ 波形发生器；⑥ 单温度采集（使用 <strong>Keil uVision</strong> + <strong>Proteus</strong> 仿真）。"
        ]
      }
    ],
    exercises: [
      {
        q: "思考题：简述微型计算机与微型计算机系统的区别，以及为什么本课程保留汇编语言并以 MCS-51 为平台？",
        a: "微型计算机仅指由 CPU、内存储器和 I/O 接口通过三总线构成的主机硬件（裸机）；微型计算机系统则由微型计算机配以外围设备、电源机架以及系统软件和应用软件共同组成。保留汇编是因为汇编语言直接操作寄存器、内存和 I/O 接口，最能透彻理解微机硬件工作原理；MCS-51 架构经典、资源清晰，能完整承载原理、汇编、接口三大核心教学目标。"
      }
    ]
  },

  {
    id: "ch02",
    shortCode: "CH-02",
    shortTitle: "微机概述与体系结构",
    title: "第2章 微机概述",
    track: "ppt",
    priority: 2,
    pptRef: "CHAP-2 微机概述 (101页)",
    bookRef: "教材第1章 微机技术概述 (P10~26)",
    summary: "掌握冯·诺依曼五大部件与三大特点、微机启动过程（BIOS/CMOS）、三类编程语言与汇编链接流程、总线四级分类与三总线概念，重点吃透哈佛结构 vs 冯·诺依曼结构、CISC vs RISC 等高频必考辨析。",
    tags: ["冯·诺依曼", "哈佛结构", "CISC/RISC", "四级总线", "BIOS/CMOS"],
    sections: [
      {
        title: "冯·诺依曼结构、程序执行与微机启动",
        points: [
          "<strong>五大功能部件</strong>：<strong>运算器（ALU）</strong>、<strong>控制器</strong>（合称 CPU）、<strong>存储器</strong>、<strong>输入设备</strong>、<strong>输出设备</strong>。",
          "<strong>三大特点（Slide 3）</strong>：① 数制采用<strong>二进制</strong>（指令与数据均由 0/1 表示）；② <strong>存储程序</strong>（指令和数据存放在同一记忆装置中）；③ <strong>程序控制</strong>（按预先编制的程序顺序执行）。微机系统基本工作原理即为 <strong>存储程序 + 程序控制</strong>。",
          "<strong>常规 PC 启动关键概念（Slide 5）</strong>：<strong>BIOS</strong>（基本输入输出系统，固化在 ROM 中，负责加电自检与自举）；<strong>CMOS</strong>（可读写 RAM 芯片，保存硬件配置与启动盘参数）。",
          "<strong>语言与软件（Slide 6~11）</strong>：<strong>机器语言</strong>是计算机唯一能直接识别执行的语言（目标程序）；汇编流程为 <code>.ASM → 汇编(ASM) → .OBJ → 连接(LINK) → .EXE</code>；<strong>软件 = 程序 + 开发/使用/维护所需全部文档</strong>。"
        ]
      },
      {
        title: "总线四级分类与工控机关键指标",
        tables: [
          {
            caption: "总线四级分类（CHAP-2 Slide 30~36，多选必考！）",
            headers: ["总线层级", "连接对象", "核心组成与代表总线"],
            rows: [
              ["<strong>1. 片内总线</strong>", "芯片内部各功能单元（如 8086 BIU 与 EU）", "芯片内部互连信号线"],
              ["<strong>2. 片间总线</strong><br>（元件级总线）", "印刷板各芯片之间", "传统并行<strong>“三总线”</strong>：<strong>地址总线 AB、数据总线 DB、控制总线 CB</strong>（⚠️<strong>不含电源总线！</strong>）；现代高速串行片间总线：<strong>SPI、I²C</strong>"],
              ["<strong>3. 内部总线</strong><br>（板级总线）", "机箱内各插件板之间", "多为并行，含 <strong>数据(D)、地址(A)、控制(C)、电源(P)</strong> 四组线；标准含机械要素与电气要素"],
              ["<strong>4. 外部总线</strong><br>（通信/接口总线）", "主机箱与外设/其他系统", "多为串行（RS-232/RS-485/USB），标准含机械、电气、功能三要素（含 ASCII/二进制编码规则）"]
            ]
          }
        ],
        points: [
          "<strong>工控机核心指标与分类</strong>：高可靠性指标 <strong>MTBF</strong>（平均无故障工作时间，几万小时）、<strong>MTTR</strong>（平均故障修复时间，几分钟）；分类包括 IPC、嵌入式工控机（早期 PC/104）、<strong>DCS</strong>（分散/集散控制系统）、<strong>PLC</strong>（可编程逻辑控制器）。",
          "<strong>微控制器四级工作温度（Slide 70）</strong>：民用 <code>0~+70℃</code>、工业 <code>-40~+85℃</code>、车用 <code>-40~+125℃</code>、军用 <code>-55~+125℃</code>；常见封装 <code>DIP / PQFP / TCSP / PLCC</code>。"
        ]
      },
      {
        title: "体系结构双核心对比：哈佛 vs 冯·诺依曼 & CISC vs RISC（必考！）",
        tables: [
          {
            caption: "两种存储结构对比（CHAP-2 Slide 77~78 & 教材 1.2.1）",
            headers: ["对比维度", "冯·诺依曼结构（普林斯顿结构）", "哈佛结构（Harvard）"],
            rows: [
              ["存储器组织", "程序存储器与数据存储器<strong>合并</strong>在同一寻址空间", "程序存储器（ROM）与数据存储器（RAM）<strong>物理分开、独立编址</strong>"],
              ["数据/指令宽度", "指令与数据宽度相同（如 8086 均为 16 位）", "指令与数据可有不同宽度（如 PIC16 指令 14 位、数据 8 位）"],
              ["执行效率", "同一总线顺序取指取数，存在总线瓶颈", "支持并行处理，执行当前指令时可预取下条指令，<strong>效率高</strong>"],
              ["典型代表", "通用 PC、Intel 8086", "<strong>MCS-51（8051）</strong>、PIC、AVR、ARM9/11 等绝大多数微控制器"]
            ]
          },
          {
            caption: "两种指令集架构对比（CHAP-2 Slide 79 & 教材 1.2.2）",
            headers: ["对比维度", "CISC（复杂指令集计算机）", "RISC（精简指令集计算机）"],
            rows: [
              ["核心思想", "指令丰富、功能复杂、长度不等、多寻址方式（统计发现 <strong>80% 的执行仅用了 20% 简单指令</strong>）", "只保留高频简单指令、<strong>指令等长</strong>、寻址方式少、以<strong>硬布线控制逻辑</strong>为主（不用或少用微码）"],
              ["代表处理器", "<strong>MCS-51</strong>（111条指令）、x86", "<strong>ARM</strong>（哈佛结构 + RISC，含 Cortex-A 应用/R 实时/M 嵌入式三大系列）"]
            ]
          }
        ],
        traps: [
          "<strong>雨课堂经典陷阱题（Slide 80 & 思考题 2）</strong>：判断“绝大部分微控制器包括 MCS-51 都属于冯·诺依曼结构” → <strong>×（错误！）</strong>。虽然按广义工作原理 MCS-51 遵循“存储程序+程序控制”，但按<strong>存储器体系结构分类，MCS-51 属于哈佛结构 + CISC 指令集</strong>！"
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "PPT 思考题 2：MCS-51 微控制器是否属于冯·诺依曼计算机？与 8086 CPU 有何异同？",
        a: "• <strong>归属辨析</strong>：从工作原理看，MCS-51 采用二进制和“存储程序+程序控制”，具备运算器/控制器/存储器/I/O，符合广义冯·诺依曼思想；但从<strong>存储体系结构</strong>严格划分，MCS-51 将程序 ROM 与数据 RAM 分开编址，属于<strong>哈佛结构</strong>而非普林斯顿（冯·诺依曼）结构。<br>• <strong>与 8086 异同</strong>：同为 CISC 架构；不同在于 8086 是 16 位通用微处理器（冯·诺依曼结构，I/O 独立编址 <code>IN/OUT</code>，片内无 ROM/RAM/外设），而 MCS-51 是 8 位微控制器（哈佛结构，片内集成 ROM/RAM/I/O/定时器/串口/中断，I/O 与外 RAM 统一编址 <code>MOVX</code>）。"
      },
      {
        q: "教材1-1 & 1-2：微机技术发展的两大分支是什么？通用微机系统与嵌入式系统有何主要区别？",
        a: "两大分支：① <strong>通用微型计算机系统</strong>（追求高运算速度、海量存储、完善 OS 与人机交互，面向数据/信息处理）；② <strong>嵌入式计算机系统 / 微控制器</strong>（面向特定对象测控，强调体积小、功耗低、成本低、高可靠性、强实时性与丰富 I/O 接口，通常片内 RAM 较小）。"
      }
    ]
  },

  {
    id: "ch03",
    shortCode: "CH-03",
    shortTitle: "MCS-51 硬件结构与原理",
    title: "第3章 MCS-51 微控制器结构与原理",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-3 MCS-51微控制器结构与原理 (100页)",
    bookRef: "教材第2章 8051微控制器硬件结构 (P27~58)",
    summary: "全书硬件基石！彻底吃透 89C51/52 资源配置、PC 不可寻址特性、DIP-40 引脚与 P0~P3 端口准双向结构（先写1再读、P0外接上拉）、P3 第二功能、复位电路与初值表、片内 128B RAM 三大分区、堆栈 SP 先加后存、21 个 SFR 与 PSW 标志位演算、ROM 特殊入口区以及四大时间周期公式。",
    tags: ["片内RAM三分区", "PSW标志演算", "SP堆栈", "P0~P3端口", "复位初值", "机器周期12/fosc"],
    relatedLab: "memory",
    sections: [
      {
        title: "MCS-51 主要品种、7 大模块与 CPU 内部结构",
        tables: [
          {
            caption: "89C51 家族典型芯片资源配置（CHAP-3 Slide 2~5）",
            headers: ["芯片型号", "ROM 类型与容量", "片内用户 RAM", "并行口 / 串口", "定时器 / 中断源", "命名关键提示"],
            rows: [
              ["<code>80C31</code>", "无片内 ROM（<code>/EA</code>必须接地）", "128 B", "4 个 / 1 个", "2 个 / 5 个", "<code>C</code>=CHMOS低功耗工艺"],
              ["<code>80C51 / 87C51</code>", "4KB 掩膜 / 4KB EPROM", "128 B", "4 个 / 1 个", "2 个 / 5 个", "基本型核心规格"],
              ["<strong><code>AT89C51 / S51</code></strong>", "<strong>4KB Flash</strong>（S51 支持 ISP 在线编程）", "<strong>128 B</strong>", "4 个 / 1 个", "2 个 / 5 个", "<code>LV</code>=3.7V 低压，无 LV 为 5V"],
              ["<strong><code>AT89C52 / 80C52</code></strong>", "<strong>8KB Flash / 掩膜</strong>（容量翻倍）", "<strong>256 B</strong>", "4 个 / 1 个", "<strong>3 个 / 6 个</strong>", "高 128B RAM 与 SFR 同址"],
              ["<code>AT89C2051 / 4051</code>", "2KB / 4KB Flash（20脚非总线型）", "128 B", "2 个 / 1 个", "2 个 / 5 个", "无 P0/P2 总线扩展口"]
            ]
          }
        ],
        points: [
          "<strong>CPU 两大部分</strong>：① <strong>控制器</strong> = 指令部件（16位 <code>PC</code> + <code>IR</code> + <code>ID</code>）+ 时序部件 + 操作控制部件；② <strong>运算器</strong> = <code>ALU</code> + <code>ACC</code> + 暂存器（<code>TEMP1/TEMP2</code>，<strong>程序不可访问</strong>）+ <code>PSW</code> + <strong>布尔处理器</strong>（位累加器为 <code>C</code>）+ BCD 调整电路。",
          "<strong>指令执行三阶段</strong>：取指令 → 分析指令（译码）→ 执行指令。",
          "<strong>程序计数器 <code>PC</code> 铁律（Slide 18, 22）</strong>：16 位独立 ROM 指针（寻址 <code>0000H~FFFFH</code> = 64KB），存放<strong>下一条将要执行的指令地址</strong>，取指时自动加 1；<strong>PC 不属于 SFR，不可寻址！</strong>"
        ]
      },
      {
        title: "DIP-40 引脚、4 条控制线与 P0~P3 端口原理（必考简答！）",
        points: [
          "<strong>电源与时钟</strong>：<code>Vcc(40)</code> +5V，<code>GND(20)</code> 地；<code>XTAL1(19)</code> 振荡输入、<code>XTAL2(18)</code> 振荡输出（外接晶振 + 两个约 30pF 电容）。",
          "<strong>4 条控制引脚（高频！）</strong>：<br>• <strong><code>RST(9)</code></strong>：时钟起振后外加 <strong>≥ 2 个机器周期（24 个振荡周期）高电平</strong>复位；<br>• <strong><code>ALE(30)</code></strong>：地址锁存使能，访问外存时<strong>下降沿</strong>锁存 P0 低 8 位地址；非访问外 RAM 时以 <strong><code>f_osc / 6</code></strong> 频率输出正脉冲；<br>• <strong><code>/PSEN(29)</code></strong>：外部程序存储器 ROM 读选通，低电平有效；<br>• <strong><code>/EA(31)</code></strong>：<code>/EA=1</code> 先片内 ROM 超出自动转片外；<code>/EA=0</code> 仅访问片外 ROM（8031 必须接地）。",
          "<strong>P0~P3 准双向口结构要点</strong>：<br>• <strong>P0（Pin39~32）</strong>：内部<strong>无上拉电阻</strong>（推拉双 FET）。作<strong>通用 I/O</strong> 时上拉管截止呈漏极开路，<strong>必须外接上拉电阻</strong>；作<strong>扩展总线（分时复用低 8 位地址 A0~A7 与数据 D0~D7）</strong>时双管推拉输出，<strong>无需外接上拉电阻</strong>！<br>• <strong>P1（Pin1~8）</strong>：带内部上拉电阻的纯通用准双向 I/O（无第二功能）。<br>• <strong>P2（Pin21~28）</strong>：带内部上拉；第二功能输出<strong>高 8 位地址线 A8~A15</strong>。<br>• <strong>P3（Pin10~17）</strong>：带内部上拉；具有 8 项重要第二功能（<code>P3.0 RXD, P3.1 TXD, P3.2 /INT0, P3.3 /INT1, P3.4 T0, P3.5 T1, P3.6 /WR, P3.7 /RD</code>），作第二功能前须先向锁存器写 1。",
          "<strong>准双向口输入铁律（Slide 35, 50, 54）</strong>：P0~P3 作输入读引脚前，<strong>必须先向锁存器写“1”（<code>MOV Pi, #0FFH</code>）</strong>使内部下拉 FET 截止，否则低电平输出锁存会把外部高电平拉死导致误读！每个端口内有两条读通路：<strong>读锁存器（BUF1）</strong>与<strong>读引脚（BUF2）</strong>。"
        ],
        traps: [
          "<strong>PPT Slide 46 表格勘误警示</strong>：第 3 章 Slide 46 右侧文字表将 <code>P3.6</code> 与 <code>P3.7</code> 的符号印反了！务必牢记正确对应：<strong><code>P3.6 = /WR</code>（写选通）</strong>，<strong><code>P3.7 = /RD</code>（读选通）</strong>！",
          "<strong>雨课堂陷阱（Slide 39）</strong>：P0 第二功能是<strong>低 8 位</strong>地址线 + 8 位数据线，高 8 位地址线是 <strong>P2</strong>！"
        ]
      },
      {
        title: "系统复位电路与复位后寄存器初值（必考填空/选择！）",
        points: [
          "<strong>典型复位电路参数（Slide 56~58）</strong>：上电自动复位（<code>VCC → 22μF 电容 → RST → 1kΩ 电阻 → GND</code>）；手动按键复位在电容两端并联 <code>按键 + 200Ω~470Ω 限流电阻</code>。",
          "<strong>复位后 3 组必背非零初值（Slide 59~60）</strong>：<br>• <strong><code>SP = 07H</code></strong>（其余多数 SFR 如 <code>ACC/B/PSW/DPTR/TCON/TMOD/SCON/IE/IP</code> 与 <code>PC</code> 均为 <strong><code>00H / 0000H</code></strong>）；<br>• <strong><code>P0 = P1 = P2 = P3 = FFH</code></strong>（全高电平，方便直接作输入或第二功能）；<br>• <strong><code>SBUF = 不定 (xxxxxxxxB)</code></strong>（⚠️注：Slide 59 原表把 <code>SCON</code> 与 <code>SBUF</code> 复位值印反了，标准硬件为 <code>SCON=00H, SBUF=不定</code>！）。"
        ]
      },
      {
        title: "存储器配置：片内 RAM 三分区、堆栈 SP、SFR 与 PSW 标志演算",
        points: [
          "<strong>程序存储器 ROM（64KB 内外统一编址，<code>MOVC</code> 查表）</strong>：8051（<code>/EA=1</code>）片内 <code>0000H~0FFFH (4KB)</code> + 片外 <code>1000H~FFFFH (60KB)</code>。特别入口区 <code>0000H~002AH</code>：复位 <code>0000H</code>，5 个中断入口依次为 <code>0003H, 000BH, 0013H, 001BH, 0023H</code>。",
          "<strong>片内低 128B RAM（<code>00H~7FH</code>）三大分区（配合「实验室①」互动点击！）</strong>：<br>① <strong>工作寄存器区（<code>00H~1FH</code>, 32B）</strong>：4 组 × 8 个（<code>R0~R7</code>），由 <code>PSW.4(RS1)</code>、<code>PSW.3(RS0)</code> 选择（00→组0 <code>00H~07H</code>，01→组1 <code>08H~0FH</code>，10→组2 <code>10H~17H</code>，11→组3 <code>18H~1FH</code>）；<br>② <strong>位寻址区（<code>20H~2FH</code>, 16B = 128 位）</strong>：位地址 <strong><code>00H~7FH</code></strong>，<strong>既可位寻址又可字节寻址</strong>（如 <code>28H</code> 单元）；<br>③ <strong>通用 RAM 与堆栈区（<code>30H~7FH</code>, 80B）</strong>：只能字节寻址，常用 <code>60H~7FH</code> 作堆栈。",
          "<strong>8052 高 128B（<code>80H~FFH</code>）重叠区分</strong>：<strong>直接寻址</strong>访问 <strong>SFR</strong>（唯一方式）；<strong><code>@R0 / @R1</code> 间址</strong>访问高 128B 用户 RAM。",
          "<strong>堆栈（FILO，向上生长）与 <code>SP</code> 铁律（Slide 73~77）</strong>：<br>• <strong>进栈（PUSH）</strong>：<strong>先 <code>SP + 1</code>，后存数据</strong>（故 <code>MOV SP, #5FH</code> 使栈底从 <code>60H</code> 单元开始！）；<br>• <strong>出栈（POP）</strong>：<strong>先读数据，后 <code>SP - 1</code></strong>（复制操作，原单元数据仍保留不被擦除！）；<br>• <strong>为什么重设 SP？</strong> 因复位 <code>SP=07H</code>，首次入栈在 <code>08H</code>，会覆盖第 1~3 组工作寄存器与位寻址区！",
          "<strong>SFR 位寻址规律</strong>：8051 共 21 个 SFR，凡<strong>字节地址能被 8 整除（末位 <code>0H</code> 或 <code>8H</code>）</strong>的 11 个 SFR 可位寻址（共 83 位），加片内 RAM 位寻址区 128 位，全片共 <strong>211 位</strong>可位寻址！（⚠️Slide 79 原表误把 <code>PCON</code> 地址印为 <code>97H</code>，正确为 <strong><code>87H</code></strong>）"
        ],
        registers: [
          {
            name: "PSW",
            title: "程序状态字寄存器（高频标志位演算必考！）",
            meta: "地址 D0H · 可位寻址 (D7H~D0H) · 复位 00H",
            bits: [
              { sym: "Cy(C)", desc: "进借位/位累加器" },
              { sym: "AC", desc: "半字节进借位(D3→D4)" },
              { sym: "F0", desc: "用户标志0" },
              { sym: "RS1", desc: "工作组高位" },
              { sym: "RS0", desc: "工作组低位" },
              { sym: "OV", desc: "带符号溢出(C6⊕C7)" },
              { sym: "F1/—", desc: "保留/用户位" },
              { sym: "P", desc: "奇偶位(A中奇数个1置1)" }
            ]
          }
        ],
        traps: [
          "<strong>PSW 标志位随堂经典题（Slide 86 必会手算！）</strong>：<code>A = 98H (1001 1000B)</code> 加 <code>0FAH (1111 1010B)</code> → 和为 <code>(1) 1001 0010B (92H)</code>：<br>• 低 4 位 <code>1000 + 1010 = (1)0010</code> 有进位 → <strong><code>AC = 1</code></strong>；<br>• D6 进位 <code>C6 = 1</code>，D7 进位 <code>C7 = 1</code> → <strong><code>Cy = 1</code></strong>；<br>• <strong><code>OV = C6 ⊕ C7 = 1 ⊕ 1 = 0</code></strong>（两负数相加得负数 <code>92H</code>，未溢出！）；<br>• <code>A = 92H = 1001 0010B</code> 含 <strong>3 个 1（奇数）</strong> → <strong><code>P = 1</code></strong>。最终 <code>Cy,AC,OV,P = 1, 1, 0, 1</code>！"
        ]
      },
      {
        title: "指令时序与四大工作周期公式（必考计算！）",
        formulas: [
          {
            title: "四大周期精确换算关系（CHAP-3 Slide 94 & 98）",
            expr: "时钟周期 T_osc = 1/f_osc  |  状态周期 S = 2·T_osc  |  机器周期 T_M = 6·S = 12·T_osc = 12/f_osc  |  指令周期 = 1 / 2 / 4 个 T_M",
            note: "• <strong>12 MHz 晶振</strong>：<code>T_osc = 1/12 μs</code>，<code>S = 1/6 μs</code>，<strong><code>T_M = 1 μs</code></strong>；<br>• <strong>6 MHz 晶振</strong>：<strong><code>T_M = 2 μs</code></strong>（雨课堂 Slide 98 原题）；<br>• 每机器周期 <code>ALE</code> 有效 <strong>2 次</strong>（<code>S1P2</code> 与 <code>S4P2</code>）；访问外 RAM 指令 <code>MOVX</code> 占 <strong>2 个机器周期</strong>，期间 <code>/PSEN</code> 保持高电平无效。"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材2-4 & 2-5 ★（作业 P60）：8051 存储器结构有何特点？片内低 128B RAM 划分为哪 3 个主要部分？",
        a: "• <strong>结构特点</strong>：哈佛结构，程序存储器 ROM（64KB，内外统一编址，<code>MOVC</code>）与数据存储器 RAM（片内 128B/256B 用 <code>MOV</code>，片外 64KB 用 <code>MOVX</code>）物理分离、独立编址。<br>• <strong>片内低 128B 三分区</strong>：① <code>00H~1FH</code>（32B）4 组工作寄存器区；② <code>20H~2FH</code>（16B=128位）可位寻址区（位址 <code>00H~7FH</code>，兼可字节寻址）；③ <code>30H~7FH</code>（80B）一般用户数据区与堆栈区。"
      },
      {
        star: true,
        q: "教材2-8 & 2-9 ★：程序存储器、堆栈和外部数据存储器各使用什么指针？为什么编程时要对 SP 重新赋值？",
        a: "• <strong>三大指针</strong>：程序存储器 ROM → <strong><code>PC</code></strong>（16位，查表时可配 <code>DPTR</code>）；堆栈 → <strong><code>SP</code></strong>（8位，仅指片内 RAM）；外部数据存储器 → <strong><code>DPTR</code></strong>（16位，64KB）或 <strong><code>R0/R1</code></strong>（8位，低 256B）。<br>• <strong>重设 SP 原因</strong>：复位后 <code>SP = 07H</code>，入栈先加 1 从 <code>08H</code> 开始，若不重设，压栈数据极易覆盖工作寄存器第 1~3 组（<code>08H~1FH</code>）和位寻址区（<code>20H~2FH</code>），故常重设为 <code>#5FH</code> 或 <code>#60H</code>。"
      },
      {
        star: true,
        q: "教材2-11 & 2-12 & 2-13 ★：4 个 I/O 口作通用口使用须注意什么？12MHz 下各周期多少？复位后状态如何？",
        a: "• <strong>I/O 口注意点</strong>：① <strong>P0</strong> 无内部上拉电阻，作通用 I/O 输出高电平时必须外接上拉电阻；② <strong>P0~P3</strong> 作输入读引脚前，必须先向其锁存器写 <code>1</code>（<code>FFH</code>）使下拉 FET 截止。<br>• <strong>12MHz 周期</strong>：振荡周期 <code>1/12 μs (83.3ns)</code>、状态周期 <code>1/6 μs (166.7ns)</code>、机器周期 <code>1 μs</code>、指令周期 <code>1 / 2 / 4 μs</code>。<br>• <strong>复位状态</strong>：<code>PC=0000H</code>、<code>SP=07H</code>、<code>P0~P3=FFH</code>、<code>SBUF=不定</code>，其余常用 SFR（<code>ACC/B/PSW/DPTR/TCON/TMOD/SCON/IE/IP</code>）均为 <code>00H</code>。"
      }
    ]
  },

  {
    id: "ch04",
    shortCode: "CH-04",
    shortTitle: "MCS-51 指令系统",
    title: "第4章 MCS-51 指令系统",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-4 MCS-51指令系统 (144页)",
    bookRef: "教材第3章(上) 3.1~3.3节 (P59~86)",
    summary: "攻克 8051 CISC 111 条指令：熟记 7 种寻址方式及寻址空间、5 大类指令格式与标志位影响、非法指令避坑、查表指令（远程/近程 REL）、堆栈篡改陷阱、DA A 十进制调整三类常见错误、字节逻辑操作、相对偏移量 rel 计算与键盘 16 分支散转！",
    tags: ["111条指令", "7种寻址", "标志位影响", "DA A修正", "rel计算", "JMP散转"],
    sections: [
      {
        title: "指令分类、符号约定与 7 种寻址方式（必考全表！）",
        points: [
          "<strong>111 条 CISC 指令分类</strong>：① <strong>按长度</strong>：单字节 <strong>49</strong>、双字节 <strong>46</strong>、三字节 <strong>16</strong>；② <strong>按时间</strong>：单周期 <strong>64</strong>、双周期 <strong>45</strong>、四周期 <strong>2</strong>（<code>MUL AB</code>、<code>DIV AB</code>）；③ <strong>按功能</strong>：数据传送 <strong>29</strong>、算术运算 <strong>24</strong>、逻辑运算 <strong>24</strong>、控制转移 <strong>17</strong>、位操作 <strong>17</strong>。",
          "<strong>关键结论</strong>：<strong>指令字节数与执行机器周期数没有必然对应关系！</strong>（如 <code>DIV AB</code> 1字节4周期，<code>MOV A,#40H</code> 2字节1周期，<code>RET</code> 1字节2周期）。"
        ],
        tables: [
          {
            caption: "8051 七种寻址方式与寻址空间精准对照（CHAP-4 Slide 13~28）",
            headers: ["寻址方式", "符号/特征", "寻址空间", "典型指令与易错考点"],
            rows: [
              ["<strong>1. 立即寻址</strong>", "<code>#data, #data16</code>", "<strong>程序存储器 ROM</strong>", "<code>MOV A, #30H</code>、<code>MOV DPTR, #8000H</code>"],
              ["<strong>2. 直接寻址</strong>", "<code>direct</code>", "内 RAM 低 128B、<strong>SFR (80H~FFH)</strong>", "<strong>访问 SFR 的唯一方式！</strong><code>MOV A, P0</code> 与 <code>MOV A, 80H</code> 机器码完全相同 (<code>E5 80</code>)"],
              ["<strong>3. 寄存器寻址</strong>", "<code>R0~R7, A, AB, DPTR</code>", "工作寄存器、A、B、DPTR", "多为单字节指令，如 <code>MOV A, R1</code>"],
              ["<strong>4. 寄存器间接寻址</strong>", "<code>@R0, @R1, @DPTR, SP</code>", "内 RAM 全 256B（<code>@Ri</code>）；外 RAM（<code>@Ri / @DPTR</code>）", "<strong>访问外 RAM 与 8052 高 128B RAM 只能用间址！</strong>"],
              ["<strong>5. 变址寻址</strong>", "<code>@A+DPTR, @A+PC</code>", "<strong>程序存储器 ROM</strong>", "全指令集仅 3 条单字节指令：<code>MOVC A,@A+DPTR</code>、<code>MOVC A,@A+PC</code>、<code>JMP @A+DPTR</code>"],
              ["<strong>6. 相对寻址</strong>", "<code>rel</code> (8位补码)", "<strong>程序存储器 ROM</strong>", "<code>目的地址 = 转移指令首址 + 字节数 + rel</code>（范围 <code>-128 ~ +127</code>）"],
              ["<strong>7. 位寻址</strong>", "<code>bit, C</code>", "位寻址空间 <strong>211 位</strong>（内RAM <code>20H~2FH</code> 128位 + SFR 83位）", "靠操作码与字节直接寻址区分：<code>CLR 30H</code> 清的是 <strong>26H 单元的第 0 位</strong>（<code>30H=48=6×8+0</code>）！"]
            ]
          }
        ]
      },
      {
        title: "五大类指令核心机制与标志位影响汇总",
        tables: [
          {
            caption: "关键算术/逻辑/传送指令对 PSW 标志位的影响（高频必考！）",
            headers: ["指令", "Cy", "AC", "OV", "P", "高频考坑与关键行为"],
            rows: [
              ["<code>MOV / MOVX / MOVC / XCH</code>", "—", "—", "—", "目的为A时影响", "<strong>非法指令</strong>：<code>MOV Rn, Rn</code>、<code>MOV @Ri, @Ri</code>、<code>MOV Rn, @Ri</code>、<code>MOV @Ri, Rn</code>！"],
              ["<code>PUSH / POP direct</code>", "—", "—", "—", "POP ACC影响", "<strong>只能用直接地址</strong>！压 A 须写 <code>PUSH ACC</code>，压 R0 须写 <code>PUSH 00H</code>（不可写 <code>PUSH A / R0</code>）"],
              ["<code>ADD / ADDC / SUBB</code>", "影响", "影响", "影响", "影响", "无符号看 <code>Cy</code>，带符号看 <code>OV</code>；执行 <code>SUBB</code> 前不知 Cy 状态须先 <code>CLR C</code>！"],
              ["<code>INC / DEC</code>", "<strong>不影响</strong>", "<strong>不影响</strong>", "<strong>不影响</strong>", "仅A影响", "<strong>没有 <code>DEC DPTR</code> 指令！</strong> DPTR 减 1 须拆 DPL/DPH 用 <code>SUBB</code> 编程实现"],
              ["<code>MUL AB</code>", "<strong>清 0</strong>", "—", "B≠0 置 1", "影响", "4 周期；乘积高 8 位存 <code>B</code>，低 8 位存 <code>A</code>"],
              ["<code>DIV AB</code>", "<strong>清 0</strong>", "—", "B=0 置 1", "影响", "4 周期；商存 <code>A</code>，余数存 <code>B</code>"],
              ["<code>DA A</code>", "<strong>只置1不清0</strong>", "—", "—", "影响", "<strong>仅可跟在 ADD/ADDC 之后</strong>修正压缩 BCD！低4位&gt;9或AC=1加06H；高4位&gt;9或C=1加60H"],
              ["<code>RLC / RRC A</code>", "影响", "—", "—", "影响", "9 位带 Cy 循环移位（<code>RL/RR</code> 为 8 位不带 Cy，不影响 Cy）"],
              ["<code>CJNE op1, op2, rel</code>", "影响", "—", "—", "—", "3 字节；不改变原操作数！<strong>op1 ≥ op2 则 C=0，op1 &lt; op2 则 C=1</strong>"],
              ["<code>ANL / ORL / XRL</code>", "—", "—", "—", "目的为A影响", "字节位操作三板斧：<strong>ANL清0(屏蔽)、ORL置1、XRL求反</strong>；位指令 <code>/bit</code> 取反运算但不改原位"]
            ]
          }
        ],
        traps: [
          "<strong><code>DA A</code> 三大经典错误（Slide 130）</strong>：① 未紧跟加法（如 <code>MOV A,#0FH; DA A</code>）；② 跟在减法 <code>SUBB</code> 后（8051 的 <code>DA A</code> 对减法无效！）；③ 操作数本身不是合法 BCD 码（如 <code>0EH</code>）。",
          "<strong><code>XCHD A, @Ri</code> vs <code>XCH</code> vs <code>SWAP A</code></strong>：<code>XCHD</code> 仅交换低 4 位（<code>(A)=34H,(20H)=78H → (A)=38H,(20H)=74H</code>）；<code>SWAP A</code> 交换 A 自身高低 4 位。",
          "<strong><code>SUBB</code> 比较大小口诀（Slide 65）</strong>：无符号数看 <code>Cy</code>（<code>Cy=0</code> 被减数大，<code>Cy=1</code> 小）；带符号数看 <code>SF</code> 与 <code>OV</code>（<code>SF = OV</code> 被减数大，<code>SF ≠ OV</code> 小）。",
          "<strong><code>DJNZ R7, rel</code> 当初值 <code>R7 = 00H</code> 时</strong>：先减 1 变成 <code>FFH ≠ 0</code>，共循环 <strong>256 次</strong>！（雨课堂 Slide 104 原题）"
        ]
      },
      {
        title: "五大典型指令应用与计算公式（必考大题！）",
        formulas: [
          {
            title: "近程查表修正值 REL & 相对转移偏移量 rel 公式",
            expr: "近程查表 REL = TABLE首址 - (MOVC指令地址 + 1)  |  相对转移 rel = 目的地址 - (转移指令首址 + 指令字节数)",
            note: "• <strong>雨课堂 Slide 48</strong>：<code>(A)=30H</code>，位于 <code>1000H</code> 的 <code>MOVC A,@A+PC</code> 先 <code>PC+1=1001H</code>，再加 <code>30H</code> 读 <strong><code>1031H</code></strong>！<br>• <strong>例3-20</strong>：<code>2100H: HERE: SJMP HERE</code>（2字节）→ <code>rel = 2100H - 2102H = -2 = FEH</code>。<br>• <strong>例3-21</strong>：<code>2006H: LOOP:...</code> 到 <code>200AH: DJNZ R2, LOOP</code>（2字节）→ <code>rel = 2006H - 200CH = -6 = FAH</code>。"
          }
        ],
        codeExamples: [
          {
            title: "键盘 16 分支散转（Slide 140）& 例 3-11 堆栈篡改返回地址陷阱（Slide 101）",
            code: `; --- 16 分支散转（A 存键值 00H~0FH，每条 LJMP 占 3 字节） ---
KJMP:   MOV   DPTR, #KPRG
        MOV   B, #03H         ; 偏移量乘 3，对齐每条 3 字节 LJMP！
        MUL   AB
        JMP   @A+DPTR         ; 跳至 KPRG + 3*键值
KPRG:   LJMP  KPRG0
        LJMP  KPRG1
        ; ... KPRG2 ~ KPRG15

; --- 例 3-11 堆栈陷阱：执行完后 (SP)=42H, (A)=30H, (B)=30H ---
; 0100H: MOV SP, #40H         ; 3B
; 0103H: MOV A, #30H          ; 2B
; 0105H: LCALL SUBP1          ; 3B → 压断点 0108H: (41H)=08H, (42H)=01H, SP=42H
; 0108H: ADD A, #10H          ; 2B → 被跳过！
; 010AH: MOV B, A             ; 2B → 返回落点
; SUBP1: MOV DPTR, #010AH / PUSH DPL(43H=0AH) / PUSH DPH(44H=01H) / RET
; → RET 弹出 010AH 给 PC，SP 回到 42H，直接跳过 ADD A,#10H！`,
            explain: "务必注意 <code>LCALL</code> 与 <code>RET</code> 的压栈/弹栈字节序：<strong>先压低字节 PCL、后压高字节 PCH；RET 先弹 PCH、后弹 PCL</strong>！"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材3-16：若 (A)=4AH, (R0)=50H, (50H)=A5H, (60H)=6AH, (PSW)=00H，执行 MOV A,@R0 / MOV @R0,60H / MOV 60H,A / MOV R0,#58H 后各值及 R0 物理地址？",
        a: "逐步追踪：① <code>MOV A, @R0</code> → <code>(A)=A5H</code>；② <code>MOV @R0, 60H</code> → <code>(50H)=6AH</code>；③ <code>MOV 60H, A</code> → <code>(60H)=A5H</code>；④ <code>MOV R0, #58H</code> → <code>(R0)=58H</code>。因 <code>PSW=00H</code>（第 0 组工作寄存器），R0 物理地址为 <strong><code>00H</code></strong>。"
      },
      {
        star: true,
        q: "教材3-18 & 3-19：读程分析 POP/PUSH 搬移功能及程序结束后的 SP 值。",
        a: "• <strong>题 3-18</strong>（<code>SP=#5FH, R7=#08H, R0=#3FH, LOOP: POP ACC / MOV @R0,A / DEC R0 / DJNZ R7,LOOP</code>）：将片内 RAM <code>58H~5FH</code> 的 8 字节数据搬移到 <code>38H~3FH</code>；每次 POP 使 SP 减 1，循环 8 次后 <strong><code>SP = 5FH - 08H = 57H</code></strong>。<br>• <strong>题 3-19（即例3-15）</strong>（<code>SP=#2FH, DPTR=#2000H, R7=#50H</code> 循环读外 RAM 压栈）：将外 RAM <code>2000H~204FH</code> 共 <code>50H (80)</code> 字节搬入片内 RAM <code>30H~7FH</code>；结束后 <strong><code>SP = 2FH + 50H = 7FH</code></strong>（注：原书题面 <code>DJNZ R7, NEXT</code> 为 <code>LOOP</code> 印刷笔误）。"
      },
      {
        star: true,
        q: "教材3-20（同例3-10）：已知 (SP)=60H，SUBTRN 首址 0345H，执行位于 0123H 的 3 字节指令 LCALL SUBTRN 后，(PC)、(61H)、(62H) 各为多少？",
        a: "断点地址为 <code>0123H + 3 = 0126H</code>。先压低字节后压高字节：<strong><code>(61H) = 26H</code></strong>、<strong><code>(62H) = 01H</code></strong>，<code>(SP) = 62H</code>，<strong><code>(PC) = 0345H</code></strong>。"
      }
    ]
  }
]);
