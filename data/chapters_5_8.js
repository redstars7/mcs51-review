/* ==========================================================================
   第5章 ~ 第8章 课程精讲数据（严格对齐 CHAP-5~8 PPT 与配套教材）
   ========================================================================== */
window.REVIEW_DATA.registerChapters([
  {
    id: "ch05",
    shortCode: "CH-05",
    shortTitle: "MCS-51 汇编程序设计",
    title: "第5章 MCS-51 汇编程序设计",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-5 MCS-51汇编程序设计 (76页)",
    bookRef: "教材第3章(下) 3.4~3.6节 (P87~109)",
    summary: "掌握汇编伪指令（ORG/EQU/DB/DW/DS/BIT/END）、顺序/分支/循环三大程序结构、子程序编写规范、参数传递与 3 种现场保护法，以及多字节求和、数据统计、查表、十六进制转 ASCII、12MHz 精确软件延时等必考编程题。",
    tags: ["伪指令", "DB/DW/DS", "分支与循环", "现场保护3法", "软件延时计算"],
    sections: [
      {
        title: "编程语言特点与汇编/调试流程",
        points: [
          "<strong>三种编程语言</strong>：机器语言（二进制码，难读难维护）、<strong>汇编语言</strong>（助记符，与机器码一一对应、效率高、占空间小、可直接控制硬件，但移植性差）、高级语言（如 C51，面向过程、开发效率高）。",
          "<strong>汇编与调试流程</strong>：编辑源程序 <code>.ASM</code> → 汇编生成列表文件 <code>.LST</code> 与目标十六进制文件 <code>.HEX</code> → 调试（软件模拟仿真 / 硬件在线仿真 / 烧录脱机运行）。",
          "<strong>编程规范要点</strong>：标号首字符必须为字母且 ≤ 8 字符；养成写清功能、入口/出口参数和资源占用注释的习惯；合理设置堆栈指针 <code>SP</code> 避免覆盖工作寄存器或变量区。"
        ]
      },
      {
        title: "常用汇编伪指令（高频选择/判断/读程题）",
        intro: "<strong>核心概念</strong>：伪指令又称<strong>汇编控制指令</strong>，仅在汇编阶段起指导作用，<strong>不产生机器代码</strong>，也不影响程序运行！",
        tables: [
          {
            caption: "8051 常用 7 条伪指令汇总（CHAP-5 Slide 10~17）",
            headers: ["伪指令", "语法格式", "核心功能与考试细节"],
            rows: [
              ["<code>ORG</code>", "<code>ORG nn</code>", "定义程序或数据块的 16 位起始地址；可多次使用，地址必须<strong>从小到大且互不重叠</strong>。"],
              ["<code>EQU</code>", "<code>字符名 EQU 表达式</code>", "给符号赋值（如 <code>LEN EQU 20H</code>）；<strong>先定义后使用，全程序不可更改</strong>。"],
              ["<code>DB</code>", "<code>标号: DB 字节表/串</code>", "将 8 位字节常数或 ASCII 串依次存入 <strong>ROM</strong>（每次 ≤ 80 个）。如 <code>DB -2, \"ABC\"</code> 存 <code>FEH, 41H, 42H, 43H</code>。"],
              ["<code>DW</code>", "<code>标号: DW 字表</code>", "将 16 位字存入 <strong>ROM</strong>，<strong>高字节存低地址、低字节存高地址（大端序）</strong>。如 <code>DW 100H, 3456H</code> 存 <code>01H, 00H, 34H, 56H</code>。"],
              ["<code>DS</code>", "<code>标号: DS nn</code>", "从标号起在 <strong>ROM</strong> 中预留 <code>nn</code> 个字节存储单元。"],
              ["<code>BIT</code>", "<code>字符名 BIT 位地址</code>", "给符号赋予位地址（如 <code>LED1 BIT P3.1</code>）。"],
              ["<code>END</code>", "<code>END</code>", "标志源程序<strong>汇编结束</strong>，程序末尾必须有且<strong>只能有一条</strong>。"]
            ]
          }
        ],
        traps: [
          "<strong>雨课堂高频坑①</strong>：<code>END</code> 仅表示<strong>汇编结束</strong>，不表示 CPU 执行结束（程序末尾停机应写 <code>SJMP $</code>）。",
          "<strong>雨课堂高频坑②</strong>：<code>NOP</code> 是<strong>可执行指令</strong>（占 1 字节、耗 1 机器周期），<strong>不是伪指令</strong>！",
          "<strong>雨课堂高频坑③</strong>：8051 中 <code>DB</code>、<code>DW</code>、<code>DS</code> 均只能定义 <strong>程序存储器 ROM</strong> 空间，不能用于内部/外部 RAM！"
        ]
      },
      {
        title: "结构化程序设计：分支、循环与子程序现场保护",
        points: [
          "<strong>分支结构</strong>：单分支常用 <code>JC/JNC/JB/JNB/JZ/JNZ</code>；三分支大小比较常用 <code>CJNE</code>（不等时结合 <code>JC/JNC</code>）；多分支（可达 256 路）使用散转指令 <code>JMP @A+DPTR</code>。",
          "<strong>循环结构 4 要素</strong>：初始化 → 循环体 → 循环控制 → 循环结束。<strong>计数循环</strong>（已知次数）用 <code>DJNZ</code>，多先处理后判断；<strong>条件循环</strong>（如遇 <code>'$'=24H</code> 停止）多先判断后处理。",
          "<strong>循环模拟 C 语言 continue / break（Slide 40 原题）</strong>：若循环尾为 <code>LOOP_END: DJNZ R0, LOOP</code>，其后为 <code>LOOP_AFTER:</code>，则 <code>continue</code> 跳向 <code>LOOP_END</code>，<code>break</code> 跳向 <code>LOOP_AFTER</code>。",
          "<strong>子程序参数传递 2 方法</strong>：① <strong>寄存器法</strong>（快、省内存，适合少量参数）；② <strong>约定存储单元法</strong>（适合大量参数、不占寄存器）。",
          "<strong>现场保护与恢复 3 方法（必考！）</strong>：① <strong>堆栈保护</strong>（<code>PUSH direct</code> / 逆序 <code>POP direct</code>，如 <code>PUSH 02H</code> 保护 R2）；② <strong>切换工作寄存器组</strong>（进入时 <code>SETB RS0</code> 切第 1 组，返回前 <code>CLR RS0</code> 恢复第 0 组）；③ <strong>内存单元保护</strong>（<code>MOV 30H, R2</code> / <code>MOV R2, 30H</code>）。"
        ],
        traps: [
          "<strong>主/子程序共用寄存器死循环陷阱（Slide 63）</strong>：若主程序与子程序同时把 <code>R2</code> 当作 <code>DJNZ</code> 循环变量而未保护现场，子程序结束时 <code>R2=0</code>，返回主程序后 <code>DJNZ R2, PRO1</code> 会将 <code>00H</code> 减为 <code>FFH</code>，导致主程序陷入 256 次死循环！",
          "子程序内 <code>PUSH</code> 与 <code>POP</code> 必须成对相等，否则执行 <code>RET</code> 时弹出的不是正确断点地址，程序会跑飞。"
        ]
      },
      {
        title: "PPT 必考经典汇编例题精选",
        codeExamples: [
          {
            title: "例 3-25：内部 RAM 30H~37H 8个无符号数求和（和低→38H，高→39H）",
            code: `START:  MOV   R3, #0          ; 高字节(进位累加)清0
        MOV   R7, #07H        ; 8个数需要做7次加法
        MOV   R0, #31H        ; R0指向第2个数
        MOV   A, 30H          ; A取第1个数
LOOP:   ADD   A, @R0          ; 累加
        JNC   NEXT            ; 无进位则跳过
        INC   R3              ; 有进位则高字节加1
NEXT:   INC   R0
        DJNZ  R7, LOOP
        MOV   39H, R3         ; 存和高字节
        MOV   38H, A          ; 存和低字节
        SJMP  $`,
            explain: "多字节/多数据无符号求和标准模板：用 <code>JNC</code> 判断 <code>Cy</code> 进位并累计到高字节寄存器 <code>R3</code>。"
          },
          {
            title: "例 3-28：统计外 RAM 2000H 起 30H 个带符号数的正/负/零个数",
            code: `        MOV   DPTR, #2000H    ; 源数据首址
        MOV   R7, #30H        ; 长度 30H
        MOV   31H, #0         ; PCOUNT 正数个数
        MOV   32H, #0         ; MCOUNT 负数个数
        MOV   33H, #0         ; ZCOUNT 零个数
LOOP:   MOVX  A, @DPTR
        JB    ACC.7, NEG      ; 最高位 D7=1 → 负数（补码符号位）
        JNZ   POS             ; D7=0 且非0 → 正数
        INC   33H             ; 否则为零
        SJMP  NEXT
POS:    INC   31H
        SJMP  NEXT
NEG:    INC   32H
NEXT:   INC   DPTR
        DJNZ  R7, LOOP
        SJMP  $`,
            explain: "带符号数（补码）判别两法：① 先判符号位 <code>JB ACC.7</code> 再判零 <code>JNZ</code>（最简洁）；② 先判零 <code>JZ</code>，再用 <code>CJNE A, #80H</code> 比较（<code>&lt;80H</code> 正，<code>≥80H</code> 负）。"
          },
          {
            title: "例 3-34 & 例 3-35：近程查表求平方和 & HEX 转 ASCII 子程序",
            code: `; --- 例3-34：近程查表子程序求 A 的平方 (0~9) ---
SQR:    INC   A               ; 修正值 REL = 1（MOVC 与 TAB 之间隔了一条1字节 RET）
        MOVC  A, @A+PC
        RET
TAB:    DB    0, 1, 4, 9, 16, 25, 36, 49, 64, 81

; --- 例3-35：低4位十六进制数转 ASCII 码子程序 ---
ASCII:  ANL   A, #0FH         ; 屏蔽高4位，保留低4位 (0~F)
        MOV   DPTR, #ATAB
        MOVC  A, @A+DPTR      ; 查表得 '0'~'9' (30H~39H) 或 'A'~'F' (41H~46H)
        RET
ATAB:   DB    30H,31H,32H,33H,34H,35H,36H,37H,38H,39H
        DB    41H,42H,43H,44H,45H,46H`,
            explain: "注意 <code>MOVC A, @A+PC</code> 必须加修正偏移量 <code>REL = 表首地址 - (MOVC指令地址 + 1)</code>；HEX 转 ASCII 除查表外，也可用 <code>&lt;10 加 30H，≥10 加 37H</code> 运算实现。"
          },
          {
            title: "例 3-36：12MHz 晶振 1ms 基准延时子程序与时间核算（必考计算！）",
            code: `DL1:    PUSH  30H             ; 2 周期（保护单元30H）
        MOV   30H, #0F8H      ; N = 248 (按PPT讲义计1周期; 实际芯片手册为2周期)
D1:     NOP                   ; 1 周期
        NOP                   ; 1 周期
        DJNZ  30H, D1         ; 2 周期（循环体共 4 周期 × N）
        POP   30H             ; 2 周期
        RET                   ; 2 周期`,
            explain: "12MHz 下 1 机器周期 = 1μs。按 PPT 口径：总耗时 = <code>2 + 1 + 4×N + 2 + 2 = 4N + 7</code>；令 <code>4N + 7 ≈ 1000</code> 得 <code>N = 248 = 0F8H</code>（实际 999μs，补 1 条 <code>NOP</code> 即精确 1ms）。以此为基元可嵌套调用 100 次得 <code>DL100 (0.1s)</code>、再调 10 次得 <code>DL1S (1s)</code>。"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材3-11：8051 MCU 汇编程序中有哪些伪指令？其功能是什么？",
        a: "主要有 <code>ORG</code>（定义程序/数据块起始地址）、<code>EQU</code>（符号赋值，不可重定义）、<code>DB</code>（在ROM定义字节或字符串）、<code>DW</code>（在ROM定义16位字，高字节在前）、<code>DS</code>（在ROM预留字节空间）、<code>BIT</code>（定义位符号地址）、<code>END</code>（汇编结束）。它们均不产生机器码。"
      },
      {
        star: true,
        q: "教材3-15：子程序为什么要进行保护现场和恢复现场？试述三种方法。",
        a: "防止子程序修改主程序正在使用的累加器、PSW 或工作寄存器（如循环计数器 R2）而破坏主程序逻辑。三种方法：① <strong>堆栈法</strong>（<code>PUSH direct</code> / 逆序 <code>POP direct</code>）；② <strong>切换工作寄存器组法</strong>（改变 PSW 中的 RS1/RS0）；③ <strong>约定内存单元暂存法</strong>。"
      },
      {
        q: "教材3-21：试编程将外部数据存储器 2100H 单元中的高 4 位置 1，其余位清 0。",
        a: "题意即令该单元高4位变1、低4位清0（即写入 <code>0F0H</code>；若按逻辑操作分步实现：<code>MOV DPTR, #2100H</code> → <code>MOVX A, @DPTR</code> → <code>ORL A, #0F0H</code> → <code>ANL A, #0F0H</code> → <code>MOVX @DPTR, A</code>）。"
      },
      {
        star: true,
        q: "教材3-22：编写程序，查找内部 RAM 20H~50H 单元中出现 00H 的次数，结果存入 51H。",
        a: "共 <code>50H - 20H + 1 = 31H (49)</code> 个单元：<br><code>MOV R0, #20H</code> / <code>MOV R7, #31H</code> / <code>MOV 51H, #00H</code> / <code>LP: MOV A, @R0</code> / <code>JNZ NEXT</code> / <code>INC 51H</code> / <code>NEXT: INC R0</code> / <code>DJNZ R7, LP</code> / <code>SJMP $</code>。"
      },
      {
        star: true,
        q: "教材3-23：内部 RAM 50H、51H 存两个无符号数 x、y，编程求 x×10 + y，结果存 52H(高)、53H(低)。",
        a: "<code>MOV A, 50H</code> / <code>MOV B, #10</code> / <code>MUL AB</code>（此时 B=高字节，A=低字节）/ <code>ADD A, 51H</code> / <code>MOV 53H, A</code> / <code>MOV A, B</code> / <code>ADDC A, #00H</code> / <code>MOV 52H, A</code> / <code>SJMP $</code>。"
      },
      {
        star: true,
        q: "教材3-24：在外部数据存储器 2000H 开始的 32 个单元中找无符号最大值，存入内部 RAM 68H。",
        a: "<code>MOV DPTR, #2000H</code> / <code>MOV R7, #32</code> / <code>MOV 68H, #00H</code> / <code>LP: MOVX A, @DPTR</code> / <code>CLR C</code> / <code>SUBB A, 68H</code> / <code>JC NEXT</code>（当前数小于68H跳过）/ <code>MOVX A, @DPTR</code> / <code>MOV 68H, A</code> / <code>NEXT: INC DPTR</code> / <code>DJNZ R7, LP</code> / <code>SJMP $</code>。"
      }
    ]
  },

  {
    id: "ch06",
    shortCode: "CH-06",
    shortTitle: "存储器扩展与地址译码",
    title: "第6章 微控制器存储器扩展",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-6 微控制器存储器扩展 (38页)",
    bookRef: "教材系统扩展与硬件设计核心模块",
    summary: "掌握 MCS-51 三总线（AB/DB/CB）扩展结构、74LS373/573 地址锁存、典型 EPROM(2732/2764) 与 SRAM(6116/6264) 接线，吃透线选法与 74LS138 全译码法地址范围计算及本课程独有的未用地址位取值约定！",
    tags: ["三总线", "74LS373", "74LS138译码", "2764/6264", "地址范围计算"],
    relatedLab: "decoder",
    sections: [
      {
        title: "三总线结构与控制信号标准接法",
        points: [
          "<strong>地址总线 AB（16位，寻址 64KB）</strong>：<code>P0</code> 口分时输出低 8 位地址 <code>A0~A7</code>（须经 <strong>74LS373</strong> 或 <strong>74LS573</strong> 地址锁存器，由 <code>ALE</code> 下降沿锁存）；<code>P2</code> 口直接输出高 8 位地址 <code>A8~A15</code>。",
          "<strong>数据总线 DB（8位）</strong>：<code>P0</code> 口提供 <code>D0~D7</code>（作为系统总线使用时内部驱动有效，<strong>无需外接上拉电阻</strong>）。",
          "<strong>控制总线 CB 接线铁律</strong>：",
          "① <strong>外部程序存储器 EPROM</strong>（如 2732/2764）：<code>/OE</code> 接 <strong><code>/PSEN</code></strong>，读指令 <code>MOVC</code>；<code>/EA=1</code> 先片内后片外，<code>/EA=0</code> 全片外。",
          "② <strong>外部数据存储器 SRAM</strong>（如 6116/6264）：<code>/OE</code> 接 <strong><code>/RD</code></strong>，<code>/WE</code> 接 <strong><code>/WR</code></strong>，读写指令 <code>MOVX</code>。",
          "<strong>容量与地址线公式</strong>：地址线 <code>p</code> 根、数据线 <code>q</code> 根 → 单元数 = <code>2^p</code>，总位数 = <code>2^p × q</code>。"
        ],
        tables: [
          {
            caption: "常见 EPROM / SRAM 芯片容量与片内地址线速记",
            headers: ["芯片型号", "类型", "容量规格", "所需片内地址线", "控制线接法"],
            rows: [
              ["<code>2732</code>", "EPROM", "4K × 8", "12 根 (<code>A0~A11</code>)", "<code>/OE ← /PSEN</code>"],
              ["<code>2764</code>", "EPROM", "8K × 8", "13 根 (<code>A0~A12</code>)", "<code>/OE ← /PSEN</code>，只读时 VPP=VCC=+5V"],
              ["<code>27128 / 27256</code>", "EPROM", "16K / 32K × 8", "14 根 / 15 根", "<code>/OE ← /PSEN</code>"],
              ["<code>6116</code>", "SRAM", "2K × 8", "11 根 (<code>A0~A10</code>)", "<code>/OE ← /RD</code>，<code>/WE ← /WR</code>"],
              ["<code>6264</code>", "SRAM", "8K × 8", "13 根 (<code>A0~A12</code>)", "<code>/OE ← /RD</code>，<code>/WE ← /WR</code>"],
              ["<code>62256</code>", "SRAM", "32K × 8", "15 根 (<code>A0~A14</code>)", "<code>/OE ← /RD</code>，<code>/WE ← /WR</code>"]
            ]
          }
        ]
      },
      {
        title: "地址译码两大方法与课程“未用地址位”约定（必考！）",
        points: [
          "<strong>线选法</strong>：用高位地址线直接连芯片片选 <code>/CE</code>。优点电路极简；缺点是存在<strong>地址重叠（映像区）</strong>，且可接芯片数量受高位地址线限制。",
          "<strong>全译码法（74LS138 3-8 译码器）</strong>：使能条件为 <strong><code>G1=1</code>、<code>/G2A=0</code>、<code>/G2B=0</code></strong>；输入 <code>C(高) B A(低)</code> 选中唯一一路 <code>/Y0~/Y7</code> 输出低电平。优点地址连续、<strong>无重叠</strong>；但外设口仅用几个字节却可能占据一整段 8KB 译码区间（不能保证空间高效利用）。"
        ],
        traps: [
          "<strong>本课程未用地址位取值约定（CHAP-6 Slide 21/34，答题必用！）</strong>：<br>① <strong>存储器芯片（ROM/RAM）</strong>：不用的<strong>高 8 位</strong>填 <code>0</code>；<br>② <strong>外部 I/O 芯片（8255/DAC/ADC/74LS373）</strong>：不用的<strong>高 8 位</strong>填 <code>1</code>；<br>③ 不用的<strong>低 8 位</strong>统一填 <code>0</code>！",
          "<strong>ROM 与 RAM 共用同一地址区间不冲突！</strong> 如 2764(ROM) 与 6264(RAM) 同时接 <code>/Y0</code>，地址均为 <code>0000H~1FFFH</code>，因分别由 <code>/PSEN</code>（<code>MOVC</code>）和 <code>/RD,/WR</code>（<code>MOVX</code>）控制，物理空间完全独立。",
          "<strong>雨课堂经典题（Slide 37）</strong>：扩展 2 片 <code>2732 (4K×8)</code>，除 P0 口 8 条线外，<strong>至少</strong>还需使用 P2 口 <strong>5 条线</strong>（<code>A8~A11</code> 占 4 条，再用 1 条高位线配反相器区分两片片选；若不加任何逻辑门纯线选才需 6 条）。"
        ]
      },
      {
        title: "PPT 5 大经典地址计算例题对照表（建议配合「译码实验室」验证）",
        tables: [
          {
            caption: "CHAP-6 例 1 ~ 例 5 地址范围精解",
            headers: ["例题", "电路接法要点", "片内线", "分配地址 / 地址范围", "要点与重叠区"],
            rows: [
              ["<strong>例1</strong><br>单片2764", "线选法：<code>A13(P2.5)→/CE</code>，<code>A15,A14</code> 悬空", "<code>A0~A12</code>", "<code>0000H ~ 1FFFH</code>", "<code>A15A14=XX</code> 共 4 组重叠：<code>0000~1FFF</code>, <code>4000~5FFF</code>, <code>8000~9FFF</code>, <code>C000~DFFF</code>"],
              ["<strong>例2</strong><br>2片2732", "线选法：<code>A12→1# /CE</code>，<code>A13→2# /CE</code>，<code>A15A14=00</code>", "<code>A0~A11</code>", "1#：<code>2000H~2FFFH</code><br>2#：<code>1000H~1FFFH</code>", "不能同时选中，故 <code>A13A12</code> 分别为 <code>10</code> 与 <code>01</code>"],
              ["<strong>例3</strong><br>4片6116", "<code>A11~A14</code> 控 4 片片选，<code>A15=0</code>", "<code>A0~A10</code>", "Ⅰ: <code>0800~0FFFH</code><br>Ⅱ: <code>1000~17FFH</code><br>Ⅲ: <code>2000~27FFH</code><br>Ⅳ: <code>4000~47FFH</code>", "注意 PPT 按选中位=1 计（相当于带反相器）；考试务必看清电路有无反相小圆圈！"],
              ["<strong>例4</strong><br>4片1K RAM", "74LS138：<code>A10~A12→A~C</code>，<code>A13→G1(1)</code>，<code>A14+A15→/G2(00)</code>，用 <code>/Y4~/Y7</code>", "<code>A0~A9</code>", "<code>/Y4</code>: <code>3000~33FFH</code><br><code>/Y5</code>: <code>3400~37FFH</code><br><code>/Y6</code>: <code>3800~3BFFH</code><br><code>/Y7</code>: <code>3C00~3FFFH</code>", "高 4 位固定 <code>A15~A12=0011=3H</code>，连续无重叠共 4KB"],
              ["<strong>例5</strong><br>综合扩展", "74LS138 常使能：<code>A13~A15→A~C</code>（每路 8KB）<br><code>/Y0</code>→2764 & 6264；<code>/Y1</code>→8255；<code>/Y2</code>→DAC0832；<code>/Y3</code>→ADC0809", "各异", "2764/6264: <code>0000~1FFFH</code><br>8255: <code>3F00H~3F03H</code><br>DAC0832: <code>5F00H</code><br>ADC0809: <code>7F00H~7F07H</code>", "<strong>神级模板题！</strong> 遵循 I/O 未用高位填 1、低位填 0，ROM 与 RAM 共用 <code>/Y0</code> 不冲突"]
            ]
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "综合例5追问：为什么 2764 (ROM) 和 6264 (RAM) 共用 74LS138 的 /Y0 输出且地址范围同为 0000H~1FFFH，却不会发生总线冲突？",
        a: "因为 8051 采用哈佛结构，程序存储器与外部数据存储器地址空间物理独立：读 2764 时 CPU 仅发出 <code>/PSEN</code> 有效（执行 <code>MOVC</code> 或取指），6264 的 <code>/RD,/WR</code> 均为高电平呈高阻态；读写 6264 时仅 <code>/RD</code> 或 <code>/WR</code> 有效（执行 <code>MOVX</code>），<code>/PSEN</code> 为高电平，2764 呈高阻态。二者绝不会同时导通。"
      },
      {
        star: true,
        q: "思考题：若将例2（2片 2732，A12 选 1#，A13 选 2#）的 A15、A14 视为无关位 XX，请写出 1# 芯片的全部 4 组重叠地址范围。",
        a: "1# 芯片需满足 <code>A13=1, A12=0</code>，当 <code>A15A14</code> 取 <code>00/01/10/11</code> 时，高 4 位依次为 <code>0010(2H), 0110(6H), 1010(AH), 1110(EH)</code>，故 4 组地址为：<code>2000H~2FFFH</code>、<code>6000H~6FFFH</code>、<code>A000H~AFFFH</code>、<code>E000H~EFFFH</code>。"
      }
    ]
  },

  {
    id: "ch07",
    shortCode: "CH-07",
    shortTitle: "微控制器 I/O 扩展",
    title: "第7章 微控制器 I/O 扩展",
    track: "ppt",
    priority: 2,
    pptRef: "CHAP-7 微控制器IO扩展 (45页)",
    bookRef: "I/O接口基础与简单并行I/O扩展",
    summary: "理解 I/O 接口的三大不匹配、3 类内部寄存器、输出锁存/输入三态缓冲隔离原理，掌握统一编址 vs 独立编址、4 种数据传送方式，以及利用 74LS573/74LS244/74LS373 + 74LS138 实现简单 I/O 口扩展（含实例 8 完整汇编）。",
    tags: ["统一编址", "三态缓冲", "74LS573/244/373", "无条件/查询/中断", "实例8"],
    relatedLab: "decoder",
    sections: [
      {
        title: "I/O 接口必要性、内部端口与总线隔离原则",
        points: [
          "<strong>三大不匹配</strong>：CPU 与外设之间存在 <strong>信号电平不匹配</strong>、<strong>信号格式不匹配</strong>（模拟/数字）、<strong>时序/速度不匹配</strong>。",
          "<strong>I/O 接口 5 大功能</strong>：速度协调与数据锁存、引脚扩展、<strong>总线隔离</strong>、信号/数据转换（A/D、D/A）、增强驱动能力。（雨课堂 Slide 12 辨析：不包括“数据暂存”之外的无关功能，需注意选项对比）",
          "<strong>接口内部 3 类可编址端口（Slide 13 多选必考）</strong>：<strong>数据端口</strong>（数据寄存器）、<strong>状态端口</strong>（状态寄存器）、<strong>控制/命令端口</strong>（命令寄存器）——注意<strong>没有“地址端口”</strong>！",
          "<strong>总线隔离铁律（Slide 10）</strong>：同一时刻数据总线只能与一个外设通信。<strong>输出接口用锁存器</strong>（允许接收时打开，平时关闭锁存数据）；<strong>输入接口用三态缓冲器</strong>（读入时使能导通，平时呈高阻态隔离）。"
        ]
      },
      {
        title: "I/O 编址方式 & 四种数据传送方式对比",
        tables: [
          {
            caption: "独立编址 vs 统一编址（CHAP-7 Slide 14~18）",
            headers: ["对比项", "独立编址（如 8086）", "统一编址 / 存储器映像编址（MCS-51）"],
            rows: [
              ["地址空间", "存储器空间与 I/O 空间相互独立", "I/O 口与外部 RAM 共用 <code>0000H~FFFFH</code> 空间"],
              ["访问指令", "专用 I/O 指令（<code>IN / OUT</code>）", "无专用指令，直接用外部 RAM 读写指令 <strong><code>MOVX</code></strong>"],
              ["优点", "界限分明，I/O 指令短、执行快", "指令丰富、无需额外控制线、可编址 I/O 范围大"],
              ["缺点", "需专门设计 I/O 指令和控制引脚", "占用部分内存地址；16 位口地址译码较复杂、指令较长"]
            ]
          },
          {
            caption: "I/O 数据传送控制方式对比（CHAP-7 Slide 20~29）",
            headers: ["传送方式", "实现主体", "核心特点与适用外设"],
            rows: [
              ["<strong>无条件传送</strong><br>(同步程序传送)", "软件+简单门", "不测状态直接读写。适用于①常驻/慢变设备（开关、LED、数码管）；②极快可与 CPU 同步设备（如并行 DAC）。"],
              ["<strong>查询式传送</strong><br>(条件传送)", "软件循环查询", "先读状态口判“就绪/忙否”，就绪再传送。电路简单，但 CPU 死等效率低。"],
              ["<strong>中断方式</strong>", "硬件请求+软件ISR", "外设准备好主动发中断请求，CPU 并行效率高（雨课堂 Slide 29 效率最高选项）。"],
              ["<strong>DMA 方式</strong>", "专用硬件控制器", "外设与内存直接高速成块交换，不经 CPU 干预（高速大批量数据）。"]
            ]
          }
        ]
      },
      {
        title: "简单 I/O 扩展（74LS573 / 74LS244 / 74LS373）与实例 8",
        intro: "提示：本章 PPT 明确聚焦于利用 TTL/CMOS 锁存器与三态缓冲器的<strong>简单 I/O 扩展</strong>（未展开 8255A 细节，8255A 在第6章例5出现，其控制字工具见交互实验室⑥）。",
        points: [
          "<strong>74LS244</strong>（双 4 位三态缓冲器，20脚）：<code>1G(1脚)</code> 和 <code>2G(19脚)</code> 低电平有效使能，专作<strong>输入缓冲</strong>。",
          "<strong>74LS573 / 74LS373</strong>（8 位带三态透明 D 锁存器，引脚 <code>D0~D7, Q0~Q7, /OE, LE</code>）：既可作输入缓冲，也可作输出锁存：",
          "① <strong>作输入缓冲</strong>：<code>LE</code> 接 <code>+5V</code>（透明直通），<code>/OE</code> 接 I/O 控线（直接法 <code>CLR P2.7</code>）或由高位地址与 <code>/RD</code> 组合（总线法 <code>MOVX A, @DPTR</code>）。",
          "② <strong>作输出锁存</strong>：<code>/OE</code> 接地（常输出），<code>LE</code> 接 I/O 控线给高脉冲锁存（直接法 <code>SETB P2.7</code> 后清零）或由高位地址与 <code>/WR</code> 组合（总线法 <code>MOVX @DPTR, A</code>）。"
        ],
        codeExamples: [
          {
            title: "实例 8：AT89C51 + 74LS138 + 2片74LS373 扩展开关输入与 LED 输出（Slide 41~44）",
            code: `; 硬件：P2.4~P2.6 → 74LS138 A~C，P2.7 → G1 (G2A=G2B=0)
; Y0 配 /RD 控输入 74LS373 → P2.7=1, P2.6~P2.4=000 → 未用高4位填1低8位填0 → 8F00H (范围8000H~8FFFH)
; Y1 配 /WR 控输出 74LS373 → P2.7=1, P2.6~P2.4=001 → 9F00H (范围9000H~9FFFH)

        ORG   0000H
        SJMP  MAIN
        ORG   0030H
MAIN:   MOV   SP, #5FH
LOOP:   MOV   DPTR, #8F00H    ; 从扩展输入口读入 8 路开关状态
        MOVX  A, @DPTR
        NOP
        NOP
        MOV   DPTR, #9F00H    ; 将开关状态送扩展输出口控制 8 只 LED
        MOVX  @DPTR, A
        SJMP  LOOP
        SJMP  $
        END`,
            explain: "标准 I/O 总线扩展范例：记住 74LS138 的 <code>G1=P2.7</code> 必须为 1，故 <code>Y0</code> 对应高 4 位 <code>1000B=8H</code>、<code>Y1</code> 对应 <code>1001B=9H</code>；未用高 4 位 <code>P2.3~P2.0</code> 按 I/O 约定填 <code>1111B=FH</code>，低 8 位填 <code>00H</code>，即得 <code>8F00H</code> 与 <code>9F00H</code>。"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "雨课堂测验汇总：判断“MCS-51 采用统一编址方式”正误，并说明 74LS573 分别作输入口和输出口时 LE 与 /OE 的接法区别。",
        a: "<strong>判断：正确（√）</strong>，MCS-51 的扩展 I/O 与外部 RAM 统一编址，均使用 <code>MOVX</code> 指令访问。<br><strong>74LS573 接法区别</strong>：作<strong>输入缓冲</strong>时，<code>LE</code> 接高电平 <code>+5V</code>（透明跟随），<code>/OE</code> 由片选与 <code>/RD</code> 联合控制（低有效读入）；作<strong>输出锁存</strong>时，<code>/OE</code> 直接接地（常允许输出），<code>LE</code> 由片选与 <code>/WR</code> 联合控制，写入脉冲锁存数据。"
      }
    ]
  },

  {
    id: "ch08",
    shortCode: "CH-08",
    shortTitle: "人机接口与综合实例",
    title: "第8章 人机接口技术与综合实例设计",
    track: "ppt",
    priority: 3,
    pptRef: "CHAP-8 人机接口技术与综合实例设计 (50页)",
    bookRef: "教材第8章 人机接口技术 (P223~284)",
    summary: "掌握按键抖动（5~10ms）与消抖、键盘3种工作方式、独立/矩阵键盘（行扫描法 & 线路反转法）、共阴/共阳 LED 段码、静态（并行/串口74HC164）与动态扫描显示（周期≤20ms、消鬼影）及实例1/2（ULN2803、双74HC573、HELLO-51）综合编程。",
    tags: ["按键消抖", "线路反转法", "共阴/共阳段码", "动态扫描消鬼影", "HELLO-51实例"],
    relatedLab: "led",
    sections: [
      {
        title: "键盘基础知识与独立/矩阵键盘识别",
        points: [
          "<strong>编码式 vs 非编码式键盘</strong>：编码式自带专用键盘管理芯片（如教材介绍的 <code>HD7279</code>），成本高但省 CPU；非编码式仅提供闭合低电平，靠软件识别，分<strong>独立式</strong>（1键1线）和<strong>矩阵式</strong>（<code>m×n</code> 仅需 <code>m+n</code> 条口线）。",
          "<strong>按键抖动与消抖（必考数值！）</strong>：机械触点闭合/断开瞬间存在 <strong>5ms ~ 10ms</strong> 抖动，稳定闭合时间通常 <strong>&gt; 50ms</strong>。软件消抖：检测到按下后延时 <strong>10ms ~ 20ms</strong> 重判；释放后同样延时去后沿抖动。",
          "<strong>键盘 3 种工作方式</strong>：① <strong>编程扫描（查询）</strong>：CPU 空闲时扫描；② <strong>定时扫描</strong>：定时中断（周期 ≤ 50ms）扫描，易空扫；③ <strong>中断方式</strong>：所有按键经与门接 <code>/INT0</code>，有键按下才触发中断，最实时高效。",
          "<strong>连击与重键保护</strong>：消除连击靠<strong>等待按键释放</strong>；重键保护常用<strong>N 键锁定</strong>（仅最后释放键有效，或单键有效多键无效）与<strong>N 键轮回</strong>。",
          "<strong>矩阵键盘识别两法</strong>：① <strong>行扫描法</strong>（逐行输出 0，读列线找 0，结合行列号定键值）；② <strong>线路反转法</strong>（先令行全 0 读列值，再反转令列全 0 读行值，拼成 8 位<strong>特征码</strong>，如无键为 <code>FFH</code>，某键按 PPT 例得 <code>DBH</code>，只需两步速度极快）。"
        ]
      },
      {
        title: "LED 数码管原理、段码表与静态/动态显示技术",
        points: [
          "<strong>共阴极 vs 共阳极</strong>：共阴极 COM 接地/灌电流口，段码<strong>高电平点亮</strong>（<code>0</code>=<code>3FH</code>，灭=<code>00H</code>）；共阳极 COM 接电源，段码<strong>低电平点亮</strong>（<code>0</code>=<code>C0H</code>，灭=<code>FFH</code>），二者严格<strong>按位取反（相加=FFH）</strong>。",
          "<strong>静态显示</strong>：每位独立占 1 个 8 位锁存口，无闪烁但占口多；可用串口<strong>方式 0</strong> 配移位寄存器 <code>74HC164</code> / <code>74HC595</code> 串行扩展静态显示。",
          "<strong>动态扫描显示（核心考点！）</strong>：所有数码管同名段并联接<strong>段码口</strong>，各公共端接<strong>位码口</strong>（8 位仅需 2 个 8 位口）。分时轮流点亮，利用人眼视觉暂留，<strong>总扫描周期应 ≤ 20ms</strong>（刷新率 ≥ 50Hz，8 位时每位约点亮 1~2ms）。",
          "<strong>硬件驱动与防鬼影技巧</strong>：共阴极位码口汇集所有段电流，需加反相灌电流驱动器如 <strong>ULN2803</strong>（注意反相后 MCU 输出<strong>高电平</strong>选中该位！）。软件切换位控前必须<strong>先关位控（消隐）→ 送新段码 → 开新位控</strong>，彻底消除重影/鬼影！"
        ],
        tables: [
          {
            caption: "常用字符 LED 段码速查（顺序 dp g f e d c b a，可去「实验室⑤」实时点亮验证）",
            headers: ["字符", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "E", "H", "L", "-", "灭"],
            rows: [
              ["<strong>共阴极</strong>", "<code>3FH</code>", "<code>06H</code>", "<code>5BH</code>", "<code>4FH</code>", "<code>66H</code>", "<code>6DH</code>", "<code>7DH</code>", "<code>07H</code>", "<code>7FH</code>", "<code>6FH</code>", "<code>77H</code>", "<code>79H</code>", "<code>76H</code>", "<code>38H</code>", "<code>40H</code>", "<code>00H</code>"],
              ["<strong>共阳极</strong>", "<code>C0H</code>", "<code>F9H</code>", "<code>A4H</code>", "<code>B0H</code>", "<code>99H</code>", "<code>92H</code>", "<code>82H</code>", "<code>F8H</code>", "<code>80H</code>", "<code>90H</code>", "<code>88H</code>", "<code>86H</code>", "<code>89H*</code>", "<code>C7H</code>", "<code>BFH</code>", "<code>FFH</code>"]
            ]
          }
        ],
        traps: [
          "<strong>PPT 原表勘误</strong>：第 8 章 Slide 18 共阳极 <code>H</code> 印作 <code>09H</code>（按 <code>~76H</code> 正确应为 <code>89H</code>）；Slide 21 串口例程表中 <code>1</code> 共阳印作 <code>0F0H</code>（正确为 <code>0F9H</code>）、<code>MOV A,@A+DPTR</code> 应为 <code>MOVC A,@A+DPTR</code>。复习时务必心中有数！",
          "<strong>综合实例 2 精妙之处（Slide 41~48）</strong>：在 <code>KEYSCAN</code> 消抖和等待按键松开（<code>KEY_D</code>）时，不调用死等 <code>DELAY</code>，而是反复调用 <code>ACALL DISP</code>（扫完 8 位恰好约 8ms），既完成消抖又保证按住按键期间数码管<strong>绝不黑屏闪烁</strong>！"
        ]
      },
      {
        title: "经典人机接口汇编代码（动态扫描 + 中断独立键盘）",
        codeExamples: [
          {
            title: "8 位共阴数码管动态扫描核心子程序（CHAP-8 Slide 26）",
            code: `; 30H~37H 存 8 位待显 BCD 数字；P0 输出段码，P1 输出低有效位控码
DISP8:  MOV   R0, #30H        ; 指向显示缓冲区首址
        MOV   R1, #7FH        ; 位控码初值 0111 1111B (选中1#数码管)
        MOV   R2, #08H        ; 共 8 位
NEXT:   MOV   P1, #0FFH       ; 先关位控消鬼影（良好习惯）
        MOV   A, @R0
        MOV   DPTR, #TABLE
        MOVC  A, @A+DPTR      ; 查共阴段码
        MOV   P0, A           ; 送段码
        MOV   A, R1
        MOV   P1, A           ; 送位控码点亮当前位
        LCALL DELAY1MS        ; 保持 1ms（8位总周期约8ms < 20ms）
        INC   R0
        MOV   A, R1
        RR    A               ; 循环右移切换下一位 (7F→BF→DF→...)
        MOV   R1, A
        DJNZ  R2, NEXT
        MOV   P1, #0FFH       ; 退出前清位控
        RET
TABLE:  DB    3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH`,
            explain: "配合实例 2（2片 <code>SN74HC573</code> 扩展 P0 为段/位控，<code>P2.6</code> 段锁存、<code>P2.7</code> 位锁存）：把送段码/位控改为向 <code>P0</code> 写值后给 <code>P2.6/P2.7</code> 一个高脉冲即可。"
          },
          {
            title: "独立式键盘中断扫描程序（K0~K3 接 P1.0~P1.3 并经与门接 /INT0，Slide 11~12）",
            code: `        ORG   0003H
        LJMP  INT0SUB
        ORG   0200H
INT0SUB:LCALL DELAY10MS       ; 延时 10ms 去前沿抖动
        MOV   R3, #00H        ; 键值计数器初值
        MOV   A, P1
        ANL   A, #0FH         ; 只取低4位 K0~K3
        CJNE  A, #0FH, SCAN   ; 不全为1说明确有键按下
        MOV   A, #0FFH        ; 干扰抖动，返回无效键值
        SJMP  NOKEY
SCAN:   MOV   R2, #4
SCAN1:  RRC   A               ; 依次将 P1.0~P1.3 移入 Cy
        JNC   FNDKEY          ; 移出 0 说明找到闭合按键
        INC   R3
        DJNZ  R2, SCAN1
        MOV   A, #0FFH
        SJMP  NOKEY
FNDKEY: MOV   A, R3           ; 键值存入 A (0~3)
        SETB  KEYFLAG         ; 置有键按下标志供主程序处理
WAIT:   MOV   A, P1
        ANL   A, #0FH
        CJNE  A, #0FH, WAIT   ; 等待按键释放（消除连击）
        LCALL DELAY10MS       ; 去后沿抖动
NOKEY:  RETI`,
            explain: "标准中断按键模板：去前沿抖动 → 移位判 0 得键值 → 置标志 → 等释放防连击 → 去后沿抖动 → <code>RETI</code>。"
          }
        ]
      },
      {
        title: "教材拓展速览：HD7279、12864 液晶 (ST7920) 与触摸屏",
        points: [
          "<strong>HD7279A</strong>（教材 8.3 节）：串行接口键盘/显示管理芯片，可同时驱动 8 位共阴数码管并管理多达 64 键矩阵键盘，带去抖与 <code>KEY</code> 中断输出引脚（低有效，可接 <code>/INT0</code>）。",
          "<strong>ST7920 控制的 12864 液晶</strong>（教材 8.4 节）：内置中文字库；<code>DDRAM</code> 为文本显示缓冲（4行×8汉字），自定义字符写入 <code>CGRAM</code>；画图操作需先切扩展指令集打开绘图显示（<code>GDRAM</code> 绘图 RAM），先写垂直地址 Y、再写水平地址 X，写入两字节 16 点数据。",
          "<strong>触摸屏</strong>（教材 8.5 节）：分电阻式（常用 4 线制 + <code>ADS7843/XPT2046</code> 控制器，本质为 12 位 A/D 测分压）与电容式。"
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材8-1：什么是按键的抖动、连击、重键？如何消除和利用？",
        a: "① <strong>抖动</strong>：机械触点闭合/断开瞬间约 5~10ms 电平弹跳，导致误触发多次；用硬件 RS 触发器或软件延时 10~20ms 消除。<br>② <strong>连击</strong>：长按一次被响应多次；消除法为增加“等待按键释放”循环，利用法如音量/参数“增1/减1”键。<br>③ <strong>重键</strong>：多键同时按下；保护策略为“N 键锁定”（单键有效或仅最后释放键有效）与“N 键轮回”，利用重键可组成复合功能键（如 Shift+键）。"
      },
      {
        star: true,
        q: "教材8-3 & 8-4：比较矩阵键盘的“行扫描法”与“线路反转法”。",
        a: "<strong>行扫描法</strong>：先全行输出 0 读列判断有无键；有键且消抖后，逐行输出 0（其余行输出 1）并读列状态，找到 0 所在列即得行列坐标与键值。<br><strong>线路反转法</strong>：第 1 步所有行输出 0、读列线状态（低 4 位）；第 2 步反转令所有列输出 0、读行线状态（高 4 位）；合并高低位形成唯一 8 位特征码查表即可得键值，扫描极快且代码精简。"
      },
      {
        q: "PPT Slide 49 思考题：实例2（2片 SN74HC573 扩展段/位控）若改用总线控制方式，软硬件应如何改动？",
        a: "<strong>硬件</strong>：两片 74HC573 的 <code>/OE</code> 仍接地，<code>LE</code> 分别由高位地址线（如 <code>P2.6</code>、<code>P2.7</code>）经或非门与 <code>/WR</code> 联合控制（实现总线写选通锁存）。<br><strong>软件</strong>：取消手动操作 <code>SETB/CLR P2.6</code> 脉冲，改用 <code>MOV DPTR, #0BF00H</code>（<code>P2.6=0</code>段控口）/ <code>#7F00H</code>（<code>P2.7=0</code>位控口）配合 <code>MOVX @DPTR, A</code> 直接锁存输出。"
      }
    ]
  }
]);
