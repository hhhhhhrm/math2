/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Question, UserStats, StudyPlan } from "../types";
import { QUESTIONS_DB } from "../questionsData";
import { 
  CheckCircle, 
  XCircle, 
  BookOpen, 
  Sparkles, 
  AlertCircle, 
  HelpCircle, 
  ChevronRight, 
  Bookmark, 
  FileCheck2, 
  RotateCcw, 
  BookmarkCheck,
  ChevronLeft,
  Lightbulb,
  Heart
} from "lucide-react";

interface DailyTasksProps {
  studyPlan: StudyPlan | null;
  onQuestionSolved: (questionId: string, isCorrect: boolean, updateStats: boolean) => void;
  onSaveWrongQuestion: (questionId: string, userNote: string) => void;
  savedWrongQuestionIds: string[];
  stats: UserStats;
}

export function DailyTasks({ 
  studyPlan, 
  onQuestionSolved, 
  onSaveWrongQuestion, 
  savedWrongQuestionIds,
  stats
}: DailyTasksProps) {
  
  // Choose question tasks suited to the user plan difficulty level
  // If no plan, define a fallback standard difficulty
  const activeDifficulty = studyPlan 
    ? (studyPlan.level >= 3 ? ["提高", "冲刺"] : ["基础", "提高"])
    : ["基础", "提高"];

  // Filter 3 questions matching this criteria to build today's assignment
  const [todaysQuestions, setTodaysQuestions] = useState<Question[]>([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  
  // Answering states
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [blankAnswer, setBlankAnswer] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  
  // Incorrect question notes state
  const [showWrongNotesForm, setShowWrongNotesForm] = useState(false);
  const [wrongNotesText, setWrongNotesText] = useState("");
  const [hasSavedWrong, setHasSavedWrong] = useState(false);

  // AI detail analysis states
  const [aiAnalysisText, setAiAnalysisText] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState("");

  // Seed standard set of questions for today
  useEffect(() => {
    // Select questions
    const matched = QUESTIONS_DB.filter(q => activeDifficulty.includes(q.difficulty))
      .slice(0, studyPlan ? studyPlan.dailyTaskCount : 3);
    
    setTodaysQuestions(matched);
    setActiveQuestionIdx(0);
    resetAnsweringState();
  }, [studyPlan]);

  const resetAnsweringState = () => {
    setSelectedOption(null);
    setBlankAnswer("");
    setHasSubmitted(false);
    setIsAnswerCorrect(false);
    setShowWrongNotesForm(false);
    setWrongNotesText("");
    setHasSavedWrong(false);
    setAiAnalysisText("");
    setAiError("");
  };

  const handleSelectQuestion = (index: number) => {
    setActiveQuestionIdx(index);
    resetAnsweringState();
  };

  const activeQuestion = todaysQuestions[activeQuestionIdx];

  const handleOptionSelect = (option: string) => {
    if (hasSubmitted) return;
    setSelectedOption(option);
  };

  const handleAnswerSubmit = () => {
    if (!activeQuestion || hasSubmitted) return;
    
    let correct = false;
    if (activeQuestion.type === "choice") {
      if (!selectedOption) return; // Must pick
      correct = selectedOption === activeQuestion.correctAnswer;
    } else {
      if (blankAnswer.trim() === "") return;
      
      // Allow smart flexible matching for equations (e.g. spaces, symbols)
      const cleanInput = blankAnswer.toLowerCase().replace(/\s+/g, "");
      const cleanCorrect = activeQuestion.correctAnswer.toLowerCase().replace(/\s+/g, "");
      correct = cleanInput === cleanCorrect || cleanInput.includes(cleanCorrect) || cleanCorrect.includes(cleanInput);
    }

    setIsAnswerCorrect(correct);
    setHasSubmitted(true);
    
    // Call parent notifier
    onQuestionSolved(activeQuestion.id, correct, true);
  };

  const handleSaveToWrongBook = () => {
    if (!activeQuestion) return;
    onSaveWrongQuestion(activeQuestion.id, wrongNotesText || "基础复习待重温：解题步骤不够笃定，积分公式记忆模糊。");
    setHasSavedWrong(true);
    setShowWrongNotesForm(false);
  };

  const handleCallAIExplain = async () => {
    if (!activeQuestion) return;
    setLoadingAI(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: activeQuestion.questionText,
          standardExplanation: activeQuestion.explanation,
          tips: activeQuestion.tips
        })
      });
      const data = await response.json();
      if (data.success) {
        setAiAnalysisText(data.analysis);
      } else {
        throw new Error(data.error || "获取解析失败");
      }
    } catch (err: any) {
      console.error(err);
      setAiError("无法呼叫AI名师，数学模型在云端开小差了，您可以阅读下方的静态标准解答。");
    } finally {
      setLoadingAI(false);
    }
  };

  // Render bullet formatting helper for Gemini markdown
  const renderMarkdownText = (text: string) => {
    return (
      <div className="space-y-3.5 text-slate-700 leading-relaxed text-sm markdown-body">
        {text.split("\n").map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("###")) {
            return <h3 key={idx} className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-1 mt-3">{trimmed.replace("###", "").trim()}</h3>;
          }
          if (trimmed.startsWith("##")) {
            return <h2 key={idx} className="text-base font-bold text-slate-900 mt-4 border-b border-slate-200 pb-1">{trimmed.replace("##", "").trim()}</h2>;
          }
          if (trimmed.startsWith("#")) {
            return <h1 key={idx} className="text-md font-bold text-blue-900 pb-1 mt-4">{trimmed.replace("#", "").trim()}</h1>;
          }
          if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
            return (
              <ul key={idx} className="list-disc pl-5 my-0.5">
                <li className="text-slate-600 text-xs">
                  {renderLineWithBold(trimmed.substring(1).trim())}
                </li>
              </ul>
            );
          }
          if (trimmed.startsWith(">")) {
            return (
              <blockquote key={idx} className="border-l-3 border-blue-500 bg-blue-50/40 p-2 rounded-r my-2 text-xs italic">
                {trimmed.replace(">", "").trim()}
              </blockquote>
            );
          }
          if (trimmed === "") return <div key={idx} className="h-1.5" />;
          return <p key={idx} className="text-slate-600 text-xs my-0.5">{renderLineWithBold(trimmed)}</p>;
        })}
      </div>
    );
  };

  const renderLineWithBold = (line: string) => {
    const parts = line.split(/\*\*(.*?)\*\"/g);
    if (parts.length === 1) return line;
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-slate-900 font-semibold">{part}</strong> : part);
  };

  if (!studyPlan) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-6 max-w-xl mx-auto">
        <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
          <BookOpen className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-slate-900">请先制定您的数学二备考规划</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            由于还没完成基础测评，系统还未掌握您的数学功底等级。请前往 **【智能诊断规划】** 标签栏填写几道基础自评，系统会立刻按推荐大纲为您制定专属刷题池。
          </p>
        </div>
        <div>
          <button 
            id="btn-switch-to-assess-fallback"
            onClick={() => {
              const assessTab = document.getElementById("tab-assess");
              if (assessTab) assessTab.click();
            }}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition duration-200 cursor-pointer shadow-sm"
          >
            去进行智能诊断评估
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Index List pane (Left 1/3) */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FileCheck2 className="w-4.5 h-4.5 text-blue-600" />
                今日数二精选刷题任务表
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">难度定级：{studyPlan.levelName}</p>
            </div>
            <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-mono font-bold">
              今日: {todaysQuestions.length} 题
            </span>
          </div>

          {/* List group */}
          <div className="space-y-2.5">
            {todaysQuestions.map((q, idx) => {
              const isSolvedCorrectly = stats.totalQuestionsSolved > 0 && stats.correctCount > 0; // standard logic helper
              // Real local states matching is better. For this run:
              const isChecked = false; // we can track locally
              
              return (
                <button
                  key={q.id}
                  id={`btn-daily-task-q-${idx}`}
                  onClick={() => handleSelectQuestion(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                    activeQuestionIdx === idx 
                      ? "bg-blue-50/40 border-blue-400 text-blue-950 font-medium ring-1 ring-blue-400" 
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5 ${
                    activeQuestionIdx === idx ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider">ID: {q.id}</span>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                        q.difficulty === "基础" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                        q.difficulty === "提高" ? "bg-indigo-50 text-indigo-700 border border-indigo-100" :
                        "bg-red-50 text-red-700 border border-red-100"
                      }`}>
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 truncate font-sans">
                      {q.questionText}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>{q.subTopic.split("与")[0]}</span>
                      {savedWrongQuestionIds.includes(q.id) && (
                        <span className="text-red-500 font-medium flex items-center gap-0.5"><Heart className="w-2.5 h-2.5 fill-red-500" /> 错题本</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 p-3.5 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-500 space-y-1.5">
            <h5 className="font-semibold text-slate-700 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              数二温习大纲小常识 
            </h5>
            <p className="leading-relaxed text-[11px]">
              相比数学一和三，数学二大纲不考《概率论》，但其《高等数学》考点考查得更深、公式要求更高（例如：一元微积分几何/物理加料应用，常微分算子方程特解等）。每天保障做对 3-5 题保持极限直觉极为关键。
            </p>
          </div>
        </div>
      </div>

      {/* Focus Interactive Answering block (Right 2/3) */}
      <div className="lg:col-span-2">
        {activeQuestion ? (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
            
            {/* Question Details header */}
            <div className="border-b border-slate-100 px-6 py-4 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg">
                  {activeQuestion.topic}
                </span>
                <span className="text-xs text-slate-500 font-semibold">{activeQuestion.subTopic}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  型: {activeQuestion.type === "choice" ? "单项选择题" : "填空题"}
                </span>
              </div>
            </div>

            {/* Question Box */}
            <div className="p-6 space-y-6">
              
              {/* Question Text */}
              <div id="active-question-display" className="bg-slate-50 border border-slate-100 p-5 rounded-xl">
                <p className="text-slate-800 font-medium text-sm leading-relaxed whitespace-pre-wrap">
                  {activeQuestion.questionText}
                </p>
              </div>

              {/* Interaction Pane */}
              <div id="answering-options-pane" className="space-y-4">
                {activeQuestion.type === "choice" ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {activeQuestion.options?.map((option, oIdx) => {
                      const isOptionSelected = selectedOption === option;
                      let optionStyle = "bg-white border-slate-200 text-slate-700 hover:border-slate-300";
                      
                      if (isOptionSelected) {
                        optionStyle = "bg-blue-50/40 border-blue-500 text-blue-900 font-semibold ring-1 ring-blue-500";
                      }
                      
                      if (hasSubmitted) {
                        if (option === activeQuestion.correctAnswer) {
                          optionStyle = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-400";
                        } else if (isOptionSelected) {
                          optionStyle = "bg-red-50 border-red-500 text-red-950 font-medium ring-1 ring-red-400";
                        } else {
                          optionStyle = "bg-slate-50/50 border-slate-100 text-slate-400 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          id={`btn-option-choice-${oIdx}`}
                          disabled={hasSubmitted}
                          onClick={() => handleOptionSelect(option)}
                          className={`text-left text-xs px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between ${optionStyle}`}
                        >
                          <span>{option}</span>
                          {hasSubmitted && option === activeQuestion.correctAnswer && (
                            <span className="text-emerald-600 font-bold text-xs uppercase font-mono">正确答案</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">请在下方填入极化解析答案：</label>
                    <input
                      type="text"
                      id="input-blank-answer"
                      disabled={hasSubmitted}
                      value={blankAnswer}
                      onChange={(e) => setBlankAnswer(e.target.value)}
                      placeholder="例如: a > 1 或 x - ln(1+e^x) + C (注意常数 C 以及括号格式)"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </div>
                )}
              </div>

              {/* Submit / Reset Line */}
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  {!hasSubmitted ? (
                    <button
                      id="btn-submit-answer"
                      onClick={handleAnswerSubmit}
                      disabled={activeQuestion.type === "choice" ? !selectedOption : blankAnswer.trim() === ""}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 hover:slate-800 text-white font-semibold text-xs rounded-xl transition duration-150 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed shadow-sm"
                    >
                      提交解答
                    </button>
                  ) : (
                    <button
                      onClick={resetAnsweringState}
                      className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium text-xs rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      重新作答
                    </button>
                  )}
                  
                  {hasSubmitted && (
                    <button
                      id="btn-trigger-ai-explain"
                      onClick={handleCallAIExplain}
                      disabled={loadingAI}
                      className="px-4 py-2.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/50 text-indigo-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      AI 考研名师大解析
                    </button>
                  )}
                </div>

                {hasSubmitted && !savedWrongQuestionIds.includes(activeQuestion.id) && (
                  <button
                    id="btn-save-wrong-form-trigger"
                    onClick={() => setShowWrongNotesForm(!showWrongNotesForm)}
                    className="text-xs text-red-600 font-semibold hover:bg-red-50 px-3 py-2 rounded-lg flex items-center gap-1 border border-transparent hover:border-red-100"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    加入错题本
                  </button>
                )}

                {savedWrongQuestionIds.includes(activeQuestion.id) && (
                  <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100">
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    已录错题本
                  </span>
                )}
              </div>

              {/* Feedback Alerts */}
              {hasSubmitted && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 mt-4 ${
                  isAnswerCorrect 
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900" 
                    : "bg-red-50 border-red-200 text-red-900"
                }`}>
                  {isAnswerCorrect ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 text-xs leading-relaxed">
                    <h5 className="font-bold">{isAnswerCorrect ? "完全正确！计算功底深厚！🎉" : "答案有点偏差。别灰心！"}</h5>
                    <p className="text-[11px] opacity-90">
                      {isAnswerCorrect 
                        ? `您完全通过了这道“${activeQuestion.difficulty}”级别数二大纲题，建议在右侧点击AI精讲获取秒杀秘招。`
                        : `该填空/选择的正确答案是：【${activeQuestion.correctAnswer}】。数学二是失之毫厘谬以千里，赶快看一下解析大纲和公式。`
                      }
                    </p>
                  </div>
                </div>
              )}

              {/* Form to insert custom math notes for Wrong Book */}
              {showWrongNotesForm && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 animation-fade-in text-xs">
                  <span className="font-semibold text-slate-800 block">录入错题归纳备注：</span>
                  <textarea
                    id="textarea-wrong-note"
                    value={wrongNotesText}
                    onChange={(e) => setWrongNotesText(e.target.value)}
                    placeholder="例如：对泰勒公式展开阶数把握不准，忘记常数C。或者：伴随矩阵特征性质公式记混。写在这里以便在二轮错题库复温中提示自己。"
                    rows={2}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                  ></textarea>
                  <div className="flex justify-end gap-2 text-[11px]">
                    <button
                      onClick={() => setShowWrongNotesForm(false)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-medium"
                    >
                      取消
                    </button>
                    <button
                      id="btn-save-wrong-submit"
                      onClick={handleSaveToWrongBook}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md font-bold"
                    >
                      立即保存
                    </button>
                  </div>
                </div>
              )}

              {/* AI Details Box */}
              {(loadingAI || aiAnalysisText !== "" || aiError !== "") && (
                <div className="bg-gradient-to-br from-indigo-50/50 to-blue-50/10 border border-indigo-200 p-5 rounded-2xl-xl mt-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                    <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-700 animate-spin" />
                      数二智能名师 AI 深度解析报告
                    </h4>
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-semibold">Gemini 智力加速</span>
                  </div>

                  {loadingAI && (
                    <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                      <div className="animate-spin rounded-full h-6 h-6 border-b-2 border-indigo-600"></div>
                      <p className="text-xs text-indigo-700 font-semibold animate-pulse">正在生成秒杀秘方和避坑要隘...</p>
                    </div>
                  )}

                  {aiError && (
                    <div className="text-xs text-red-600 flex items-center gap-1.5 bg-red-50 p-2.5 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{aiError}</span>
                    </div>
                  )}

                  {aiAnalysisText && renderMarkdownText(aiAnalysisText)}
                </div>
              )}

              {/* Standard explanation block shown under completed question by default */}
              {hasSubmitted && (
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl text-xs space-y-3.5">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                    <HelpCircle className="w-4.5 h-4.5 text-slate-500" />
                    官方标准解答与解题路径：
                  </h4>
                  <div className="text-slate-600 leading-relaxed whitespace-pre-wrap font-sans bg-white p-3.5 border border-slate-100 rounded-lg">
                    {activeQuestion.explanation}
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500">
            暂无活跃题目。
          </div>
        )}
      </div>

    </div>
  );
}
