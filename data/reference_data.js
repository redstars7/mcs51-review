/* ==========================================================================
   速查手册数据 (reference_data.js)
   包含：MCS-51 核心指令速查表、21个 SFR 与复位初值、中断向量、P3第二功能、12条必背公式
   ========================================================================== */

window.REVIEW_DATA.instructions = [
  // 数据传送类 (29条精选高频)
  { mnem: "MOV A, Rn / direct / @Ri / #data", cat: "数据传送", cost: "1~2B / 1T", flags: "仅影响 P", desc: "片内 RAM / 寄存器 / 立即数送累加器 A。直接寻址可访问 SFR。" },
  { mnem: "MOV direct, A / Rn / direct2 / @Ri / #data", cat: "数据传送", cost: "2~3B / 1~2T", flags: "不影响", desc: "写片内 RAM 或 SFR。注意 <code>MOV Rn, Rn</code> 与 <code>MOV @Ri, @Ri</code> 均非法！" },
  { mnem: "MOV DPTR, #data16", cat: "数据传送", cost: "3B / 2T", flags: "不影响", desc: "16位立即数装入数据指针 DPTR（高8位→DPH，低8位→DPL）。" },
  { mnem: "MOVX A, @DPTR  /  MOVX @DPTR, A", cat: "数据传送", cost: "1B / 2T", flags: "读入影响 P", desc: "读写 64KB <strong>外部 RAM 或统一编址扩展 I/O 口</strong>，必须经累加器 A，触发 /RD 或 /WR。" },
  { mnem: "MOVX A, @Ri  /  MOVX @Ri, A", cat: "数据传送", cost: "1B / 2T", flags: "读入影响 P", desc: "用 R0/R1 寻址外部 RAM 低 256B（配合 P2 输出高8位地址可访问任意页，如例3-24）。" },
  { mnem: "MOVC A, @A+DPTR", cat: "数据传送", cost: "1B / 2T", flags: "仅影响 P", desc: "<strong>远程查表</strong>（64KB ROM 任意处），变址寻址，触发 /PSEN（片外ROM时）。" },
  { mnem: "MOVC A, @A+PC", cat: "数据传送", cost: "1B / 2T", flags: "仅影响 P", desc: "<strong>近程查表</strong>：先 <code>PC←PC+1</code> 再取 <code>((A)+(PC))</code>！须加修正值 <code>REL = 表首址-(MOVC址+1)</code>。" },
  { mnem: "PUSH direct", cat: "数据传送", cost: "2B / 2T", flags: "不影响", desc: "进栈：<strong>先 SP+1，后写入</strong>。只能直接寻址！压 A 须写 <code>PUSH ACC</code>，压 R0 写 <code>PUSH 00H</code>。" },
  { mnem: "POP direct", cat: "数据传送", cost: "2B / 2T", flags: "POP ACC影响P", desc: "出栈：<strong>先读出，后 SP-1</strong>（原单元数据不删除）。与 PUSH 严格反序（FILO）。" },
  { mnem: "XCH A, Rn / direct / @Ri", cat: "数据传送", cost: "1~2B / 1T", flags: "仅影响 P", desc: "累加器 A 与源操作数整字节互换。" },
  { mnem: "XCHD A, @Ri", cat: "数据传送", cost: "1B / 1T", flags: "仅影响 P", desc: "仅交换 A 与 <code>(@Ri)</code> 的<strong>低 4 位（低半字节）</strong>，高 4 位不变！" },
  { mnem: "SWAP A", cat: "数据传送", cost: "1B / 1T", flags: "不影响", desc: "累加器 A 的高 4 位与低 4 位互换（常用于 BCD 拆字、HEX 转 ASCII）。" },

  // 算术运算类 (24条精选高频)
  { mnem: "ADD A, Rn / direct / @Ri / #data", cat: "算术运算", cost: "1~2B / 1T", flags: "Cy, AC, OV, P", desc: "不带进位加法。无符号溢出看 <code>Cy</code>，带符号溢出看 <code>OV = C6⊕C7</code>。" },
  { mnem: "ADDC A, Rn / direct / @Ri / #data", cat: "算术运算", cost: "1~2B / 1T", flags: "Cy, AC, OV, P", desc: "带进位加法 <code>A ← A + src + Cy</code>，用于多字节加法高位字节运算。" },
  { mnem: "SUBB A, Rn / direct / @Ri / #data", cat: "算术运算", cost: "1~2B / 1T", flags: "Cy, AC, OV, P", desc: "带借位减法 <code>A ← A - src - Cy</code>。8051 无不带借位减法，减前通常先 <strong><code>CLR C</code></strong>！" },
  { mnem: "INC A / Rn / direct / @Ri", cat: "算术运算", cost: "1~2B / 1T", flags: "仅 INC A 影响 P", desc: "加 1 指令。<strong>绝不影响 Cy、AC、OV！</strong>" },
  { mnem: "INC DPTR", cat: "算术运算", cost: "1B / 2T", flags: "不影响", desc: "16 位 DPTR 加 1。注意 8051 <strong>没有 <code>DEC DPTR</code> 指令！</strong>" },
  { mnem: "DEC A / Rn / direct / @Ri", cat: "算术运算", cost: "1~2B / 1T", flags: "仅 DEC A 影响 P", desc: "减 1 指令。<strong>绝不影响 Cy、AC、OV！</strong>" },
  { mnem: "MUL AB", cat: "算术运算", cost: "1B / 4T", flags: "Cy=0, OV, P", desc: "无符号 8×8 乘法（4周期）：积高 8 位存 <code>B</code>，低 8 位存 <code>A</code>；<code>B≠0</code> 时 <code>OV=1</code>，<code>Cy</code> 恒清 0。" },
  { mnem: "DIV AB", cat: "算术运算", cost: "1B / 4T", flags: "Cy=0, OV, P", desc: "无符号 8÷8 除法（4周期）：商存 <code>A</code>，余数存 <code>B</code>；除数 <code>B=0</code> 时 <code>OV=1</code>，<code>Cy</code> 恒清 0。" },
  { mnem: "DA A", cat: "算术运算", cost: "1B / 1T", flags: "Cy(只置1不清0), P", desc: "<strong>仅跟在 ADD/ADDC 之后</strong>修正压缩 BCD 码（对 SUBB 无效！）。低4位&gt;9或AC=1加06H；高4位&gt;9或C=1加60H。" },

  // 逻辑运算类 (24条精选高频)
  { mnem: "ANL A, src  /  ANL direct, A/#data", cat: "逻辑运算", cost: "1~3B / 1~2T", flags: "目的为A影响P", desc: "按位与：用于<strong>位屏蔽/清 0</strong>（保留位与 1，清零位与 0，如 <code>ANL A,#0FH</code>）。" },
  { mnem: "ORL A, src  /  ORL direct, A/#data", cat: "逻辑运算", cost: "1~3B / 1~2T", flags: "目的为A影响P", desc: "按位或：用于<strong>指定位置 1</strong>（如 <code>ORL P1,#0F0H</code> 令高 4 位置 1）。" },
  { mnem: "XRL A, src  /  XRL direct, A/#data", cat: "逻辑运算", cost: "1~3B / 1~2T", flags: "目的为A影响P", desc: "按位异或：用于<strong>指定位求反</strong>（异或 1 取反，异或 0 保持）。" },
  { mnem: "CLR A  /  CPL A", cat: "逻辑运算", cost: "1B / 1T", flags: "影响 P", desc: "<code>CLR A</code> 清零 A（唯一字节清零指令）；<code>CPL A</code> 对 A 按位取反。" },
  { mnem: "RL A  /  RR A", cat: "逻辑运算", cost: "1B / 1T", flags: "不影响", desc: "8 位不带进位循环左移 / 右移（常用于动态数码管位控码移位）。" },
  { mnem: "RLC A  /  RRC A", cat: "逻辑运算", cost: "1B / 1T", flags: "Cy, P", desc: "9 位带进位 Cy 循环左移 / 右移（用于多字节移位乘2/除2、逐位检测键值）。" },

  // 控制转移类 (17条全覆盖)
  { mnem: "LJMP addr16", cat: "控制转移", cost: "3B / 2T", flags: "不影响", desc: "长转移，64KB ROM 全空间任意跳转（中断入口常用）。" },
  { mnem: "AJMP addr11", cat: "控制转移", cost: "2B / 2T", flags: "不影响", desc: "绝对转移，仅在当前 2KB ROM 页内跳转（替换 PC 低 11 位）。" },
  { mnem: "SJMP rel", cat: "控制转移", cost: "2B / 2T", flags: "不影响", desc: "短转移，相对下条指令首址偏移 <code>-128 ~ +127</code>；<code>SJMP $</code> 机器码 <code>80 FE</code>（原地踏步）。" },
  { mnem: "JMP @A+DPTR", cat: "控制转移", cost: "1B / 2T", flags: "不影响", desc: "间接散转（多分支查表跳转），配合 <code>LJMP</code> 散转表时须先 <code>A × 3</code>。" },
  { mnem: "JZ rel  /  JNZ rel", cat: "控制转移", cost: "2B / 2T", flags: "不影响", desc: "判累加器 A 为 0 / 非 0 转移（不改变 A 内容）。" },
  { mnem: "CJNE op1, op2, rel", cat: "控制转移", cost: "3B / 2T", flags: "仅影响 Cy", desc: "比较不等则转（不改两操作数）：<strong>op1 ≥ op2 则 Cy=0；op1 &lt; op2 则 Cy=1</strong>。" },
  { mnem: "DJNZ Rn/direct, rel", cat: "控制转移", cost: "2~3B / 2T", flags: "不影响", desc: "减 1 非 0 转移（计数循环神器）。初值为 <code>00H</code> 时共循环 <strong>256 次</strong>！" },
  { mnem: "LCALL addr16  /  ACALL addr11", cat: "控制转移", cost: "3B或2B / 2T", flags: "不影响", desc: "子程序调用：先将断点（PC+3 或 PC+2）压栈（<strong>先压 PCL 后压 PCH</strong>），再装入子程序首址。" },
  { mnem: "RET", cat: "控制转移", cost: "1B / 2T", flags: "不影响", desc: "子程序返回：先弹 PCH、后弹 PCL（SP-2）。<strong>绝不可用于中断返回！</strong>" },
  { mnem: "RETI", cat: "控制转移", cost: "1B / 2T", flags: "不影响", desc: "中断返回：除弹出 PC 外，还<strong>清除内部优先级状态触发器</strong>。绝不可与 RET 互换！" },
  { mnem: "NOP", cat: "控制转移", cost: "1B / 1T", flags: "不影响", desc: "空操作指令（是可执行指令，<strong>非伪指令！</strong>），常用于微秒级延时与软件陷阱。" },

  // 位操作类 (17条全覆盖)
  { mnem: "MOV C, bit  /  MOV bit, C", cat: "位操作", cost: "2B / 1~2T", flags: "MOV C,bit影响Cy", desc: "位传送指令，布尔处理器以 Cy (C) 为位累加器。" },
  { mnem: "CLR C / bit  |  SETB C / bit  |  CPL C / bit", cat: "位操作", cost: "1~2B / 1T", flags: "操作C时影响Cy", desc: "位清 0 / 位置 1 / 位取反。注意 <code>CLR 30H</code> 清的是 26H.0 位而非 30H 字节！" },
  { mnem: "ANL C, bit / /bit  |  ORL C, bit / /bit", cat: "位操作", cost: "2B / 2T", flags: "影响 Cy", desc: "位逻辑与/或。<code>/bit</code> 表示先取反再参与运算，<strong>不改变原位值</strong>！" },
  { mnem: "JC rel  /  JNC rel", cat: "位操作", cost: "2B / 2T", flags: "不影响", desc: "Cy=1 跳转 / Cy=0 跳转（常紧跟 CJNE 或 SUBB 做无符号大小分支）。" },
  { mnem: "JB bit, rel  /  JNB bit, rel", cat: "位操作", cost: "3B / 2T", flags: "不影响", desc: "指定位为 1 / 为 0 转移（常用于查 <code>TF1/TI/RI/EOC/ACC.7</code>）。" },
  { mnem: "JBC bit, rel", cat: "位操作", cost: "3B / 2T", flags: "不影响", desc: "指定位为 1 则转移<strong>并同时将该位自动清 0</strong>！" }
];

window.REVIEW_DATA.sfrs = [
  { sym: "P0", name: "P0 口锁存器", addr: "80H", bitAddr: true, reset: "FFH", desc: "漏极开路；普通 I/O 需外接上拉电阻；总线扩展时分时复用 A0~A7 与 D0~D7（无需上拉）。" },
  { sym: "SP", name: "堆栈指针", addr: "81H", bitAddr: false, reset: "07H", desc: "指向片内 RAM 栈顶；进栈先 SP+1 后存；程序开头常重设为 <code>#5FH</code> 或 <code>#60H</code>。" },
  { sym: "DPL / DPH", name: "数据指针 DPTR", addr: "82H / 83H", bitAddr: false, reset: "00H / 00H", desc: "16 位地址指针，用于外 RAM <code>MOVX @DPTR</code>、ROM 查表 <code>MOVC</code> 与散转 <code>JMP @A+DPTR</code>。" },
  { sym: "PCON", name: "电源控制寄存器", addr: "87H*", bitAddr: false, reset: "0xxxxxxxB", desc: "D7=<code>SMOD</code>(串口波特率加倍)，D1=<code>PD</code>(掉电)，D0=<code>IDL</code>(空闲)。(*第3章PPT表误印97H，实为87H)" },
  { sym: "TCON", name: "定时器/外中断控制", addr: "88H", bitAddr: true, reset: "00H", desc: "<code>TF1 TR1 TF0 TR0 IE1 IT1 IE0 IT0</code>；高4位控定时器，低4位控外中断。" },
  { sym: "TMOD", name: "定时器方式寄存器", addr: "89H", bitAddr: false, reset: "00H", desc: "高4位T1、低4位T0：<code>GATE C/T M1 M0</code>；<strong>不可位寻址！</strong>" },
  { sym: "TL0 / TH0", name: "T0 计数初值高低字节", addr: "8AH / 8CH", bitAddr: false, reset: "00H / 00H", desc: "定时器/计数器 0 计数单元（方式2中 TH0 存自动重装初值）。" },
  { sym: "TL1 / TH1", name: "T1 计数初值高低字节", addr: "8BH / 8DH", bitAddr: false, reset: "00H / 00H", desc: "定时器/计数器 1 计数单元（串口波特率发生器使用 TH1 重装）。" },
  { sym: "P1", name: "P1 口锁存器", addr: "90H", bitAddr: true, reset: "FFH", desc: "带内部上拉电阻的纯通用准双向 I/O 口（输入前须先写 1）。" },
  { sym: "SCON", name: "串行口控制寄存器", addr: "98H", bitAddr: true, reset: "00H*", desc: "<code>SM0 SM1 SM2 REN TB8 RB8 TI RI</code>；TI/RI 必须软件清 0。(*PPT表曾与SBUF印反)" },
  { sym: "SBUF", name: "串行数据缓冲器", addr: "99H", bitAddr: false, reset: "不定*", desc: "发送(只写)与接收(只读)物理独立、共用 99H 地址。" },
  { sym: "P2", name: "P2 口锁存器", addr: "A0H", bitAddr: true, reset: "FFH", desc: "带内部上拉；总线扩展时输出高 8 位地址总线 A8~A15。" },
  { sym: "IE", name: "中断允许寄存器", addr: "A8H", bitAddr: true, reset: "00H", desc: "<code>EA - - ES ET1 EX1 ET0 EX0</code>；总开关 EA + 五源分允许。" },
  { sym: "P3", name: "P3 口锁存器(双功能)", addr: "B0H", bitAddr: true, reset: "FFH", desc: "兼具串口、外中断、定时器外部脉冲、外部读写控制 8 项第二功能。" },
  { sym: "IP", name: "中断优先级寄存器", addr: "B8H", bitAddr: true, reset: "00H", desc: "<code>- - - PS PT1 PX1 PT0 PX0</code>；1=高优先级，0=低优先级。" },
  { sym: "PSW", name: "程序状态字", addr: "D0H", bitAddr: true, reset: "00H", desc: "<code>Cy AC F0 RS1 RS0 OV - P</code>；进位、半进位、寄存器组、溢出、奇偶标志。" },
  { sym: "ACC (A)", name: "累加器", addr: "E0H", bitAddr: true, reset: "00H", desc: "最核心 8 位运算寄存器；直接寻址/PUSH 时须写 <code>ACC</code>。" },
  { sym: "B", name: "B 寄存器", addr: "F0H", bitAddr: true, reset: "00H", desc: "专配 <code>MUL AB</code>（存积高字节）和 <code>DIV AB</code>（存除数/余数）。" }
];

window.REVIEW_DATA.interruptVectors = [
  { order: "1 (最高)", source: "外部中断 0 (/INT0, P3.2)", vector: "0003H", ie: "EX0 (IE.0)", ip: "PX0 (IP.0)", clear: "IE0：下降沿硬件自动清 0；低电平需引脚恢复高电平" },
  { order: "2", source: "定时器/计数器 0 (T0)", vector: "000BH", ie: "ET0 (IE.1)", ip: "PT0 (IP.1)", clear: "TF0：中断方式硬件自动清 0；查询方式软件清 0" },
  { order: "3", source: "外部中断 1 (/INT1, P3.3)", vector: "0013H", ie: "EX1 (IE.2)", ip: "PX1 (IP.2)", clear: "IE1：下降沿硬件自动清 0；低电平需引脚恢复高电平" },
  { order: "4", source: "定时器/计数器 1 (T1)", vector: "001BH", ie: "ET1 (IE.3)", ip: "PT1 (IP.3)", clear: "TF1：中断方式硬件自动清 0；查询方式软件清 0" },
  { order: "5 (最低)", source: "串行口中断 (TX / RX)", vector: "0023H", ie: "ES (IE.4)", ip: "PS (IP.4)", clear: "TI / RI：无论中断还是查询，均必须软件清 0！" }
];

window.REVIEW_DATA.p3AltFunctions = [
  { pin: "P3.0 (Pin10)", alt: "RXD", desc: "串行口数据接收端（方式0亦作数据收发端）", chap: "第12章 串口" },
  { pin: "P3.1 (Pin11)", alt: "TXD", desc: "串行口数据发送端（方式0输出移位时钟）", chap: "第12章 串口" },
  { pin: "P3.2 (Pin12)", alt: "/INT0", desc: "外部中断 0 请求输入（低电平或下降沿有效）", chap: "第9章 中断" },
  { pin: "P3.3 (Pin13)", alt: "/INT1", desc: "外部中断 1 请求输入（及 T1 门控测脉宽输入）", chap: "第9/10章" },
  { pin: "P3.4 (Pin14)", alt: "T0", desc: "定时器/计数器 0 外部脉冲计数输入（下降沿有效）", chap: "第10章 定时" },
  { pin: "P3.5 (Pin15)", alt: "T1", desc: "定时器/计数器 1 外部脉冲计数输入（下降沿有效）", chap: "第10章 定时" },
  { pin: "P3.6 (Pin16)", alt: "/WR", desc: "外部数据存储器 / 扩展 I/O 写选通信号（低有效）", chap: "第6/7章 扩展" },
  { pin: "P3.7 (Pin17)", alt: "/RD", desc: "外部数据存储器 / 扩展 I/O 读选通信号（低有效）", chap: "第6/7章 扩展" }
];

window.REVIEW_DATA.formulas = [
  { chap: "CH-03 时序", title: "机器周期与时钟/状态周期", expr: "T_osc = 1/f_osc ； S = 2·T_osc ； T_M = 6·S = 12/f_osc", note: "12MHz 时 T_M = 1μs；6MHz 时 T_M = 2μs；复位需 ≥ 2 T_M（24 振荡周期）高电平。" },
  { chap: "CH-03 PSW", title: "带符号溢出标志 OV 判定", expr: "OV = C6 ⊕ C7  （两正得负 / 两负得正时 OV=1）", note: "无符号加法看 Cy，带符号加法看 OV；奇偶标志 P：A 中 1 的个数为奇则 P=1，为偶则 P=0。" },
  { chap: "CH-03 位址", title: "片内 RAM 位寻址区转换 (20H~2FH)", expr: "位地址 (00H~7FH) = (字节地址 - 20H) × 8 + 位号(0~7)", note: "例：位地址 30H = 48 = 6×8 + 0 → 对应 26H 单元的 D0 位。" },
  { chap: "CH-04 指令", title: "相对转移偏移量 rel & 近程查表 REL", expr: "rel = 目的地址 - (本指令首址 + 字节数)  ；  REL = 表首址 - (MOVC址 + 1)", note: "rel 为 8 位带符号补码（-128 ~ +127）；<code>SJMP $</code> 对应 <code>rel = -2 = FEH</code>。" },
  { chap: "CH-06 扩展", title: "存储器容量 & 未用地址位课程约定", expr: "单元数 = 2^p ； 存储器未用高8位填0，I/O未用高8位填1，低8位填0", note: "2K=11线(6116)，4K=12线(2732)，8K=13线(2764/6264)，16K=14线，32K=15线。" },
  { chap: "CH-09 中断", title: "中断响应时间范围", expr: "最短 3 个机器周期 (1+2)  ≤  t_resp  ≤  最长 8 个机器周期 (2+4+2)", note: "遇 RETI/IE/IP (2T) + 下一条 MUL/DIV (4T) + 硬件保护断点 (2T) = 8T。" },
  { chap: "CH-10 定时", title: "定时器/计数器初值公式", expr: "X = 2^L - N = 2^L - (t · f_osc / 12)", note: "方式0：L=13(8192)；方式1：L=16(65536)；方式2：L=8(256)。外部最高计数频率 f_max = f_osc / 24。" },
  { chap: "CH-11 模拟", title: "A/D 与 D/A 分辨率及量化误差", expr: "LSB = FSR / 2^n  ；  理想量化误差 = ± (1/2) LSB = ± FSR / 2^(n+1)", note: "T 型 R-2R 经运放输出 V_o = -V_REF · (D / 2^n)；分辨率与量化误差均由位数 n 决定。" },
  { chap: "CH-12 串口", title: "UART 方式 1/3 波特率公式 (T1 方式 2)", expr: "Baud = (2^SMOD / 32) × [f_osc / (12 × (256 - TH1))]", note: "11.0592MHz、SMOD=0：1200→E8H，2400→F4H，4800→FAH，9600→FDH（误差 0%，允许上限 ±2.5%）。" },
  { chap: "CH-12 校验", title: "8051 方式 2/3 奇偶校验位 TB8", expr: "偶校验：TB8 = P (PSW.0)  ；  奇校验：TB8 = /P", note: "因 P=1 表示 A 中有奇数个 1，故 A 与 P 合计恒为偶数个 1。" },
  { chap: "BK-10 测频", title: "高频测频法相对误差", expr: "Δ = ± 1 / N   （N = f_x · T）", note: "高频用测频法，低频用测周法；步进电机步距角 θ = 360° / (m · Z_r · k)。" },
  { chap: "BK-11 可靠", title: "软件陷阱防 PC 跑飞模板", expr: "NOP / NOP / LJMP ERROR  （空白 ROM=FFH 对应 MOV R7, A）", note: "两条 NOP 拆解 3 字节指令操作数错位，安全滑入 LJMP 恢复系统运行。" }
];
