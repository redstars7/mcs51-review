/* ==========================================================================
   精选 60 题全课程题库（融合全部雨课堂原题 + 教材重点计算/分析题）与 48 张高频记忆闪卡
   ========================================================================== */

window.REVIEW_DATA.quizzes = [
  // --- CH-01 & CH-02 ---
  {
    id: "q01", chapter: "ch01", type: "单选题", source: "CHAP-1 核心概念",
    question: "以微处理器（CPU）为基础，配以内存储器及输入/输出接口电路和辅助电路而构成的裸机，称为：",
    options: ["微型计算机（Microcomputer）", "微型计算机系统", "嵌入式操作系统", "工控机"],
    answer: 0,
    explain: "CHAP-1 Slide 3~5：不含外围设备和软件的主机硬件裸机称为<strong>微型计算机</strong>；配以外设与足够软件后称为微型计算机系统。"
  },
  {
    id: "q02", chapter: "ch02", type: "判断题", source: "CHAP-2 随堂测试(1)",
    question: "判断：目前绝大多数计算机采用冯·诺依曼结构，微机系统的基本工作原理是“存储程序和程序控制”。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-2 Slide 12 原题：正确。冯·诺依曼三大特点为二进制、存储程序、程序控制。"
  },
  {
    id: "q03", chapter: "ch02", type: "单选题", source: "CHAP-2 随堂测试(2)改编",
    question: "《微机原理与接口技术》中片间并行“三总线”不包括下列哪一项？",
    options: ["地址总线（AB）", "数据总线（DB）", "控制总线（CB）", "电源总线（P）"],
    answer: 3,
    explain: "CHAP-2 Slide 36 原题：“三总线”仅指地址总线 AB、数据总线 DB、控制总线 CB；电源线属于板级“内部总线”的四组线（D/A/C/P）之一。"
  },
  {
    id: "q04", chapter: "ch02", type: "判断题", source: "CHAP-2 随堂测试(3)",
    question: "判断：目前绝大部分微控制器（包括 MCS-51 微控制器）从存储体系结构上都属于冯·诺依曼结构。",
    options: ["正确（√）", "错误（×）"],
    answer: 1,
    explain: "CHAP-2 Slide 80 高频陷阱原题：<strong>错误（×）！</strong>从存储器体系结构划分，MCS-51 将程序存储器 ROM 与数据存储器 RAM 独立编址，属于<strong>哈佛结构</strong>。"
  },
  {
    id: "q05", chapter: "ch02", type: "判断题", source: "CHAP-2 随堂测试(4)",
    question: "判断：RISC 和 CISC 是设计制造微处理器的两种典型技术，MCS-51 微控制器的指令系统属于 CISC。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-2 Slide 81 原题：正确。MCS-51 共有 111 条不等长指令，属于典型 CISC；ARM 属于 RISC + 哈佛结构。"
  },
  {
    id: "q06", chapter: "ch02", type: "单选题", source: "CHAP-2 体系与总线",
    question: "工业级微控制器芯片通常要求的正常工作温度范围是：",
    options: ["0 ~ +70℃", "-40 ~ +85℃", "-40 ~ +125℃", "-55 ~ +125℃"],
    answer: 1,
    explain: "CHAP-2 Slide 70：民用 0~+70℃，工业 <strong>-40~+85℃</strong>，车用 -40~+125℃，军用 -55~+125℃。"
  },

  // --- CH-03 ---
  {
    id: "q07", chapter: "ch03", type: "判断题", source: "CHAP-3 随堂测试(1)",
    question: "判断：8051 微控制器中的程序计数器 PC 是不可寻址的。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-3 Slide 22 原题：正确！PC 是独立的 16 位程序指针，不属于 SFR，因此不可直接寻址，只能通过转移/调用/中断改变。"
  },
  {
    id: "q08", chapter: "ch03", type: "判断题", source: "CHAP-3 随堂测试(2)",
    question: "判断：8051 的 P0 口第一功能是准双向 I/O 口，第二功能是分时复用的高 8 位地址线和 8 位数据线。",
    options: ["正确（√）", "错误（×）"],
    answer: 1,
    explain: "CHAP-3 Slide 39 原题：<strong>错误（×）！</strong>P0 口分时复用的是<strong>低 8 位</strong>地址线（A0~A7）和 8 位数据线；高 8 位地址线（A8~A15）由 P2 口输出。"
  },
  {
    id: "q09", chapter: "ch03", type: "判断题", source: "CHAP-3 随堂测试(3)",
    question: "判断：在 8051 微控制器中，为使准双向 I/O 口工作在输入方式，必须先向其锁存器输出 1。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-3 Slide 54 原题：正确！先写 1 使内部下拉场效应管截止，防止将外部输入的高电平拉低导致误读。"
  },
  {
    id: "q10", chapter: "ch03", type: "单选题", source: "CHAP-3 随堂测试(4)",
    question: "8051 微控制器系统复位后，SP、PSW、P0 的初始状态依次为：",
    options: ["00H、00H、00H", "00H、00H、0FFH", "07H、00H、0FFH", "07H、0FFH、00H"],
    answer: 2,
    explain: "CHAP-3 Slide 60 原题：复位后 <code>PC=0000H, SP=07H, PSW=00H, P0~P3=0FFH</code>，选 C。"
  },
  {
    id: "q11", chapter: "ch03", type: "单选题", source: "CHAP-3 随堂测试(5)",
    question: "下列 8051 内部 RAM 单元中，既可位寻址又可字节寻址的单元是：",
    options: ["28H", "30H", "00H", "70H"],
    answer: 0,
    explain: "CHAP-3 Slide 72 原题：片内 RAM 的位寻址区为 <code>20H~2FH</code>（16字节=128位），故 <code>28H</code> 既可位寻址又可字节寻址。"
  },
  {
    id: "q12", chapter: "ch03", type: "单选题", source: "CHAP-3 随堂测试(6)",
    question: "关于 8051 微控制器的堆栈操作，下列说法正确的是：",
    options: ["先入栈，再修改栈指针", "先修改栈指针，再出栈", "先修改栈指针，再入栈", "堆栈向低地址方向生长"],
    answer: 2,
    explain: "CHAP-3 Slide 76 原题：8051 堆栈向上（高地址）生长，<strong>入栈先 SP+1 再存入数据</strong>；出栈先读数据再 SP-1。"
  },
  {
    id: "q13", chapter: "ch03", type: "判断题", source: "CHAP-3 随堂测试(7)",
    question: "判断：执行 MOV SP, #5FH 指令是将堆栈空间设置到内部 RAM 60H 单元开始。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-3 Slide 77 原题：正确！因为入栈先执行 <code>SP←SP+1</code>，所以首次入栈数据存入 <code>5FH + 1 = 60H</code>。"
  },
  {
    id: "q14", chapter: "ch03", type: "单选题", source: "CHAP-3 随堂测试(8)",
    question: "若 PSW 中的 RS1=1、RS0=0，则当前选用的工作寄存器组及其片内 RAM 地址范围是：",
    options: ["第 0 组（00H~07H）", "第 1 组（08H~0FH）", "第 2 组（10H~17H）", "第 3 组（18H~1FH）"],
    answer: 2,
    explain: "CHAP-3 Slide 85 原题：<code>RS1 RS0 = 10B = 2</code>，选中第 2 组工作寄存器，物理地址 <code>10H~17H</code>。"
  },
  {
    id: "q15", chapter: "ch03", type: "计算题", source: "CHAP-3 随堂测试(9)",
    question: "已知累加器 A = 98H，将其与 0FAH 执行 ADD 相加后，PSW 标志位 Cy、AC、OV、P 的值分别是：",
    options: ["0、0、0、1", "1、0、1、0", "1、1、1、1", "1、1、0、1"],
    answer: 3,
    explain: "CHAP-3 Slide 86 经典手算题：<code>98H(1001 1000B) + FAH(1111 1010B) = (1) 1001 0010B (92H)</code>。低4位进位→<code>AC=1</code>；D6进位 <code>C6=1</code>，D7进位 <code>C7=1</code>→<code>Cy=1</code>，<code>OV=C6⊕C7=0</code>；<code>92H</code>含3个1（奇数）→<code>P=1</code>。故选 D。"
  },
  {
    id: "q16", chapter: "ch03", type: "计算题", source: "CHAP-3 随堂测试(10)",
    question: "8051 的一个机器周期由 ____ 个振荡周期组成；当晶振频率为 6MHz 时，一个机器周期为 ____。",
    options: ["6，2μs", "12，2μs", "12，1μs", "6，1μs"],
    answer: 1,
    explain: "CHAP-3 Slide 98 原题：1 机器周期 = 6 状态周期 = <strong>12 振荡周期</strong>；<code>T_M = 12 / 6MHz = 2μs</code>。"
  },
  {
    id: "q17", chapter: "ch03", type: "单选题", source: "CHAP-3 引脚勘误必考",
    question: "8051 单片机 P3 口中，外部数据存储器写选通 /WR 和读选通 /RD 分别对应哪两个引脚？",
    options: ["P3.6=/WR，P3.7=/RD", "P3.6=/RD，P3.7=/WR", "P3.4=/WR，P3.5=/RD", "P3.2=/WR，P3.3=/RD"],
    answer: 0,
    explain: "记住正确引脚定义：<code>P3.6 (Pin16) = /WR</code>（写选通），<code>P3.7 (Pin17) = /RD</code>（读选通）。（注意纠偏 PPT Slide 46 右表的印刷错位！）"
  },

  // --- CH-04 ---
  {
    id: "q18", chapter: "ch04", type: "判断题", source: "CHAP-4 雨课堂 Slide 30~31",
    question: "判断：8051 访问外部 RAM 只能采用寄存器间接寻址，而访问 SFR 字节只能采用直接寻址。",
    options: ["正确（√）", "错误（×）"],
    answer: 0,
    explain: "CHAP-4 Slide 30~31：完全正确！访问外 RAM 只能用 <code>@DPTR</code> 或 <code>@Ri</code>；访问 SFR 只能用直接寻址（高 128B 用户 RAM 才用 <code>@Ri</code> 间址）。"
  },
  {
    id: "q19", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 48",
    question: "设 (A)=30H，在程序存储器 1000H 单元存放单字节指令 MOVC A, @A+PC，执行该指令后读出的 ROM 单元地址是：",
    options: ["1030H", "1031H", "1032H", "1001H"],
    answer: 1,
    explain: "CHAP-4 Slide 48 原题：取指完 1 字节的 <code>MOVC A, @A+PC</code> 后，<code>PC</code> 自动加 1 变为 <code>1001H</code>，再与 <code>(A)=30H</code> 相加得 <strong><code>1031H</code></strong>！"
  },
  {
    id: "q20", chapter: "ch04", type: "单选题", source: "CHAP-4 指令非法性",
    question: "以下 4 条 MCS-51 汇编指令中，语法【合法】的是哪一条？",
    options: ["MOV R0, R1", "PUSH A", "DEC DPTR", "MOVX A, @R0"],
    answer: 3,
    explain: "<code>MOV Rn, Rn</code> 非法；<code>PUSH</code> 须用直接地址 <code>PUSH ACC</code>；8051 无 <code>DEC DPTR</code> 指令；<code>MOVX A, @R0</code> 合法（寻址外部 RAM 低 256B）。"
  },
  {
    id: "q21", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 75",
    question: "设 (A)=0DBH，(R4)=73H，(C)=1，执行指令 SUBB A, R4 后，累加器 A 的内容为：",
    options: ["68H", "69H", "67H", "66H"],
    answer: 2,
    explain: "CHAP-4 Slide 75 原题：<code>SUBB</code> 带借位减法：<code>0DBH - 73H - 1 = 68H - 1 = 67H</code>。"
  },
  {
    id: "q22", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 76",
    question: "设 (C)=0，(A)=56H，(R5)=67H，依次执行 ADDC A, R5 和 DA A 后，A 与 C 的值为：",
    options: ["(A)=0BDH, C=0", "(A)=23H, C=0", "(A)=23H, C=1", "(A)=13H, C=1"],
    answer: 2,
    explain: "CHAP-4 Slide 76 原题：<code>56H + 67H = BDH</code>（高低 4 位均 &gt;9），<code>DA A</code> 加 <code>66H</code> 得 <code>(1)23H</code>，故 <code>(A)=23H, C=1</code>（即压缩 BCD 56+67=123）。"
  },
  {
    id: "q23", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 89",
    question: "设 (A)=86H，(PSW)=80H（即 C=1），执行 RRC A 后，累加器 A 的内容变为：",
    options: ["0C3H", "43H", "0CH", "0E3H"],
    answer: 0,
    explain: "CHAP-4 Slide 89 原题：<code>86H = 1000 0110B</code>，<code>C=1</code> 带进位循环右移 1 位：原 C(1) 移入 D7，原 D0(0) 移入 C，结果为 <code>1100 0011B = 0C3H</code>（C=0）。"
  },
  {
    id: "q24", chapter: "ch04", type: "单选题", source: "CHAP-4 雨课堂 Slide 90",
    question: "欲使 P1 口的高 4 位全部置 1，而低 4 位保持不变，应使用哪条指令？",
    options: ["ANL P1, #0F0H", "ORL P1, #0F0H", "XRL P1, #0F0H", "ORL P1, #0FH"],
    answer: 1,
    explain: "CHAP-4 Slide 90 原题：置 1 用 <code>ORL</code>，保留位或 0、置 1 位或 1 → <code>ORL P1, #0F0H</code>。"
  },
  {
    id: "q25", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 103",
    question: "已知 (SP)=62H，(60H)=50H，(61H)=40H，(62H)=30H，(63H)=20H，执行 RET 指令后 PC 变为：",
    options: ["4030H", "3040H", "2030H", "5040H"],
    answer: 1,
    explain: "CHAP-4 Slide 103 原题：<code>RET</code> 先从栈顶 <code>62H</code> 弹出高字节 <code>PCH=30H</code>，再从 <code>61H</code> 弹出低字节 <code>PCL=40H</code>，故 <code>PC = 3040H</code>（SP 变为 60H）。"
  },
  {
    id: "q26", chapter: "ch04", type: "单选题", source: "CHAP-4 雨课堂 Slide 104",
    question: "若 R7 初值为 00H，循环指令 DJNZ R7, LOOP 将共执行循环体多少次？",
    options: ["0 次", "1 次", "255 次", "256 次"],
    answer: 3,
    explain: "CHAP-4 Slide 104 原题：<code>DJNZ</code> 先减 1 再判非零，<code>00H - 1 = FFH ≠ 0</code>，一路减到 <code>00H</code> 共执行 <strong>256 次</strong>！"
  },
  {
    id: "q27", chapter: "ch04", type: "计算题", source: "CHAP-4 雨课堂 Slide 113",
    question: "位操作指令 CLR 30H 清零的是内部 RAM 中哪一个单元的哪一位？",
    options: ["30H 单元的第 0 位", "30H 整个字节", "23H 单元的第 0 位", "26H 单元的第 0 位"],
    answer: 3,
    explain: "CHAP-4 Slide 113 原题：位地址 <code>30H = 48 = 6 × 8 + 0</code>，对应字节地址 <code>20H + 6 = 26H</code> 的第 0 位（<code>26H.0</code>）！"
  },
  {
    id: "q28", chapter: "ch04", type: "计算题", source: "CHAP-4 例3-20/3-21",
    question: "位于 2100H 的 2 字节指令 HERE: SJMP HERE，其相对偏移量 rel 的补码表示为：",
    options: ["00H", "02H", "0FEH", "0FFH"],
    answer: 2,
    explain: "公式：<code>rel = 目的地址 - (本指令首址 + 字节数) = 2100H - (2100H + 2) = -2 = 0FEH</code>。"
  },

  // --- CH-05 ---
  {
    id: "q29", chapter: "ch05", type: "判断题", source: "CHAP-5 雨课堂 Slide 18~20",
    question: "判断：汇编语言中的伪指令在汇编时不产生机器码；NOP 和 END 都属于伪指令。",
    options: ["正确（√）", "错误（×）"],
    answer: 1,
    explain: "CHAP-5 Slide 18~20：前半句正确，但 <strong><code>NOP</code> 是可执行空操作指令（占1字节、1机器周期），不是伪指令！</strong><code>END</code> 才是伪指令。"
  },
  {
    id: "q30", chapter: "ch05", type: "单选题", source: "CHAP-5 伪指令存储",
    question: "执行伪指令 ORG 2100H 后接 DW 100H, 3456H，则 ROM 2100H~2103H 单元依次存放的字节为：",
    options: ["00H, 01H, 56H, 34H", "01H, 00H, 34H, 56H", "10H, 00H, 34H, 56H", "00H, 10H, 56H, 34H"],
    answer: 1,
    explain: "CHAP-5 Slide 14：<code>DW</code> 定义 16 位字按<strong>高字节存低地址、低字节存高地址（大端序）</strong>存入 ROM，故 <code>0100H → 01H, 00H</code>，<code>3456H → 34H, 56H</code>。"
  },
  {
    id: "q31", chapter: "ch05", type: "单选题", source: "CHAP-5 雨课堂 Slide 40",
    question: "在汇编循环结构 LOOP: ... / LOOP_END: DJNZ R0, LOOP / LOOP_AFTER: ... 中，分别模拟 C 语言 continue 和 break 时应跳转的标号依次是：",
    options: ["LOOP, LOOP_END", "LOOP_END, LOOP_AFTER", "LOOP_AFTER, LOOP_END", "LOOP, LOOP_AFTER"],
    answer: 1,
    explain: "CHAP-5 Slide 40 原题：<code>continue</code> 跳过本次循环剩余代码进入循环控制（<code>LOOP_END</code>）；<code>break</code> 跳出整个循环（<code>LOOP_AFTER</code>）。"
  },
  {
    id: "q32", chapter: "ch05", type: "单选题", source: "CHAP-5 伪指令范围",
    question: "在 8051 汇编程序设计中，DB、DW、DS 这三条伪指令仅能用于定义哪一类存储空间？",
    options: ["内部 RAM", "外部 RAM", "程序存储器 ROM", "SFR 特殊功能寄存器"],
    answer: 2,
    explain: "CHAP-5 Slide 16 重点提醒：8051 中 <code>DB、DW、DS</code> 均只能用于程序存储器 <strong>ROM</strong>，不能用于 RAM！"
  },

  // --- CH-06 ---
  {
    id: "q33", chapter: "ch06", type: "单选题", source: "CHAP-6 雨课堂 Slide 13",
    question: "MCS-51 扩展外部存储器时，为将 P0 口分时复用的低 8 位地址与数据分离，必须外接：",
    options: ["地址锁存器（如 74LS373/573）", "三态缓冲器 74LS244", "3-8 译码器 74LS138", "反相器 74LS04"],
    answer: 0,
    explain: "CHAP-6 Slide 13 原题：必须利用 <code>ALE</code> 下降沿配合地址锁存器（74LS373 或 74LS573）锁存 P0 口输出的低 8 位地址 A0~A7。"
  },
  {
    id: "q34", chapter: "ch06", type: "计算题", source: "CHAP-6 雨课堂 Slide 37",
    question: "若用 MCS-51 扩展 2 片 Intel 2732（4K×8 EPROM），除 P0 口 8 条线外，至少还应使用 P2 口几条线？",
    options: ["4 条", "5 条", "6 条", "8 条"],
    answer: 1,
    explain: "CHAP-6 Slide 37 原题：每片 4K 需 12 根片内地址线（P0 占 8 根，P2 占 4 根 A8~A11）；区分 2 片最少再加 1 根高位线配反相器作片选，共 <code>4 + 1 = 5</code> 条！"
  },
  {
    id: "q35", chapter: "ch06", type: "计算题", source: "CHAP-6 例5 综合地址计算",
    question: "在 74LS138（A13~A15 接 A~C，使能常有效）全译码系统中，/Y3 接 ADC0809 片选（A0~A2 选 8 通道）。按本课程“外部 I/O 未用高 8 位填 1、低 8 位填 0”约定，ADC0809 的 8 通道地址为：",
    options: ["6000H ~ 6007H", "7F00H ~ 7F07H", "3F00H ~ 3F07H", "5F00H ~ 5F07H"],
    answer: 1,
    explain: "CHAP-6 例5：<code>/Y3</code> 对应 <code>A15 A14 A13 = 011</code>，未用高位 <code>A12~A8</code> 填 <code>11111</code> → 高字节 <code>0111 1111B = 7FH</code>；未用低位 <code>A7~A3</code> 填 0，<code>A2~A0</code> 为 <code>000~111</code> → <strong><code>7F00H ~ 7F07H</code></strong>！"
  },
  {
    id: "q36", chapter: "ch06", type: "单选题", source: "CHAP-6 译码原理",
    question: "关于 8051 扩展外部 ROM (2764) 和外部 RAM (6264) 共用 74LS138 的 /Y0 片选且地址同为 0000H~1FFFH，说法正确的是：",
    options: ["会发生严重总线冲突，电路错误", "不会冲突，因为分别由 /PSEN 与 /RD、/WR 选通，物理空间独立", "只有把 RAM 改成 2000H~3FFFH 才能工作", "必须用 MOV 指令访问 6264"],
    answer: 1,
    explain: "CHAP-6 Slide 36 核心考点：ROM 由 <code>/PSEN</code> 控制、RAM 由 <code>/RD, /WR</code> 控制，属于两个完全独立的物理空间，绝不冲突。"
  },

  // --- CH-07 ---
  {
    id: "q37", chapter: "ch07", type: "单选题", source: "CHAP-7 雨课堂 Slide 13 改编",
    question: "I/O 接口电路中通常包含三类可编址寄存器（端口），下列哪项不属于这三类端口？",
    options: ["数据端口", "状态端口", "控制（命令）端口", "地址端口"],
    answer: 3,
    explain: "CHAP-7 Slide 13 多选原题：接口电路通常包含<strong>数据端口、状态端口、控制端口</strong>，不包含“地址端口”。"
  },
  {
    id: "q38", chapter: "ch07", type: "单选题", source: "CHAP-7 总线隔离",
    question: "为了在数据总线上实现多个外设的电气隔离，输出设备接口与输入设备接口应分别采用：",
    options: ["锁存器、三态缓冲器", "三态缓冲器、锁存器", "均用反相器", "均用 74LS138 译码器"],
    answer: 0,
    explain: "CHAP-7 Slide 10：输出接口采用<strong>锁存器</strong>保持短暂总线数据；输入接口采用<strong>三态缓冲器</strong>（读入时导通，不读时高阻隔离）。"
  },
  {
    id: "q39", chapter: "ch07", type: "单选题", source: "CHAP-7 雨课堂 Slide 29",
    question: "在程序控制的几种数据输入/输出传送方式中，CPU 工作效率较高的是：",
    options: ["无条件传送", "条件传送", "查询传送", "中断方式"],
    answer: 3,
    explain: "CHAP-7 Slide 29 原题：中断方式免去了 CPU 死等查询的开销，可实现 CPU 与外设并行工作，效率最高。"
  },
  {
    id: "q40", chapter: "ch07", type: "计算题", source: "CHAP-7 实例8",
    question: "实例 8 中 74LS138 的 G1 接 P2.7，A~C 接 P2.4~P2.6，Y1 与 /WR 组合选通 74LS373 输出锁存器。按课程未用位约定，其输出口地址为：",
    options: ["1F00H", "8F00H", "9F00H", "9000H"],
    answer: 2,
    explain: "CHAP-7 Slide 44：<code>G1=P2.7=1</code>，<code>Y1</code> 对应 <code>P2.6~P2.4=001</code>，高 4 位 <code>1001B=9H</code>；I/O 未用高 4 位填 1 得 <code>FH</code>，低 8 位填 0 得 <code>00H</code> → <strong><code>9F00H</code></strong>（有效范围 9000H~9FFFH）。"
  },

  // --- CH-08 ---
  {
    id: "q41", chapter: "ch08", type: "单选题", source: "CHAP-8 键盘基础",
    question: "机械触点式按键闭合与断开瞬间的前后沿抖动时间一般为 ____，因此软件延时消抖通常取 ____：",
    options: ["1~2ms，3~5ms", "5~10ms，10~20ms", "50~100ms，200ms", "0.1~0.5ms，1ms"],
    answer: 1,
    explain: "CHAP-8 Slide 3：前后沿抖动时间 <strong>5ms~10ms</strong>，稳定闭合通常 &gt;50ms，软件消抖常延时 <strong>10ms~20ms</strong>。"
  },
  {
    id: "q42", chapter: "ch08", type: "单选题", source: "CHAP-8 矩阵键盘",
    question: "用 8051 端口构成 4×4 矩阵式键盘，共需要占用多少条 I/O 口线？线路反转法识别按键最少需要读写端口几次？",
    options: ["16 条，4 次", "8 条，2 次", "8 条，4 次", "16 条，2 次"],
    answer: 1,
    explain: "CHAP-8 Slide 13~15：<code>m×n</code> 矩阵键盘仅需 <code>m+n = 8</code> 条线；线路反转法先全行输 0 读列、再全列输 0 读行，只需 2 步即合成唯一 8 位特征码。"
  },
  {
    id: "q43", chapter: "ch08", type: "单选题", source: "CHAP-8 LED动态显示",
    question: "对于 8 位 LED 共阴数码管动态扫描显示，为消除人眼可见闪烁且避免切换时产生“鬼影”，正确做法是：",
    options: ["扫描总周期 ≤ 20ms，且每次换位前先清位控再送新段码", "扫描总周期 ≥ 100ms，越慢越亮", "先送新位控，再送新段码，最后延时 50ms", "必须用 8 个 8 位锁存器分别驱动每位数码管"],
    answer: 0,
    explain: "CHAP-8 Slide 22, 36, 46：动态扫描总周期须 <strong>≤ 20ms</strong>（刷新率 ≥ 50Hz）；每次切换位控前必须先关闭位控（消隐）再改段码，彻底消除重影。"
  },
  {
    id: "q44", chapter: "ch08", type: "计算题", source: "CHAP-8 数码管段码",
    question: "按位序 dp g f e d c b a，数字“0”的共阴极段码为 3FH，则其共阳极段码应为：",
    options: ["0F9H", "0C0H", "40H", "0CFH"],
    answer: 1,
    explain: "共阴与共阳段码严格按位取反（相加为 FFH）：<code>~3FH = FFH - 3FH = 0C0H</code>。"
  },

  // --- CH-09 ---
  {
    id: "q45", chapter: "ch09", type: "单选题", source: "CHAP-9 雨课堂 Slide 37",
    question: "8051 的 5 个中断源处于同一优先级并同时发出中断请求时，CPU 响应的自然优先级顺序为：",
    options: ["T0 → /INT0 → T1 → /INT1 → 串行口", "/INT0 → T0 → /INT1 → T1 → 串行口", "/INT0 → /INT1 → T0 → T1 → 串行口", "串行口 → /INT0 → T0 → /INT1 → T1"],
    answer: 1,
    explain: "CHAP-9 Slide 37 原题：自然优先级顺序与入口地址从低到高严格一致：<code>/INT0(0003H) → T0(000BH) → /INT1(0013H) → T1(001BH) → 串行口(0023H)</code>。"
  },
  {
    id: "q46", chapter: "ch09", type: "单选题", source: "CHAP-9 中断标志清除",
    question: "在 8051 中断方式下，响应中断后下列哪一组中断标志绝不会被硬件自动清零，必须由用户软件清零？",
    options: ["TF0 和 TF1", "下降沿触发的 IE0 和 IE1", "串行口的 TI 和 RI", "全部都会硬件自动清零"],
    answer: 2,
    explain: "CHAP-9 Slide 23~26：串行口发送 <code>TI</code> 与接收 <code>RI</code> 共用一个入口 <code>0023H</code>，硬件无法判断软件是否分辨完收发来源，故<strong>无论中断还是查询都必须软件清 0</strong>！"
  },
  {
    id: "q47", chapter: "ch09", type: "单选题", source: "CHAP-9 雨课堂 Slide 36 & 49",
    question: "8051 响应中断时，下列关于“保护断点”和“保护现场”的说法正确的是：",
    options: ["均由硬件自动完成", "均由用户软件完成", "保护断点由硬件自动完成，保护现场由中断服务程序（软件）完成", "保护现场由硬件自动完成，保护断点由软件完成"],
    answer: 2,
    explain: "CHAP-9 Slide 36, 49 原题：CPU 硬件仅自动压栈断点 <code>PC</code>；寄存器现场（ACC/PSW/DPTR 等）必须由中断服务程序软件保护与恢复。"
  },
  {
    id: "q48", chapter: "ch09", type: "单选题", source: "CHAP-9 中断响应时间",
    question: "当没有同级或高级中断正在服务时，8051 从查询到中断请求至转向中断服务程序入口的响应时间范围是：",
    options: ["1 ~ 2 个机器周期", "2 ~ 4 个机器周期", "3 ~ 8 个机器周期", "6 ~ 12 个机器周期"],
    answer: 2,
    explain: "CHAP-9 Slide 44~45：最短 <code>1(查询)+2(硬件长调用)=3</code> 机器周期；最长遇 <code>RETI/IE/IP</code>(2) + 下条 <code>MUL/DIV</code>(4) + 保护断点(2) = <strong>8 机器周期</strong>。"
  },

  // --- CH-10 ---
  {
    id: "q49", chapter: "ch10", type: "单选题", source: "CHAP-10 雨课堂 Slide 22~25",
    question: "8051 片内定时器/计数器 T0、T1 的本质结构以及定时/计数两种模式的根本区别是：",
    options: ["减法计数器；区别在于位数不同", "加法计数器；区别在于计数脉冲的来源不同（内部 f_osc/12 vs 外部引脚下降沿）", "加法计数器；区别在于是否产生溢出中断", "减法计数器；区别在于是否支持自动重装"],
    answer: 1,
    explain: "CHAP-10 Slide 22~25：8051 内部采用 16 位<strong>加法计数器</strong>，定时与计数的本质区别仅在于计数脉冲来源（内部机器周期 vs 外部 T0/T1 下降沿）。"
  },
  {
    id: "q50", chapter: "ch10", type: "计算题", source: "CHAP-10 例6-2 & 初值计算",
    question: "系统晶振 f_osc = 12MHz，采用 T1 定时方式 1 实现 50ms 定时，则 TMOD 及 TH1、TL1 的初值应设为：",
    options: ["TMOD=01H，TH1=3CH，TL1=0B0H", "TMOD=10H，TH1=3CH，TL1=0B0H", "TMOD=10H，TH1=0B1H，TL1=0E0H", "TMOD=20H，TH1=3CH，TL1=0B0H"],
    answer: 1,
    explain: "CHAP-10 例6-2：T1 占 TMOD 高 4 位，定时方式 1 → <code>TMOD = 10H</code>；12MHz 下 <code>T_M=1μs</code>，计 50000 次 → <code>X = 65536 - 50000 = 15536 = 3CB0H</code>，即 <code>TH1=3CH, TL1=0B0H</code>。"
  },
  {
    id: "q51", chapter: "ch10", type: "单选题", source: "CHAP-10 外部计数频率上限",
    question: "当 8051 晶振频率为 12MHz 时，定时器 T0 工作在外部计数模式，允许输入的外部脉冲最高频率为：",
    options: ["12 MHz", "1 MHz", "500 kHz", "250 kHz"],
    answer: 2,
    explain: "CHAP-10 Slide 14：识别下降沿需高/低电平各大于 1 个机器周期，故最高计数频率 <code>f_max = f_osc / 24 = 12MHz / 24 = 500 kHz</code>。"
  },
  {
    id: "q52", chapter: "ch10", type: "判断题", source: "CHAP-10 雨课堂 Slide 33",
    question: "判断：定时器 T0 工作在方式 1（16位）且连续周期性定时时，只需要在初始化时装入一次初值即可，溢出后无需软件重装。",
    options: ["正确（√）", "错误（×）"],
    answer: 1,
    explain: "CHAP-10 Slide 33 原题：<strong>错误（×）！</strong>方式 1 溢出回 0000H，必须由软件重新装入初值；只有<strong>方式 2（8位自动重装）</strong>才会硬件自动重装 THx→TLx。"
  },

  // --- CH-11 ---
  {
    id: "q53", chapter: "ch11", type: "计算题", source: "CHAP-11 雨课堂 Slide 44",
    question: "某 12 位 D/A 转换器，满量程输出电压 FSR = 5V，其电压分辨率（1 LSB）约为：",
    options: ["1.22 mV", "19.53 mV", "0.305 mV", "4.88 mV"],
    answer: 0,
    explain: "CHAP-11 Slide 44 原题：<code>LSB = 5000mV / 2^12 = 5000 / 4096 ≈ 1.22 mV</code>。"
  },
  {
    id: "q54", chapter: "ch11", type: "判断题", source: "CHAP-11 雨课堂 Slide 85",
    question: "判断：A/D 转换器的转换精度决定了它的量化误差。",
    options: ["正确（√）", "错误（×）"],
    answer: 1,
    explain: "CHAP-11 Slide 85 经典辨析原题：<strong>错误（×）！</strong>理想量化误差为 <code>±1/2 LSB</code>，它是由 A/D 转换器的<strong>位数（分辨率）</strong>决定的，而不是由精度决定。"
  },
  {
    id: "q55", chapter: "ch11", type: "单选题", source: "CHAP-11 DAC0832 & ADC0809",
    question: "当微机系统需要控制两路 DAC0832 同步输出模拟波形时应采用 ____ 方式；ADC0809 转换结束的硬件标志信号是 ____。",
    options: ["单缓冲；START 变低", "双缓冲；EOC 变高", "直通；ALE 变高", "双缓冲；OE 变低"],
    answer: 1,
    explain: "CHAP-11 Slide 66, 68, 78：多路同步输出必须采用 <strong>DAC0832 双缓冲方式</strong>；ADC0809 转换期间 <code>EOC</code> 为低，<strong>转换结束 <code>EOC</code> 变高电平</strong>。"
  },

  // --- CH-12 ---
  {
    id: "q56", chapter: "ch12", type: "计算题", source: "CHAP-12 雨课堂 Slide 36",
    question: "异步串行通信传输 7 位 ASCII 字符 'B'（42H = 1000010B），约定最高位 D7 为奇校验位，则实际发送的 8 位字节为：",
    options: ["42H", "0C2H", "82H", "0B2H"],
    answer: 1,
    explain: "CHAP-12 Slide 36 原题：<code>1000010B</code> 中已有 2 个“1”（偶数），为使整字节含奇数个“1”，奇校验位 <code>D7 = 1</code>，即 <code>1100 0010B = 0C2H</code>！"
  },
  {
    id: "q57", chapter: "ch12", type: "计算题", source: "CHAP-12 例7-1 波特率",
    question: "8051 晶振为 11.0592MHz，UART 工作于方式 1，SMOD=0，要求波特率为 9600 bps，则 T1 方式 2 的初值 TH1 应为：",
    options: ["0E8H", "0F4H", "0FAH", "0FDH"],
    answer: 3,
    explain: "<code>TH1 = 256 - 11059200 / (384 × 9600) = 256 - 3 = 253 = 0FDH</code>（误差 0%）。记忆口诀：1200→E8H，2400→F4H，4800→FAH，9600→FDH。"
  },
  {
    id: "q58", chapter: "ch12", type: "单选题", source: "CHAP-12 多机通信 & RS485",
    question: "关于 RS-232C、RS-485 及 8051 多机通信，下列说法【错误】的是：",
    options: ["RS-232C 采用负逻辑，-12V 表示逻辑 1，+12V 表示逻辑 0", "RS-485 采用差分平衡传输、半双工，最大距离可达 1200m，首末端常并 120Ω 电阻", "8051 多机通信（方式2/3）中，主机发送地址帧时置 TB8=1，发送数据帧时置 TB8=0", "8051 串口方式 1 可以直接使用 SM2 和 TB8 实现多机通信"],
    answer: 3,
    explain: "8051 多机通信必须使用带第 9 位（TB8/RB8）的<strong>方式 2 或方式 3</strong>（11 位帧）；方式 1 是 10 位帧无第 9 数据位，不能实现硬件多机通信。"
  },

  // --- Textbook Extra Chapters (C51 / 数字接口 / 可靠性) ---
  {
    id: "q59", chapter: "ex04", type: "单选题", source: "教材第4章 P116/P119",
    question: "在 Keil C51 编程中，关于 bit/sbit 与存储类型关键字的说法，正确的是：",
    options: ["sbit LED = P1^0 中的 '=' 表示给 LED 赋初始值", "数码管段码表等只读常量数组应使用 code 关键字存放在 ROM 中以节省片内 RAM", "可以声明 bit *ptr 指针和 bit flag[8] 数组", "xdata 空间访问速度比 data 空间快"],
    answer: 1,
    explain: "教材 P116/P119：<code>sbit</code> 中的 <code>=</code> 表示位地址而非初值；C51 禁止 bit 指针和 bit 数组；<code>data</code> 最快、<code>xdata</code> 最慢；常量表用 <code>code</code> 放 ROM 最省 RAM！"
  },
  {
    id: "q60", chapter: "ex11", type: "单选题", source: "教材第11章 P367",
    question: "在 8051 软件可靠性设计中，在未使用的空白 ROM 区布置软件陷阱 NOP / NOP / LJMP ERROR，原因之一是未写入的 ROM 单元默认内容 FFH 会被 CPU 译码为：",
    options: ["NOP 空操作", "MOV R7, A 指令", "LJMP 0000H 复位", "非法停机指令"],
    answer: 1,
    explain: "教材 P367 经典细节：未写入的 ROM 单元默认 <code>FFH</code>，恰是单字节指令 <strong><code>MOV R7, A</code></strong> 的操作码，跑飞程序会一直向下执行直到落入软件陷阱被拉回正轨。"
  }
];

window.REVIEW_DATA.flashcards = [
  // Ch1-2
  { id: "fc01", chapter: "ch01", front: "微型计算机（裸机） vs 微型计算机系统 的核心区别？", back: "<strong>微型计算机</strong> = CPU + 内存储器 + I/O接口 + 三总线（主机硬件裸机）；<br><strong>微机系统</strong> = 微型计算机 + 外围设备 + 电源机架 + 足够软件（系统软件+应用软件）。" },
  { id: "fc02", chapter: "ch02", front: "MCS-51 从存储体系结构与指令集角度分别属于什么架构？", back: "存储体系：<strong>哈佛结构</strong>（ROM 与 RAM 独立编址，非冯·诺依曼结构）；<br>指令集：<strong>CISC（复杂指令集，111条不等长）</strong>。<br>注：ARM 为哈佛结构 + RISC。" },
  { id: "fc03", chapter: "ch02", front: "《微机原理》片间“三总线”指哪三条？板级内部总线多哪一组？", back: "片间三总线：<strong>地址总线 AB、数据总线 DB、控制总线 CB</strong>（不含电源线！）；<br>板级内部总线多一组<strong>电源总线 P</strong>（D/A/C/P 四组）。" },
  { id: "fc04", chapter: "ch02", front: "PC 启动时 BIOS 与 CMOS 分别存在哪里、各起什么作用？", back: "<strong>BIOS</strong> 固化在 <strong>ROM</strong> 中，负责加电自检与自举引导；<br><strong>CMOS</strong> 是可读写 <strong>RAM</strong> 芯片，保存当前硬件配置与启动盘参数。" },

  // Ch3
  { id: "fc05", chapter: "ch03", front: "AT89C51 与 AT89C52 的片内 ROM、RAM、定时器、中断源对比？", back: "<strong>AT89C51</strong>：4KB Flash ROM、128B RAM、2 个定时器、5 个中断源；<br><strong>AT89C52</strong>：容量与资源增强——<strong>8KB Flash ROM、256B RAM、3 个定时器、6 个中断源</strong>。" },
  { id: "fc06", chapter: "ch03", front: "8051 的程序计数器 PC 有几位？能否用指令直接寻址？", back: "PC 为 <strong>16 位</strong>（寻址 64KB ROM：0000H~FFFFH），存放下一条待执行指令地址；<strong>PC 不属于 SFR，不可寻址！</strong>" },
  { id: "fc07", chapter: "ch03", front: "8051 四条控制引脚（RST、ALE、/PSEN、/EA）的核心功能？", back: "• <strong>RST(9)</strong>：≥2机器周期(24振荡周期)高电平复位；<br>• <strong>ALE(30)</strong>：下降沿锁存 P0 低8位地址，非访外存输出 f_osc/6 脉冲；<br>• <strong>/PSEN(29)</strong>：片外 ROM 读选通(低有效)；<br>• <strong>/EA(31)</strong>：=1 先内后外，=0 全片外(8031接地)。" },
  { id: "fc08", chapter: "ch03", front: "P0 口作通用 I/O 口 vs 作扩展总线时，对上拉电阻的要求有何区别？", back: "• 作<strong>通用 I/O</strong>：内部上拉 FET 截止成漏极开路，<strong>必须外接上拉电阻</strong>才能输出高电平；<br>• 作<strong>地址/数据总线</strong>：双 FET 推拉输出，<strong>无需外接上拉电阻</strong>。" },
  { id: "fc09", chapter: "ch03", front: "默背 P3 口全部 8 项第二功能（尤其 P3.6 和 P3.7！）", back: "<code>P3.0 RXD</code>、<code>P3.1 TXD</code>、<code>P3.2 /INT0</code>、<code>P3.3 /INT1</code>、<code>P3.4 T0</code>、<code>P3.5 T1</code>、<strong><code>P3.6 /WR(写)</code></strong>、<strong><code>P3.7 /RD(读)</code></strong>。" },
  { id: "fc10", chapter: "ch03", front: "为什么 P0~P3 准双向口在作输入读引脚前必须先写 1？", back: "因为内部下拉场效应管并接在引脚上；若锁存器为 0 则下拉管导通，会把外部输入高电平拉死成 0 导致误读。先写 1 使下拉管截止呈高阻输入态。" },
  { id: "fc11", chapter: "ch03", front: "8051 复位后 PC、SP、P0~P3、SCON、SBUF 及其他常用 SFR 的初值？", back: "<code>PC = 0000H</code>；<strong><code>SP = 07H</code></strong>；<strong><code>P0~P3 = FFH</code></strong>；<code>SCON = 00H</code>；<code>SBUF = 不定</code>；其余 <code>ACC/B/PSW/DPTR/TCON/TMOD/IE/IP</code> 均为 <code>00H</code>。" },
  { id: "fc12", chapter: "ch03", front: "片内低 128B RAM（00H~7FH）的三大分区及地址范围？", back: "① <code>00H~1FH (32B)</code>：4 组工作寄存器 R0~R7（由 RS1/RS0 选择）；<br>② <code>20H~2FH (16B=128位)</code>：可位寻址区（位址 00H~7FH，兼可字节寻址）；<br>③ <code>30H~7FH (80B)</code>：通用 RAM 与堆栈区。" },
  { id: "fc13", chapter: "ch03", front: "8052 片内高 128B 用户 RAM 与 SFR 地址均为 80H~FFH，如何区分？", back: "靠<strong>寻址方式</strong>区分：<strong>直接寻址</strong>访问 SFR（唯一方式）；<strong>寄存器间接寻址 <code>@R0 / @R1</code></strong> 访问高 128B 用户 RAM。" },
  { id: "fc14", chapter: "ch03", front: "PSW（D0H）的 8 位定义与 OV 溢出判定公式？", back: "D7→D0：<code>Cy, AC, F0, RS1, RS0, OV, —, P</code>。<br>加减溢出 <strong><code>OV = C6 ⊕ C7</code></strong>；乘法 B≠0 置 1；除法 B=0 置 1；<code>P=1</code> 表示 A 中有奇数个 1。" },
  { id: "fc15", chapter: "ch03", front: "8051 堆栈生长方向与 PUSH / POP 执行顺序？为何重设 SP？", back: "向上（高地址）生长：<strong>PUSH 先 SP+1 再存</strong>；<strong>POP 先读再 SP-1</strong>（原数据保留）。复位 <code>SP=07H</code> 从 08H 存起会覆盖工作寄存器 1~3 组与位寻址区，故常设 <code>SP=#5FH</code>（从 60H 起）。" },
  { id: "fc16", chapter: "ch03", front: "时钟周期、状态周期、机器周期、指令周期的倍数关系？", back: "1 状态周期 = 2 时钟周期；<strong>1 机器周期 = 6 状态周期 = 12 时钟周期 = 12/f_osc</strong>；1 指令周期 = 1、2 或 4 个机器周期（12MHz 时 T_M=1μs）。" },

  // Ch4
  { id: "fc17", chapter: "ch04", front: "8051 全指令集 111 条中，仅有的 2 条四周期指令与 3 条变址寻址指令？", back: "• 2 条四周期指令：<strong><code>MUL AB</code>、<code>DIV AB</code></strong>；<br>• 3 条变址寻址指令（全1字节）：<strong><code>MOVC A,@A+DPTR</code>、<code>MOVC A,@A+PC</code>、<code>JMP @A+DPTR</code></strong>。" },
  { id: "fc18", chapter: "ch04", front: "列举 4 类常见非法的 8051 汇编指令（高频改错题）！", back: "① <code>MOV Rn, Rn</code> / <code>MOV @Ri, @Ri</code> / <code>MOV Rn, @Ri</code>；<br>② <code>PUSH A</code> / <code>PUSH R0</code>（须写直接地址 <code>PUSH ACC</code> / <code>PUSH 00H</code>）；<br>③ <code>DEC DPTR</code>（不存在！）；<br>④ <code>SUBB</code> 后跟 <code>DA A</code>（对减法无效）。" },
  { id: "fc19", chapter: "ch04", front: "DA A 十进制调整的规则与三大使用陷阱？", back: "规则：低4位&gt;9 或 AC=1 加 <code>06H</code>；高4位&gt;9 或 Cy=1 加 <code>60H</code>；Cy 只置1不清0。<br>陷阱：① 必须紧跟 <code>ADD/ADDC</code>；② 不能用于减法 <code>SUBB</code>；③ 操作数必须是合法压缩 BCD 码。" },
  { id: "fc20", chapter: "ch04", front: "不可位寻址字节实现“清0 / 置1 / 取反”分别用哪三条逻辑指令？", back: "• 位屏蔽清 0：<strong><code>ANL</code></strong>（清0位与0，保留位与1）；<br>• 指定位置 1：<strong><code>ORL</code></strong>（置1位或1，保留位或0）；<br>• 指定位求反：<strong><code>XRL</code></strong>（求反位异或1，保留位异或0）。" },
  { id: "fc21", chapter: "ch04", front: "CJNE op1, op2, rel 执行后，Cy 标志位如何反映大小关系？", back: "不改变两操作数！不等则跳：<strong><code>op1 ≥ op2</code> 时 <code>Cy = 0</code></strong>；<strong><code>op1 &lt; op2</code> 时 <code>Cy = 1</code></strong>（配合 <code>JC / JNC</code> 实现三分支）。" },
  { id: "fc22", chapter: "ch04", front: "近程查表 MOVC A,@A+PC 的修正偏移量 REL 与相对转移 rel 怎么算？", back: "• <code>REL = TABLE首址 - (MOVC指令地址 + 1)</code>；<br>• <code>rel = 目的地址 - (转移指令首址 + 本指令字节数)</code>（8位补码，-128~+127）。" },

  // Ch5
  { id: "fc23", chapter: "ch05", front: "伪指令 DB、DW、DS、EQU、ORG、END 的核心考点？", back: "均不产生机器码！<code>DB/DW/DS</code> 仅用于 <strong>ROM</strong>（<code>DW</code> 高字节存低地址）；<code>EQU</code> 先定义后用不可改；<code>END</code> 仅表汇编结束（非停机）；<code>NOP</code> 不是伪指令！" },
  { id: "fc24", chapter: "ch05", front: "子程序/中断服务程序保护现场的 3 种方法？", back: "① <strong>堆栈法</strong>（<code>PUSH direct</code> / 逆序 <code>POP direct</code>）；<br>② <strong>切换工作寄存器组</strong>（改 PSW 的 RS1/RS0）；<br>③ <strong>内存单元暂存法</strong>（<code>MOV 30H, R2</code>）。" },
  { id: "fc25", chapter: "ch05", front: "带符号补码数如何快速判别正数、负数和零？", back: "先 <code>JB ACC.7, NEG</code>（最高位 D7=1 即负数），再 <code>JNZ POS</code>（D7=0 且非零即正数），否则为零。" },

  // Ch6
  { id: "fc26", chapter: "ch06", front: "常用 EPROM (2732/2764) 与 SRAM (6116/6264) 的容量和片内地址线根数？", back: "• <code>6116</code> (2K×8)：<strong>11 根</strong> (A0~A10)；<br>• <code>2732</code> (4K×8)：<strong>12 根</strong> (A0~A11)；<br>• <code>2764 / 6264</code> (8K×8)：<strong>13 根</strong> (A0~A12)；<br>• 16K=14根，32K=15根。" },
  { id: "fc27", chapter: "ch06", front: "本课程（CHAP-6/7）计算扩展地址时的“未用地址位取值约定”？", back: "① <strong>存储器芯片 (ROM/RAM)</strong>：未用高 8 位填 <strong><code>0</code></strong>；<br>② <strong>外部 I/O 芯片</strong>：未用高 8 位填 <strong><code>1</code></strong>；<br>③ 未用低 8 位统一填 <strong><code>0</code></strong>。" },
  { id: "fc28", chapter: "ch06", front: "74LS138 3-8 译码器正常工作必须满足哪 3 个使能条件？", back: "<strong><code>G1 = 1</code>、<code>/G2A = 0</code>、<code>/G2B = 0</code></strong>；此时输入 <code>C(高) B A(低)</code> 选中唯一一路 <code>/Y0~/Y7</code> 输出低电平 0。" },
  { id: "fc29", chapter: "ch06", front: "线选法 vs 全译码法（74LS138）的主要优缺点？", back: "• <strong>线选法</strong>：电路简单，但存在<strong>地址映像重叠</strong>，且受高位线数限制；<br>• <strong>全译码法</strong>：地址连续<strong>无重叠</strong>，但可能造成地址空间利用率不高（如 1 字节外设占 8KB 区间）。" },

  // Ch7
  { id: "fc30", chapter: "ch07", front: "MCS-51 采用哪种 I/O 编址方式？与 8086 有何不同？", back: "MCS-51 采用<strong>统一编址（存储器映像编址）</strong>，I/O 与外 RAM 共用 64KB 空间，直接用 <code>MOVX</code> 访问；8086 采用独立编址（专用 <code>IN/OUT</code> 指令）。" },
  { id: "fc31", chapter: "ch07", front: "74LS573 分别作“输入缓冲器”与“输出锁存器”时，LE 和 /OE 怎么接？", back: "• <strong>输入缓冲</strong>：<code>LE</code> 接 <code>+5V</code>（直通），<code>/OE</code> 由片选与 <code>/RD</code> 组合控制；<br>• <strong>输出锁存</strong>：<code>/OE</code> 接地（常输出），<code>LE</code> 由片选与 <code>/WR</code> 组合控制锁存。" },

  // Ch8
  { id: "fc32", chapter: "ch08", front: "按键抖动时间、软件消抖延时与防连击的做法？", back: "触点抖动 <strong>5~10ms</strong>，稳定闭合 &gt;50ms；软件延时 <strong>10~20ms</strong> 消抖；防连击需加入<strong>等待按键释放</strong>（释放后再延时去后沿抖动）。" },
  { id: "fc33", chapter: "ch08", front: "LED 动态扫描显示的周期要求及“消鬼影”三步法？", back: "总扫描周期 <strong>≤ 20ms</strong>（≥50Hz）；消鬼影铁律：<strong>① 先关闭位控（清位码）→ ② 送新段码 → ③ 打开新位控</strong>。使用 ULN2803 驱动共阴位控时因反相须输出高电平选中！" },
  { id: "fc34", chapter: "ch08", front: "矩阵键盘“线路反转法”的两步原理？", back: "① 所有行线输出 0，读列线输入（低4位）；② 反转令所有列线输出 0，读行线输入（高4位）；合成唯一 8 位特征码（无键为 FFH）查表定键值。" },

  // Ch9
  { id: "fc35", chapter: "ch09", front: "默背 8051 五大中断源的入口向量地址与自然优先级顺序！", back: "1. <code>/INT0</code> → <strong><code>0003H</code></strong><br>2. <code>T0</code> → <strong><code>000BH</code></strong><br>3. <code>/INT1</code> → <strong><code>0013H</code></strong><br>4. <code>T1</code> → <strong><code>001BH</code></strong><br>5. <code>串行口 TI/RI</code> → <strong><code>0023H</code></strong>（各间隔 8 字节）。" },
  { id: "fc36", chapter: "ch09", front: "8051 中断响应的 6 个必要条件（后 3 个即受阻条件）？", back: "① 有中断标志=1；② <code>EA=1</code>；③ 分允许位=1；④ <strong>无同级或高级中断在服务</strong>；⑤ <strong>现行指令已执行完</strong>；⑥ <strong>现行指令若是 RETI 或访问 IE/IP，还须再执行完下条指令</strong>。" },
  { id: "fc37", chapter: "ch09", front: "为什么中断返回指令 RETI 绝对不能用子程序返回指令 RET 代替？", back: "虽然两者都能弹出断点 PC，但 <code>RETI</code> 还负责<strong>清除内部不可寻址的优先级标志触发器</strong>；若误用 <code>RET</code>，该级优先级标志永不清零，系统将再也不响应同级或低级中断！" },
  { id: "fc38", chapter: "ch09", front: "中断响应时间最短与最长各是多少机器周期？怎么推出来的？", back: "• <strong>最短 3 周期</strong> = 查询(1) + 硬件自动保护断点长调用(2)；<br>• <strong>最长 8 周期</strong> = 遇 <code>RETI/IE/IP</code>(2) + 下一条最长指令 <code>MUL/DIV</code>(4) + 保护断点(2)。" },

  // Ch10
  { id: "fc39", chapter: "ch10", front: "定时器 T0/T1 四种工作方式的位数及 12MHz 下最大单次定时？", back: "• 方式0：13位 (8192 → 8.192ms)；<br>• <strong>方式1</strong>：16位 (65536 → <strong>65.536ms</strong>，需软件重装)；<br>• <strong>方式2</strong>：8位自动重装 (256 → <strong>256μs</strong>，无重装误差)；<br>• 方式3：T0拆两个8位。" },
  { id: "fc40", chapter: "ch10", front: "如何利用定时器 T0/T1 实现“脉宽测量”与“扩展外部中断”？", back: "• <strong>测脉宽</strong>：置 <code>GATE=1, C/T=0</code>（如 <code>TMOD=#90H</code>），令 <code>TR1=1</code>，硬件仅在 <code>/INT1=1</code> 高电平期间计数；<br>• <strong>扩外中断</strong>：置计数方式 2（<code>TMOD=#06H</code>）且初值 <strong><code>TH0=TL0=0FFH</code></strong>，外部引脚每来 1 个下降沿即溢出中断！" },
  { id: "fc41", chapter: "ch10", front: "什么是 16 位计数器的“飞读”问题？汇编如何解决？", back: "读取 <code>TH0</code> 与 <code>TL0</code> 间隙恰逢 <code>00FFH→0100H</code> 进位，会错读为 <code>0000H</code> 或 <code>01FFH</code>。<br>解决法：读 <code>TH0 → A</code>，读 <code>TL0 → R1</code>，用 <code>CJNE A, TH0, RDT0</code> 确认高字节未变才返回！" },

  // Ch11
  { id: "fc42", chapter: "ch11", front: "辨析 A/D 与 D/A 的“分辨率”、“量化误差”与“转换精度”！", back: "• <strong>分辨率</strong>：仅由位数 <code>n</code> 决定（电压分辨率 <code>LSB=FSR/2^n</code>）；<br>• <strong>量化误差</strong>：理论 <code>±1/2 LSB</code>，由<strong>位数/分辨率</strong>决定，而非精度！<br>• <strong>精度</strong>：实际值与理想值最大偏差，由量化误差+零点/温漂/线性度(DNLE/INLE)共同决定。" },
  { id: "fc43", chapter: "ch11", front: "DAC0832 三种工作方式及双缓冲的应用场景？", back: "① <strong>直通</strong>（全控端常有效，无锁存）；② <strong>单缓冲</strong>（输入寄存器受控，DAC 寄存器直通，单路输出）；③ <strong>双缓冲</strong>（两级均独立受控，专用于<strong>多路 DAC 同步更新输出</strong>）。" },
  { id: "fc44", chapter: "ch11", front: "ADC0809 控制转换的三个核心步骤及对应引脚信号？", back: "① <strong>启动转换</strong>（<code>MOVX @DPTR,A</code> 产生 <code>/WR</code> 驱动 <code>ALE</code> 锁存通道 &amp; <code>START</code> 启动）；<br>② <strong>等待结束</strong>（查询 <code>EOC=1</code> 或反相中断或延时 &gt;120μs）；<br>③ <strong>读取结果</strong>（<code>MOVX A,@DPTR</code> 产生 <code>/RD</code> 驱动 <code>OE</code> 输出数据）。" },

  // Ch12 & Extra
  { id: "fc45", chapter: "ch12", front: "串行异步通信一帧数据的发送顺序？接收端如何抗干扰采样？", back: "顺序：空闲 <code>1</code> → <strong>起始位(0) → 数据位(LSB在前, MSB在后) → 校验位(可选) → 停止位(1)</strong>。<br>8051 以 <strong>16 倍波特率</strong>采样 RXD，取第 <strong>7、8、9</strong> 采样点“三中取二”判决电平。" },
  { id: "fc46", chapter: "ch12", front: "为什么工程串口必用 11.0592MHz 晶振？熟背 1200/2400/4800/9600 的 TH1 初值！", back: "<code>11.0592MHz/384 = 28800</code> 恰好整除标准波特率实现 <strong>0% 误差</strong>（超过 ±2.5% 会错码）。<br>SMOD=0 速背：<code>1200→E8H</code>、<code>2400→F4H</code>、<code>4800→FAH</code>、<code>9600→FDH</code>（SMOD=1 时 FDH 得 19200）。" },
  { id: "fc47", chapter: "ch12", front: "RS-232C 与 RS-485 的电平、距离、抗干扰与组网差异？", back: "• <strong>RS-232C</strong>：单端负逻辑（-12V=1, +12V=0），15m，点对点全双工，配 MAX232；<br>• <strong>RS-485</strong>：差分平衡（+0.2~+2.5V=1, -2.5~-0.2V=0），1200m，强抗共模干扰，一主多从半双工，配 MAX485 + 首末 <strong>120Ω</strong> 电阻。" },
  { id: "fc48", chapter: "ex10", front: "脉冲高频测频法 vs 低频测周法适用范围？C51 的 bit 与 sbit 有何区别？", back: "• <strong>测频法</strong>误差 <code>±1/N</code> 适合<strong>高频</strong>，<strong>测周法</strong>适合<strong>低频</strong>；<br>• C51 中 <code>bit</code> 在片内 RAM 位区（<code>=</code> 表初值），<code>sbit</code> 在 SFR 位区（<code>=</code> 表位地址）。" }
];
