/* ==========================================================================
   教材配套拓展章节（书本第 4、10、11、12 章及附录 6 系统设计题）
   ========================================================================== */
window.REVIEW_DATA.registerChapters([
  {
    id: "ex04",
    shortCode: "BK-04",
    shortTitle: "C51 语言与程序设计",
    title: "教材第4章 8051 的 C51 语言与程序设计",
    track: "book_extra",
    priority: 2,
    pptRef: "教材自学/实验核心（无独立PPT）",
    bookRef: "教材第4章 (P110~140)",
    summary: "掌握 Keil C51 相比标准 C 扩展的硬件数据类型（bit/sbit/sfr/sfr16）、6 种存储器类型与 3 种存储模式（SMALL/COMPACT/LARGE）、数组放 code 区省 RAM 技巧及 C51 中断函数写法。",
    tags: ["bit/sbit/sfr", "data/xdata/code", "SMALL/LARGE", "interrupt函数"],
    sections: [
      {
        title: "C51 扩展数据类型与位定义陷阱（教材 表4-2, P116）",
        tables: [
          {
            caption: "C51 扩展的 4 种硬件专用数据类型",
            headers: ["类型", "宽度", "寻址空间", "典型声明与考试必背注意点"],
            rows: [
              ["<code>bit</code>", "1 位", "片内 RAM 位寻址区 (<code>20H~2FH</code>)", "<code>bit flag = 0;</code> — <strong><code>=</code> 表示初始值</strong>！不能声明 bit 指针或 bit 数组！"],
              ["<code>sbit</code>", "1 位", "可位寻址的 <strong>SFR</strong> 空间", "<code>sbit LED = P1^0;</code> / <code>sbit INT0 = P3^2;</code> — <strong><code>=</code> 表示位地址而非初值！</strong>"],
              ["<code>sfr</code>", "8 位", "SFR 空间 (<code>80H~FFH</code>)", "<code>sfr P0 = 0x80;</code>（定义 8 位特殊功能寄存器地址）"],
              ["<code>sfr16</code>", "16 位", "连续 2 字节 SFR", "<code>sfr16 DPTR = 0x82;</code>（低字节地址在前）"]
            ]
          }
        ],
        traps: [
          "<strong>教材 P116 灰框重点提示</strong>：在 <code>bit</code> 变量声明中，<code>=</code> 表示<strong>初始值</strong>（0或1）；而在 <code>sbit</code> 声明中，<code>=</code> 表示该位变量绑定的<strong>SFR 硬件位地址</strong>！"
        ]
      },
      {
        title: "存储器类型、3 种存储模式与 C51 中断函数（教材 P119）",
        tables: [
          {
            caption: "C51 存储器类型与 3 种默认存储模式对照",
            headers: ["关键字 / 模式", "对应物理存储空间", "访问速度与工程用法"],
            rows: [
              ["<code>data</code> / <strong>SMALL</strong>", "片内 RAM 低 128B（直接寻址）", "<strong>速度最快</strong>，空间紧缺；放高频局部变量/循环计数器"],
              ["<code>idata</code>", "片内 RAM 全 256B（<code>@Ri</code> 间址）", "速度较快，可访问 8052 高 128B RAM"],
              ["<code>bdata</code>", "片内 RAM 位寻址区 (<code>20H~2FH</code>)", "支持既按字节又按位访问的标志变量"],
              ["<code>pdata</code> / <strong>COMPACT</strong>", "外部 RAM 的一页 256B（P2定页，<code>@Ri</code>）", "速度与空间折中方案"],
              ["<code>xdata</code> / <strong>LARGE</strong>", "外部 RAM 全部 64KB（<code>@DPTR</code>）", "空间最大、速度最慢，放大缓冲区或低频数组"],
              ["<code>code</code>", "程序存储器 ROM（64KB，<code>MOVC</code>）", "<strong>只读！</strong>数码管段码表、字模表、常数表必须加 <code>code</code> 省出宝贵 RAM！"]
            ]
          }
        ],
        codeExamples: [
          {
            title: "C51 变量、code 段码表与中断函数标准写法",
            code: `#include <reg51.h>
sbit LED = P1^0;
bit  key_flag = 0;
unsigned char code SEG_TAB[] = {0x3F, 0x06, 0x5B, 0x4F, 0x66}; // 存 ROM 不占 RAM
unsigned int xdata buf[64];                                    // 存外部 64KB RAM

// interrupt n: 0=INT0, 1=T0, 2=INT1, 3=T1, 4=UART
void timer0_isr(void) interrupt 1 using 1 {
    TH0 = 0x3C;
    TL0 = 0xB0;       // 12MHz 方式1 重装 50ms
    LED = !LED;
}`,
            explain: "C51 编译器对 <code>interrupt n</code> 函数自动生成中断向量跳转、自动现场保护/恢复，并自动使用 <code>RETI</code> 返回。"
          }
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材4-3：用 C51 定义：(1)内RAM直接寻址无符号字符 a；(2)内RAM无符号字符 key_buf；(3)RAM位变量 flag；(4)外RAM整型 x。",
        a: "(1) <code>unsigned char data a;</code><br>(2) <code>unsigned char idata key_buf;</code>（或 <code>data</code>）<br>(3) <code>bit flag;</code><br>(4) <code>int xdata x;</code>"
      },
      {
        q: "教材4-4：设 unsigned char a=5, b=4, c=8，求 (1)(a+b>c)&&(b==c)、(2)(a||b)&&(b-4)、(3)(a>b)&&(c) 的值。",
        a: "(1) <code>(9&gt;8)&amp;&amp;(4==8)</code> = <code>1 &amp;&amp; 0</code> = <strong><code>0</code></strong>；<br>(2) <code>(1)&amp;&amp;(0)</code> = <strong><code>0</code></strong>；<br>(3) <code>(1)&amp;&amp;(8)</code> = <strong><code>1</code></strong>（逻辑运算非零即真，结果为 1）。"
      }
    ]
  },

  {
    id: "ex10",
    shortCode: "BK-10",
    shortTitle: "数字接口与脉冲测量",
    title: "教材第10章 数字接口技术",
    track: "book_extra",
    priority: 1,
    pptRef: "教材拓展章节",
    bookRef: "教材第10章 (P321~347)",
    summary: "掌握光电隔离（6N137）与磁耦隔离（ADuM1201）、3.3V/5V 电平转换（74LVX3245）、高频测频法（Δ=±1/N）与低频测周法的误差互补、功率驱动（继电器/H桥PWM/步进电机）及 PID 闭环控制原理。",
    tags: ["光电/磁耦隔离", "74LVX3245", "测频法vs测周法", "H桥PWM", "PID控制"],
    sections: [
      {
        title: "隔离、电平转换与脉冲频率/周期测量",
        points: [
          "<strong>电气隔离技术（教材 P331）</strong>：① <strong>光电隔离</strong>（如 <code>TLP521</code>、高速 <code>6N137</code>，隔离地环路干扰，工作电流约 10mA+）；② <strong>磁耦隔离</strong>（如 <code>ADuM1201</code>，单芯片双向隔离，功耗极低仅 0.8mA，常用于 CAN/485 总线隔离）。",
          "<strong>双向电平转换</strong>：3.3V 系统与 5V（AT89C51）互连可采用专用双向芯片 <code>74LVX3245</code>（<code>/OE</code> 使能，<code>T/R</code> 控传输方向）。",
          "<strong>脉冲测量两大互补方法（教材 P336，常考大题！）</strong>：<br>• <strong>高频测频法</strong>：T0 定标准闸门时间 <code>T</code>（如 1s），T1 计外部脉冲数 <code>N</code>，<code>f = N / T</code>。因 ±1 计数误差，相对误差 <strong><code>Δ = ±1 / N</code></strong>（频率越高 N 越大，误差越小，<strong>适合高频</strong>）。<br>• <strong>低频测周法</strong>：利用 <code>/INT0</code> 或 <code>GATE=1</code> 测 1 个（或 m 个）待测信号周期内填入的高频机器周期脉冲数 <code>M</code>，频率越低 M 越大误差越小，<strong>适合低频</strong>！宽范围测频（如 10Hz~100kHz）应以中界频率分界自动切换两法。"
        ],
        formulas: [
          {
            title: "测频法相对误差 & 步进电机步距角公式",
            expr: "测频误差 Δ = ± 1/N   |   步进电机步距角 θ = 360° / (m · Z_r · k)",
            note: "步进电机参数：<code>m</code>=相数，<code>Z_r</code>=转子齿数，<code>k</code>=通电拍数系数（单拍/双拍 k=1，单双拍/半步 k=2）。例：教材 10-10 题四相转子 180 齿，单/双 4 拍步距角 <code>360°/(4×180×1)=0.5°</code>，单双 8 拍为 <code>0.25°</code>。"
          }
        ]
      },
      {
        title: "功率驱动与 PID 闭环控制",
        points: [
          "<strong>功率驱动</strong>：三极管/达林顿管（如 <code>ULN2003/2803</code>）、继电器（感性负载线圈两端<strong>必须反向并联续流二极管</strong>吸收关断反电动势！）、晶闸管/SSR；直流电机正反转调速用 <strong>H 桥电路 + PWM</strong>（核心注意点：<strong>严禁同侧上下桥臂同时导通导致电源短路直通</strong>，须设死区时间）。",
          "<strong>PID 三项调节作用</strong>：<strong>P（比例）</strong>快速响应减小偏差但存在静差；<strong>I（积分）</strong>累加历史偏差彻底<strong>消除稳态静差</strong>；<strong>D（微分）</strong>预测偏差变化趋势、<strong>抑制超调并改善动态响应</strong>。"
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材10-4 & 10-5：脉冲测量有哪两种方法？宽频率范围如何保证全量程精度？",
        a: "① <strong>测频法</strong>（固定时间 T 计脉冲数 N，相对误差 ±1/N，高频准低频差）；② <strong>测周法</strong>（测单周期内基准时钟脉冲数 M，相对误差 ±1/M，低频准高频差）。宽范围测量时设定中界频率 <code>f_0 = √(f_clk / T)</code>：高于 <code>f_0</code> 用测频法，低于 <code>f_0</code> 用测周法（或采用等精度多周期同步测频法）。"
      }
    ]
  },

  {
    id: "ex11",
    shortCode: "BK-11",
    shortTitle: "微机系统可靠性设计",
    title: "教材第11章 微控制器系统的可靠性设计",
    track: "book_extra",
    priority: 1,
    pptRef: "教材拓展章节",
    bookRef: "教材第11章 (P348~368)",
    summary: "掌握干扰引入三途径、硬件可靠性原则（降额、CMOS未用输入不得悬空、电源去耦与接地）与软件抗干扰核心绝招（输入多数表决、输出重复刷新、软件陷阱 NOP+NOP+LJMP、看门狗 WDT 与常用数字滤波算法）。",
    tags: ["干扰三途径", "硬件抗干扰", "软件陷阱", "看门狗WDT", "数字滤波"],
    sections: [
      {
        title: "干扰来源与硬件可靠性设计（教材 P360）",
        points: [
          "<strong>干扰引入 3 条主要途径</strong>：① <strong>供电电源</strong>（最主要）；② <strong>输入/输出通道</strong>；③ <strong>空间电磁辐射</strong>。",
          "<strong>硬件抗干扰核心措施</strong>：① <strong>降额设计</strong>（低于额定电压/温度/电流使用，大幅降失效率）；② <strong>CMOS 集成电路所有未连接输入端不得悬空</strong>（须接地或接电源，防静电感应乱翻转）；③ 电源去耦滤波（每芯片 VCC-GND 间并 <code>0.1μF</code> 高频瓷片电容）；④ 合理接地（数字地与模拟地单点共地）；⑤ 隔离与屏蔽。"
        ]
      },
      {
        title: "软件可靠性设计：软件陷阱、看门狗与数字滤波（教材 P367）",
        points: [
          "<strong>输入/输出软件抗干扰</strong>：开关量输入采用<strong>多次采样少数服从多数</strong>；模拟量采用<strong>数字滤波</strong>；输出通道采用周期性<strong>重复输出刷新法</strong>防止偶发干扰锁定错误状态。",
          "<strong>软件陷阱（防 PC 跑飞！）</strong>：在未使用的中断向量区和大片空白 ROM 区布置陷阱指令 <code>NOP / NOP / LJMP ERROR</code>（前插 2 个 NOP 确保即使跑飞落到 3 字节指令操作数上也能拆解同步进入 <code>LJMP</code>！）。<strong>经典考点</strong>：空白未写 ROM 默认内容为 <code>FFH</code>，恰是 <code>MOV R7, A</code> 操作码，PC 飞入后会一路顺滑往下执行直到落入陷阱！",
          "<strong>看门狗（Watchdog Timer, WDT）</strong>：程序陷入死循环无法按时“喂狗”（清零 WDT 计数器）时，WDT 溢出硬件强制复位重启系统。",
          "<strong>常用数字滤波方法</strong>：限幅滤波（消脉冲尖峰）、中位值滤波、算术平均滤波、滑动平均滤波、防脉冲干扰平均滤波（去最大值和最小值后求平均）、一阶滞后滤波。"
        ]
      }
    ],
    exercises: [
      {
        star: true,
        q: "教材11-9：为什么软件陷阱前要放两个 NOP 指令？空白 ROM 的 FFH 在 8051 中对应什么指令？",
        a: "① 8051 指令最长为 3 字节，若跑飞的 PC 恰好落在 <code>LJMP</code> 的第 2 或第 3 字节（地址操作数），会被错译为其他指令；前置两条单字节 <code>NOP</code> 可确保无论落在哪一字节都能被“吃掉”操作数并安全滑入 <code>LJMP ERROR</code> 恢复正轨。<br>② 空白 EPROM/Flash 单元内容为 <code>FFH</code>，在 8051 中对应单字节指令 <strong><code>MOV R7, A</code></strong>，不会停机，故须间隔布置软件陷阱。"
      }
    ]
  },

  {
    id: "ex12",
    shortCode: "BK-12",
    shortTitle: "应用系统设计与附录大题",
    title: "教材第12章 微控制器应用系统设计与附录6大题",
    track: "book_extra",
    priority: 1,
    pptRef: "教材综合设计与课程设计参考",
    bookRef: "教材第12章 & 附录6 (P369~401)",
    summary: "梳理微机应用系统从总体方案、软硬件设计原则到仿真调试的完整工程流程，并提炼附录 6 九大经典综合系统设计题的解题硬件选型与软件框架模板。",
    tags: ["系统设计流程", "软硬件权衡", "调试步骤", "附录6大题模板"],
    sections: [
      {
        title: "微机应用系统设计流程与工程原则（教材 P369~378）",
        points: [
          "<strong>五大阶段</strong>：总体设计（需求、指标、MCU 选型、方案论证）→ 硬件设计 → 软件设计 → 仿真与联调 → 文档编制。",
          "<strong>硬件设计核心原则（教材 P378）</strong>：① 能用软件实现的功能尽量软件化以简化硬件（但须权衡 CPU 实时性）；② 优先集成芯片少用分立件；③ 单电源低功耗优先；④ 留有扩展余地；⑤ 模拟远距传<strong>电流信号（4~20mA）</strong>防压降，强共模干扰用<strong>差分传输</strong>。",
          "<strong>软件模块化原则</strong>：清晰划分 I/O 定义、片内 RAM/标志位分配表、主循环调度 + 定时/外部中断服务 + 功能子程序（键盘、显示、采集、通信）。"
        ]
      },
      {
        title: "附录 6 经典综合系统设计题速查架构（P397~398）",
        tables: [
          {
            caption: "常见课程设计/期末压轴综合题设计套路",
            headers: ["题目", "推荐硬件核心配置", "核心软件机制"],
            rows: [
              ["<strong>1. 十字路口交通灯</strong>", "89C51 + 4 只双色 LED（8 根口线）+ 数码管倒计时", "T0 方式 1 定时 50ms×20=1s，状态机切换东西/南北 20s 绿灯 + 3s 黄灯闪烁"],
              ["<strong>2. 实时时钟/闹钟</strong>", "89C51 + T0（或 DS1302）+ 矩阵按键 + 12864 LCD + 蜂鸣器", "50ms 中断走时（BCD 码），按键修改时/分/秒/闹钟，定时触发蜂鸣器"],
              ["<strong>3. 多路数据采集系统</strong>", "89C51 + <strong>ADC0809</strong>（8 通道）+ 数码管/LCD", "T0 定时 1s 轮巡 IN0~IN7，查询/中断读 A/D，数字滤波后换算工程量显示"],
              ["<strong>4. 智能恒温控制</strong>", "89C51 + <strong>DS18B20</strong>（或热敏电阻+ADC0809）+ 按键 + 继电器/PWM + 蜂鸣器", "按键设上下限，周期测温比较，超限声光报警，PI 算法调加热占空比"],
              ["<strong>5. 宽量程测频仪</strong>", "89C51 + 整形电路（施密特触发器）+ T0/T1 + 数码管", "高频用 T0 定时 1s + T1 计数测频；低频用 GATE=1 测周期自动换档保证精度 ≤ ±0.2%"]
            ]
          }
        ]
      }
    ]
  }
]);
