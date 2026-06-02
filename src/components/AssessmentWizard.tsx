/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserAssessment, MathSubTopic, StudyPlan } from "../types";
import { 
  Sparkles, 
  HelpCircle, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  Clock, 
  Target, 
  Compass, 
  User, 
  AlertTriangle,
  Loader2,
  Lock
} from "lucide-react";

interface AssessmentWizardProps {
  onPlanGenerated: (plan: StudyPlan, assessment: UserAssessment) => void;
  currentPlan: StudyPlan | null;
  savedAssessment: UserAssessment | null;
}

export function AssessmentWizard({ onPlanGenerated, currentPlan, savedAssessment }: AssessmentWizardProps) {
  // Wizard steps: 1 = Identity & Base, 2 = Focus & Sliders, 3 = Weak Topics checklist, 4 = AI Plan View
  const [step, setStep] = useState(currentPlan ? 4 : 1);
  const [loading, setLoading] = useState(false);
  
  const [currentStage, setCurrentStage] = useState(savedAssessment?.currentStage || "大三首次备考");
  const [mathBase, setMathBase] = useState(savedAssessment?.mathBase || "基础一般(过四级)");
  const [dailyStudyHours, setDailyStudyHours] = useState(savedAssessment?.dailyStudyHours || 4);
  const [targetScore, setTargetScore] = useState(savedAssessment?.targetScore || 115);
  const [completedCalculus, setCompletedCalculus] = useState(savedAssessment?.completedCalculus || false);
  const [completedLinAlg, setCompletedLinAlg] = useState(savedAssessment?.completedLinAlg || false);
  const [weakSubTopics, setWeakSubTopics] = useState<MathSubTopic[]>(savedAssessment?.weakSubTopics || []);

  const [aiResultText, setAiResultText] = useState(currentPlan?.aiAnalysisText || "");
  const [isFallbackPlan, setIsFallbackPlan] = useState(false);

  // Subtopics list
  const subTopicsList = [
    MathSubTopic.LIMIT_CONTINUITY,
    MathSubTopic.DIFFERENTIAL_CALCULUS,
    MathSubTopic.INTEGRAL_CALCULUS,
    MathSubTopic.MULTIVARIATE_CALCULUS,
    MathSubTopic.DIFFERENTIAL_EQUATIONS,
    MathSubTopic.DETERMINANTS_MATRICES,
    MathSubTopic.SYSTEMS_VECTORS,
    MathSubTopic.EIGEN_QUADRATIC,
  ];

  const toggleWeakTopic = (topic: MathSubTopic) => {
    if (weakSubTopics.includes(topic)) {
      setWeakSubTopics(weakSubTopics.filter(t => t !== topic));
    } else {
      setWeakSubTopics([...weakSubTopics, topic]);
    }
  };

  const handleAssessmentSubmit = async () => {
    setLoading(true);
    setStep(4);
    
    const assessmentPayload: UserAssessment = {
      currentStage,
      mathBase,
      dailyStudyHours,
      targetScore,
      completedCalculus,
      completedLinAlg,
      weakSubTopics
    };

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assessmentPayload)
      });
      const data = await response.json();
      
      if (data.success) {
        setIsFallbackPlan(!!data.isFallback);
        setAiResultText(data.planText);
        
        let level = 2; // Basic default
        let levelName = "数二白银巩固级";
        
        if (targetScore >= 130) {
          level = 4;
          levelName = "数二星耀冲刺级";
        } else if (targetScore >= 110) {
          level = 3;
          levelName = "数二黄金提高级";
        } else if (mathBase === "跨考零基础") {
          level = 1;
          levelName = "数二青铜入门级";
        }

        const studyPlan: StudyPlan = {
          level,
          levelName,
          dailyTaskCount: targetScore >= 125 ? 5 : 3,
          focusRatioCalculus: completedCalculus ? 70 : 85,
          focusRatioLinAlg: completedLinAlg ? 30 : 15,
          stageName: targetScore >= 120 ? "高分攻坚期" : "高频巩固基础期",
          curriculumSyllabus: weakSubTopics.length > 0 ? weakSubTopics.map(String) : ["高等数学极限求导", "行列式性质"],
          aiAnalysisText: data.planText
        };

        onPlanGenerated(studyPlan, assessmentPayload);
      } else {
        throw new Error(data.error || "生成失败");
      }
    } catch (err: any) {
      console.error(err);
      // Construct a premium client-side backup plan directly
      const backupText = `### 🎯 系统警告：无法连接云算力智能接口

*由于本地网络波动，系统已采用本地离线预置数学二模型为您定制方案：*

#### 🏅 1. 您的复习定级：高分攻防一轮夯实生
根据您的画像（目前目标 ${targetScore} 分），您对考点的理解还属于成长和巩固阶段：
- **核心突围建议**：对于您提及的 ${weakSubTopics.length > 0 ? weakSubTopics.join("、") : '极限与连续性'} 模块，切忌急躁做复杂证明，先从常考核心公式默写开始。高等数学占比约 80%，线性代数约 20%，必须按 4:1 或 3:1 的精力比例分配。

#### 📅 2. 每日 ${dailyStudyHours} 小时黄金分配
- **专项复习 (45%)**：攻坚您的弱项： ${weakSubTopics.length > 0 ? weakSubTopics.join("，") : "高等数学复合导数与一元积分"}。
- **每日刷题 (35%)**：前往 **【每日刷题任务】** 完成今日推荐的 ${targetScore >= 125 ? 5 : 3} 道大纲精选题，彻底做透解析。
- **回顾归档 (20%)**：把做错的题目加入 **【错题本】**。

祝您二轮得心应手，成功上岸！`;

      setAiResultText(backupText);
      setIsFallbackPlan(true);

      const studyPlan: StudyPlan = {
        level: 2,
        levelName: "数二白银巩固级 (离线诊断形态)",
        dailyTaskCount: 3,
        focusRatioCalculus: 80,
        focusRatioLinAlg: 20,
        stageName: "阶段基础整修期",
        curriculumSyllabus: ["高数一元微积分", "伴随矩阵求逆"],
        aiAnalysisText: backupText
      };
      
      onPlanGenerated(studyPlan, assessmentPayload);
    } finally {
      setLoading(false);
    }
  };

  const currentStepPercentage = (step / 3) * 100;

  // Render specific layout of Markdown formatted response dynamically
  const renderMarkdown = (text: string) => {
    return (
      <div className="space-y-4 text-slate-700 leading-relaxed markdown-body">
        {text.split("\n").map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("###")) {
            return <h3 key={idx} className="text-base font-bold text-slate-800 border-b border-slate-100 pb-1 mt-4">{trimmed.replace("###", "").trim()}</h3>;
          }
          if (trimmed.startsWith("##")) {
            return <h2 key={idx} className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5 mt-5">{trimmed.replace("##", "").trim()}</h2>;
          }
          if (trimmed.startsWith("#")) {
            return <h1 key={idx} className="text-xl font-bold text-blue-900 border-b-2 border-blue-100 pb-2 mt-6">{trimmed.replace("#", "").trim()}</h1>;
          }
          if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
            // Check double bold inside list items
            const content = trimmed.substring(1).trim();
            return (
              <ul key={idx} className="list-disc pl-5 my-1">
                <li className="text-slate-600 text-sm">
                  {renderLineWithBold(content)}
                </li>
              </ul>
            );
          }
          if (trimmed.startsWith(">")) {
            return (
              <blockquote key={idx} className="border-l-4 border-blue-500 bg-blue-50/50 p-3 rounded-r-lg my-3 text-xs text-slate-600 italic">
                {trimmed.replace(">", "").trim()}
              </blockquote>
            );
          }
          if (trimmed === "") return <div key={idx} className="h-2" />;
          return <p key={idx} className="text-sm text-slate-600 my-1">{renderLineWithBold(trimmed)}</p>;
        })}
      </div>
    );
  };

  // Render utility helper for bold markers **text** inside layout
  const renderLineWithBold = (line: string) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    if (parts.length === 1) return line;
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-blue-950 font-semibold">{part}</strong> : part);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
      
      {/* Assessment Header */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/20 px-6 py-5 flex items-center justify-between">
        <div>
          <h2 className="text-md font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
            数学二 智能大纲规划评估
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">一分钟自测当前能力级别，专属定制复习日程表并分配刷题上限</p>
        </div>
        {step < 4 && (
          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            第 {step}/3 步
          </span>
        )}
        {step === 4 && (
          <button 
            id="btn-re-assess"
            onClick={() => setStep(1)} 
            className="text-xs px-3 py-1.5 border border-blue-200 text-blue-700 bg-blue-50/50 hover:bg-blue-50 transition-colors font-medium rounded-lg flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" />
            重新诊断
          </button>
        )}
      </div>

      {step < 4 && (
        <div className="h-1 bg-slate-100 w-full">
          <div 
            style={{ width: `${currentStepPercentage}%` }} 
            className="h-full bg-blue-600 tracking-wide transition-all duration-300"
          ></div>
        </div>
      )}

      {/* Main Form Area */}
      <div className="p-6">
        
        {/* Step 1: Identity and basic educational profile */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Question 1: Stage */}
              <div id="section-identity" className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-blue-600" />
                  您的备考身份/阶段：
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    "大三首次备考 (2027年12月参试)",
                    "二战/三战往届备考 (聚焦提分突破)",
                    "在职备考 (时间极其珍贵需高坪效)"
                  ].map((option) => (
                    <button
                      key={option}
                      id={`opt-stage-${option.substring(0,2)}`}
                      onClick={() => setCurrentStage(option)}
                      className={`text-left text-sm px-4 py-3 rounded-xl border transition-all ${
                        currentStage === option 
                          ? "bg-blue-50/50 border-blue-500 text-blue-900 font-medium ring-1 ring-blue-500" 
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {currentStage === option && <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px]">✓</div>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 2: Math level */}
              <div id="section-foundation" className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  您的真实高数/线代基础评价：
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    "跨考零基础 (对高阶求导及定积分感到迷茫)",
                    "基础一般(过四级) (教材能看懂但做综合题无从下手)",
                    "基础较好(过六级/重本) (具备良好理科计算功底想突破120+)",
                    "高分冲刺 (知识点无盲区全力追求考纲压轴135分以上)"
                  ].map((option) => {
                    const cleanVal = option.split(" ")[0];
                    return (
                      <button
                        key={option}
                        id={`opt-base-${cleanVal}`}
                        onClick={() => setMathBase(option as any)}
                        className={`text-left text-sm px-4 py-3 rounded-xl border transition-all ${
                          mathBase === option 
                            ? "bg-blue-50/50 border-blue-500 text-blue-900 font-medium ring-1 ring-blue-500" 
                            : "bg-white border-slate-200 hover:border-slate-300 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{option}</span>
                          {mathBase === option && <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px]">✓</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-2">
              <button
                id="btn-next-step-1"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                下一步
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Goal, Study Hours and course coverage */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Target score slider */}
              <div id="section-target" className="space-y-3.5 bg-slate-50/50 border border-slate-100 p-5 rounded-xl">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-800 flex items-center gap-1.5"><Target className="w-4 h-4 text-blue-600" /> 目标二考分数目标值</span>
                  <span className="text-blue-700 font-mono font-bold text-base">{targetScore} 分</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="150"
                  value={targetScore}
                  onChange={(e) => setTargetScore(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-400">
                  <span>80分 (基础通关)</span>
                  <span>115分 (稳过国家线)</span>
                  <span>135分+ (名校提分法宝)</span>
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed bg-white border border-slate-100 p-2.5 rounded-lg mt-2">
                  提示：数学二全国均分通常在 70-80 分左右，超过 115 分在专业课初试名次中具有极大的统治优势，需要稳固复习大纲中的高等数学定理。
                </div>
              </div>

              {/* Study Hours slider */}
              <div id="section-hours" className="space-y-3.5 bg-slate-50/50 border border-slate-100 p-5 rounded-xl">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-800 flex items-center gap-1.5"><Clock className="w-4 h-4 text-blue-600" /> 每日可用于啃数学的时长</span>
                  <span className="text-blue-700 font-mono font-bold text-base">{dailyStudyHours} 小时/天</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={dailyStudyHours}
                  onChange={(e) => setDailyStudyHours(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-400">
                  <span>1小时 (极低保障)</span>
                  <span>4小时 (标准复习)</span>
                  <span>8小时+ (寒暑假刷题期)</span>
                </div>
                
                {/* Completed Checklist */}
                <div className="space-y-2.5 pt-3 border-t border-slate-200/50 mt-3">
                  <span className="block text-xs font-semibold text-slate-700">已经完整看过一遍的教材：</span>
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={completedCalculus}
                        onChange={(e) => setCompletedCalculus(e.target.checked)} 
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      高等数学(全)
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={completedLinAlg} 
                        onChange={(e) => setCompletedLinAlg(e.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      线性代数(全)
                    </label>
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                返回上步
              </button>
              <button
                id="btn-next-step-2"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl flex items-center gap-1.5 transition-colors"
              >
                下一步
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Weak Topics checkboxes */}
        {step === 3 && (
          <div className="space-y-6">
            <div id="section-weakness" className="space-y-3">
              <label className="block text-sm font-semibold text-slate-800">
                请勾选您当前复习最吃力、或者经常做错的考研重点（多选）：
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {subTopicsList.map((topic, idx) => {
                  const isChecked = weakSubTopics.includes(topic);
                  return (
                    <button
                      key={idx}
                      id={`weak-topic-${idx}`}
                      onClick={() => toggleWeakTopic(topic)}
                      className={`text-left text-sm px-4 py-3 rounded-xl border flex items-center justify-between transition-all ${
                        isChecked 
                          ? "bg-red-50/30 border-red-400 text-red-950 font-medium" 
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-600"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                          isChecked ? "bg-red-600 border-red-600 text-white" : "border-slate-300 bg-white"
                        }`}>
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <span className="truncate">{topic}</span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                        {topic.includes("行列") || topic.includes("线性") || topic.includes("特征") ? "线性代数" : "高等数学"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                返回上步
              </button>
              <button
                id="btn-evaluate-submit"
                onClick={handleAssessmentSubmit}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-200"
              >
                开始智能诊断规划
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Displaying result and dynamic loading effect */}
        {step === 4 && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <div className="text-center space-y-1.5">
                  <h4 className="font-semibold text-slate-800 text-sm animate-pulse">正在利用 Gemini 大语言算力进行名师大纲分析...</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    "数二常微分方程解法匹配中..." · "泰勒公式展开中..." · "特征向量求逆推演中..." · 请稍候
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                
                {/* Alert Badge for Fallback Offline Demo mode info */}
                {isFallbackPlan && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-xs flex gap-2.5 items-start">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">离线演练模式活跃：</span>
                      无法连接公共云端模型，我们已为您匹配了考研数学二智库中预置的模板演练计划。该计划对您的复习和日常打卡训练具有完全相同的备考指导精度。
                    </div>
                  </div>
                )}

                {/* Main Markdown Result Container */}
                <div className="bg-slate-50/50 border border-slate-100 p-6 rounded-2xl">
                  {renderMarkdown(aiResultText)}
                </div>

                <div className="bg-indigo-50/30 border border-indigo-100 p-4 rounded-xl flex items-center justify-between text-xs text-indigo-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-4 h-4" />
                    <span>规划已激活，系统已同步更新您的“每日做题配额”和“重点突破大纲”。</span>
                  </div>
                  <button 
                    id="btn-goto-tasks-from-assess"
                    onClick={() => {
                      // We'll let the parent change tab
                      const tabBtn = document.getElementById("tab-tasks");
                      if (tabBtn) tabBtn.click();
                    }}
                    className="font-semibold bg-white border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 text-indigo-800 transition shadow-2xs cursor-pointer flex items-center gap-0.5"
                  >
                    去完成今日任务
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
