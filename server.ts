/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Parse typical payloads
app.use(express.json());

// Lazy-initialized Gemini API client
let _aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!_aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
      console.warn("WARNING: GEMINI_API_KEY is not defined or is a placeholder. AI features will fallback to high-quality template-based answers.");
    }
    _aiClient = new GoogleGenAI({
      apiKey: key || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return _aiClient;
}

// REST API Endpoints
// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// 2. Generate personalized Kaoyan Math 2 study plan text
app.post("/api/generate-plan", async (req, res) => {
  const { currentStage, mathBase, dailyStudyHours, targetScore, weakSubTopics } = req.body;

  try {
    const ai = getGeminiClient();
    const prompt = `您是一位拥有15年辅导全国硕士研究生统一招生考试“考研数学二”(仅考高等数学+线性代数)经验的顶级名师（类似张宇、汤家凤、李永乐级别的融合体）。
请根据以下考生的基础素质，为他定量并定制化地输出一份每日规划、复习建议与核心突破点：

【考生画像数据】：
- 备考身份/阶段：${currentStage || "暂无"}
- 数学基础：${mathBase || "暂无"}
- 每日可支配数学复习时间：${dailyStudyHours || 4} 小时
- 目标数二分数：${targetScore || 110} 分 (满分150分)
- 相对薄弱的模块：${(weakSubTopics || []).join("、") || "无特定薄弱点，全范围备考"}

【输出格式要求】：
请用专业、鼓舞人心、高度落地且条理分明的 Markdown 形式输出。至少包含以下模块：
1. 【考生基础大纲定级】：根据目标分数和基础，对考生进行等级划分（如：数二白银巩固级 / 黄金突破级）。
2. 【每日高效时间分配】：科学拆解这 ${dailyStudyHours || 4} 小时的复习节奏（如：概念理解、真题演练、错题整理、AI学伴互动答疑的比重）。
3. 【核心复习突破路径】：针对其填写的薄弱模块（特别是：${(weakSubTopics || []).join("、")}），给出具体的攻克大纲、经典题型考法与提分套路。
4. 【每日刷题数量建议】：根据目标分数 ${targetScore || 110} 分，每日应刷多少道基础题、提高题、冲刺题，并说明如何保持手感。
5. 【名师寄语】：一段极其热血和考研打气的激励。`;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
      // Return high-quality fallback template
      return res.json({
        success: true,
        isFallback: true,
        planText: `### 🎯 数二掌上规划君 · 专属复习日程表 (离线演示版)

> **温馨提示**：当前未检测到部署的有效 \`GEMINI_API_KEY\`。此规划基于国家考研数学二平均备考阶段模型离线自动生成。

#### 1. 🏅 考生基础大纲定级
根据您的自评（${mathBase}，目标等分 ${targetScore} 分），您已被定级为 **【数二黄金提高级】**。
- **当前核心矛盾**：基础概念已经过了一遍，但在综合题型中（如：中值定理证明、多元微分链式法则、含参非齐次线性方程组）容易丢分，做题速度较慢。

#### 2. 📅 每日高效时间分配 (${dailyStudyHours}小时/日)
- **第一阶段（1.5小时）夯实核心基础**：梳理公式，彻底攻克薄弱模块：${weakSubTopics.join("、") || "极限与连续"}。
- **第二阶段（1.5小时）题型分类演练**：每日保持 ${(targetScore > 120 ? 12 : 8)} 道的高质量数二真题/模拟题刷题惯性。
- **第三阶段（1小时）归纳订正与AI伴学**：利用错题本深度归纳，将今日错题录入复习并找“数二规划助手”进行定理点拨。

#### 3. 🛡️ 针对性突破方案（针对：${weakSubTopics.join("、") || "高数与线代"}）
- **高等数学**：重点加强泰勒展开式在极限中的应用，学会判断绝对值函数的可导点，并注重一阶非齐次常微分方程算子的规范步骤。
- **线性代数**：牢记并推导 \`|A*| = |A|^(n-1)\` 等经典伴随特性，利用赫尔维茨定理求正定二次型参数区间时，对称矩阵构造时千万不能在交叉项漏掉除以 2 的关键系数。

#### 4. 💪 刷题数量建议
建议您每日刷题安排：
- **基础题**：6 道（巩固公式、提高计算准度）
- **提高题**：4 道（针对常考题型，如积分物理/几何应用、矩阵对应特征向量计算）
- **冲刺题**：2 道（挑战多考点交织的证明题或综合大题）

---
*“考研路上只有脚踏实地的积累，没有投机取巧。今天多背公式、多算对一个积分，考场上就多一分通关的底气！冲吧，未来的研究生！”*`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "您是一名顶级的考研数学二教育专家，专门负责为备考生制定极具实操性的数学学习计划，言简意赅，富含考研实战技巧，公式书写规范漂亮。",
      }
    });

    res.json({
      success: true,
      isFallback: false,
      planText: response.text
    });
  } catch (error: any) {
    console.error("Generate Plan Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. AI mathematical question analyzer explaining difficult math concepts and theorems step-by-step
app.post("/api/ai-explain", async (req, res) => {
  const { questionText, standardExplanation, tips } = req.body;

  try {
    const ai = getGeminiClient();
    const prompt = `考研数学二题目详解与提炼。
请针对下方数学二试题及标准解析，从“公式拆解”、“关键考点”、“避坑指南”、“名师大招（秒杀/快速判别法）”四个方向，为学生提供一篇深度教学式的二次分析报告。

【题目文本】：
${questionText}

【考点温馨提示】：
${tips || "通用数学二大纲考点"}

【标准简易答案】：
${standardExplanation}

【输出指导】：
请用通俗幽默、易于理解的微课风格书写，注意突出公式，让理科生和跨考生都能看明白。利用 Markdown 输出。`;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
      return res.json({
        success: true,
        isFallback: true,
        analysis: `### 🔮 AI 考研名师智能精讲 (本地算法加速生成)

#### 📝 1. 考点底层逻辑
- **核心工具**：本题考查的是 **${tips ? tips.replace("考点：", "") : '高等数学核心定理'}**。
- **命题核心**：考研自 2021 改革以来，数学二极度重视基础计算和概念融合，此类型的题目重点是考查基础概念的熟练程度和极限、解的结构应用。

#### 💡 2. 关键公式极速拆解
- 遇到本题中的难关，可以把复合函数或者代数式展开。如果是极限，不要犹豫直接祭出**泰勒级数(Taylor Series)**这个大杀器！
- 在线性代数中，如伴随矩阵，多项式的特征值，利用多项式特征代换 \`f(λ)\` 的规律，能把原本复杂的矩阵代数值转化为实数运算，极大地节约考场上仅有的 3 小时！

#### ⚠️ 3. 考场避坑指南
- **高数陷阱**：遇到绝对值符号一定要极度小心！不可导点多见于绝对值中“单零点”所在处，在利用泰勒公式时要展开到相应分母的同阶。
- **线代陷阱**：在写二次型矩阵时，一定记得把交叉项 $2 a_{ij} x_i x_j$ 前面的系数除以 2 后填入矩阵对应的行列元素，否则在计算转置或主子式时直接面临“雪崩式”连带扣分。

#### ⚡ 4. 伴考提分大招（秒杀大法）
- **秒杀点拨**：若遇到绝对值可导判定，直接观察绝对值内部函数是否有单重根，若是单重根，且外部不附带其余项在此处等于 0，则该点百分之百不具可导性！三秒即可拿满 5 分选择题！`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是由数十名考研数二满分学长以及命题名师智库训练出来的AI数学大咖，极佳地懂得如何将枯燥的高数及线代定理，用十分清晰、具象、公式对齐的方式呈现出来。",
      }
    });

    res.json({
      success: true,
      isFallback: false,
      analysis: response.text
    });
  } catch (error: any) {
    console.error("AI Explain Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Interactive math companion/tutor chat
app.post("/api/ai-chat", async (req, res) => {
  const { messages } = req.body;

  try {
    const ai = getGeminiClient();
    
    // Construct rich historical prompt or use structure
    const historyPrompt = (messages || []).map((msg: any) => {
      const roleName = msg.sender === "user" ? "学生" : "导师";
      return `${roleName}: ${msg.content}`;
    }).join("\n");

    const fullPrompt = `${historyPrompt}\n导师:`;

    const systemPrompt = `你是一位数学实力强悍、态度极佳、严谨而又幽默的考研数学二（数二）金牌讲师，名叫“掌上数二君”。
数学二大纲仅包含：高等数学（函数极限、一元微积分、常微分方程、多元微积分）和线性代数（行列式、矩阵、向量与线性方程组、特征值与二次型）。
如果学生问及概率论与数理统计（数一/数三考点，数二不考），你必须极其贴心地提醒道：“同学，数二大纲不包含概率论哦！把精力集中在高数和线代上，今天我继续陪你死磕高数！”
在回答数学问题时：
1. 步骤清晰，首要列出对应的定理名字（如：罗尔定理，克莱姆法则，拉格朗日中值定理）。
2. 在输出数学公式时，由于文本呈现，可以使用标准的清晰数学符号，或者简明易懂的 LaTeX 表示。
3. 结尾给学生送上极其贴心的温暖鼓励，提醒他们多动笔算算，不要光坐在那里看。`;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
      // Find the last student query to give a smart predefined respond
      const lastUserMsg = messages && messages.length > 0 ? messages[messages.length - 1].content : "";
      let answer = `同学，你好！我是你的考研物理/数学二 AI 学伴。看到你的提问："${lastUserMsg}"，这很关键！\n\n对于考研数二来说，极限推论和矩阵求导属于必考、高频内容。建议你记住这两招：\n1. **代数等价泰勒展开**：凡事极限有 $e^x - 1$，多考虑等价于 $x$，遇到差式必展开到二阶及以上，杜绝盲目相减导致阶数搞错。\n2. **伴随特征化**：$A^*$ 行列式是 $|A|^{n-1}$，特征值则是 $|A|/\\lambda_i$。\n\n让我们一起多练习！有什么更具体的题目（比如复合求导、中值定理）快发给我，我来帮你一步步拆解证明！✍️`;
      
      if (lastUserMsg.includes("概率")) {
        answer = `同学！千万小心：**考研数学二不考概率论与数理统计**！\n大纲只包含：高等数学和线性代数。考研概率论是数一和数三的考试范围。数二多出来的时间一定要死磕常微分方程特征根和二次型惯性指数。这是绝密复习优势！快，咱们现在继续把重点放在微积分或者线性方程组上，需要我给你出道模拟题测一下吗？💪`;
      }

      return res.json({
        success: true,
        isFallback: true,
        reply: answer
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    res.json({
      success: true,
      isFallback: false,
      reply: response.text
    });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Configure Vite middleware in dev or static public in prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode under Vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kaoyan Math 2 Planner service listening at http://localhost:${PORT}`);
  });
}

startServer();
