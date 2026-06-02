/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SavedWrongQuestion, Question } from "../types";
import { QUESTIONS_DB } from "../questionsData";
import { 
  Heart, 
  Trash2, 
  BookOpen, 
  CheckCircle, 
  AlertCircle, 
  Edit3, 
  ChevronDown, 
  ChevronUp, 
  FolderMinus, 
  Sparkles,
  Award,
  HelpCircle
} from "lucide-react";

interface WrongQuestionsProps {
  wrongQuestions: SavedWrongQuestion[];
  onRemoveWrongQuestion: (questionId: string) => void;
  onUpdateWrongNote: (questionId: string, note: string) => void;
}

export function WrongQuestions({ 
  wrongQuestions, 
  onRemoveWrongQuestion, 
  onUpdateWrongNote 
}: WrongQuestionsProps) {
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  
  // Answering states for simulator
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [challengeOption, setChallengeOption] = useState<string | null>(null);
  const [challengeBlank, setChallengeBlank] = useState("");
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);
  const [challengeCorrect, setChallengeCorrect] = useState(false);

  const toggleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      // Close other forms
      setActiveChallengeId(null);
      resetChallenge();
    }
  };

  const startEditNote = (wrongQ: SavedWrongQuestion) => {
    setEditingId(wrongQ.questionId);
    setEditingNoteText(wrongQ.userNote);
  };

  const saveEditNote = (questionId: string) => {
    onUpdateWrongNote(questionId, editingNoteText);
    setEditingId(null);
  };

  const startChallenge = (id: string) => {
    setActiveChallengeId(id);
    resetChallenge();
  };

  const resetChallenge = () => {
    setChallengeOption(null);
    setChallengeBlank("");
    setChallengeSubmitted(false);
    setChallengeCorrect(false);
  };

  const submitChallenge = (q: Question) => {
    let isCorrect = false;
    if (q.type === "choice") {
      isCorrect = challengeOption === q.correctAnswer;
    } else {
      const cleanInput = challengeBlank.toLowerCase().replace(/\s+/g, "");
      const cleanCorrect = q.correctAnswer.toLowerCase().replace(/\s+/g, "");
      isCorrect = cleanInput === cleanCorrect || cleanInput.includes(cleanCorrect);
    }

    setChallengeCorrect(isCorrect);
    setChallengeSubmitted(true);
  };

  if (wrongQuestions.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center space-y-5 max-w-md mx-auto">
        <div className="mx-auto w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
          <Heart className="w-8 h-8 fill-red-100" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-md font-bold text-slate-900">您的错题本是空的哦</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            极光数学二是支持错题累积的！当您在 **【每日刷题任务】** 中打卡做错，或者主动勾选“加入错题本”时，这些常考难点都会录入在此处，方便临考前专项突击复温。
          </p>
        </div>
        <div>
          <button 
            id="btn-go-tasks-empty-wrong"
            onClick={() => {
              const taskTab = document.getElementById("tab-tasks");
              if (taskTab) taskTab.click();
            }}
            className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition duration-150 cursor-pointer"
          >
            现在去刷题
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overview Card */}
      <div className="p-4 bg-gradient-to-r from-red-50/50 to-orange-50/20 border border-red-100 rounded-xl flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="p-1 bg-red-100 text-red-700 rounded-full font-bold">!</span>
          <span className="text-slate-800 font-medium">
            错题本累计记录了 <strong>{wrongQuestions.length}</strong> 道顽固考点。记住，考研数学二的高分不是靠题海，而是靠“把每一道错题死磕到底”。
          </span>
        </div>
        <span className="text-[10px] text-red-700 font-bold bg-white border border-red-100 px-2 py-0.5 rounded-full font-mono">
          重温率 {(wrongQuestions.length > 0 ? "50%" : "0%")}
        </span>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {wrongQuestions.map((wq, idx) => {
          const matchedQ = QUESTIONS_DB.find(q => q.id === wq.questionId);
          if (!matchedQ) return null;
          
          const isExpanded = expandedId === wq.questionId;
          const isEditing = editingId === wq.questionId;
          const isChallenging = activeChallengeId === wq.questionId;

          return (
            <div 
              key={wq.questionId} 
              id={`wrong-item-card-${wq.questionId}`}
              className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs hover:border-slate-300 transition-all duration-150"
            >
              {/* Question summary row */}
              <div 
                onClick={() => toggleExpand(wq.questionId)}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer select-none bg-slate-50/40"
              >
                <div className="flex items-center gap-3 min-w-0 flex-grow">
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 w-5.5 h-5.5 rounded-full flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-slate-800 truncate pr-4 font-sans">
                      {matchedQ.questionText}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 mt-1">
                      <span>{matchedQ.topic}</span>
                      <span>·</span>
                      <span className="truncate max-w-[150px]">{matchedQ.subTopic}</span>
                      <span>·</span>
                      <span className="font-mono bg-slate-100 text-slate-500 px-1 py-0.2 rounded text-[9px]">ID: {matchedQ.id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    matchedQ.difficulty === "基础" ? "bg-emerald-50 text-emerald-700" :
                    matchedQ.difficulty === "提高" ? "bg-indigo-50 text-indigo-700" :
                    "bg-red-50 text-red-700"
                  }`}>
                    {matchedQ.difficulty}
                  </span>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {/* Expand Panel */}
              {isExpanded && (
                <div className="px-6 py-5 border-t border-slate-100 space-y-5 bg-white">
                  
                  {/* Detailed Question text */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-slate-800 font-medium text-xs leading-relaxed font-sans select-all">
                      {matchedQ.questionText}
                    </p>
                  </div>

                  {/* Options display / blank details */}
                  {matchedQ.type === "choice" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {matchedQ.options?.map((opt, oIdx) => (
                        <div key={oIdx} className={`p-2.5 rounded-lg border ${
                          opt === matchedQ.correctAnswer 
                            ? "bg-emerald-50/40 border-emerald-200 text-emerald-950 font-semibold"
                            : "bg-white border-slate-100 text-slate-500"
                        }`}>
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Math notes card */}
                  <div className="bg-red-50/20 border border-red-100/50 p-4 rounded-xl flex items-start gap-3">
                    <Award className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-slate-700">错题分析小记：</span>
                        {!isEditing && (
                          <button
                            id={`btn-edit-note-trigger-${wq.questionId}`}
                            onClick={() => startEditNote(wq)}
                            className="text-[10px] text-blue-600 font-semibold hover:underline flex items-center gap-0.5"
                          >
                            <Edit3 className="w-3 h-3" /> 编辑
                          </button>
                        )}
                      </div>
                      
                      {isEditing ? (
                        <div className="space-y-2 mt-1">
                          <textarea
                            id={`textarea-edit-wrong-${wq.questionId}`}
                            value={editingNoteText}
                            onChange={(e) => setEditingNoteText(e.target.value)}
                            className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            rows={2}
                          />
                          <div className="flex justify-end gap-1.5 text-[10px]">
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-2 py-1 bg-slate-100 rounded text-slate-600 hover:bg-slate-200"
                            >
                              取消
                            </button>
                            <button
                              id={`btn-save-note-submit-${wq.questionId}`}
                              onClick={() => saveEditNote(wq.questionId)}
                              className="px-2.5 py-1 bg-blue-600 text-white rounded font-bold hover:bg-blue-700"
                            >
                              保存
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 leading-relaxed font-sans italic bg-white/40 p-2 rounded">
                          {wq.userNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Simulator option */}
                  {isChallenging ? (
                    <div className="p-4 bg-indigo-50/20 border border-indigo-100 rounded-xl space-y-4 animation-fade-in text-xs">
                      <h5 className="font-bold text-indigo-950 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        错题复温自主挑战仿真器
                      </h5>

                      <div className="space-y-3">
                        {matchedQ.type === "choice" ? (
                          <div className="grid grid-cols-1 gap-2">
                            {matchedQ.options?.map((opt, oIdx) => {
                              const isChecked = challengeOption === opt;
                              let sty = "bg-white border-slate-200";
                              if (isChecked) sty = "bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500";
                              if (challengeSubmitted) {
                                if (opt === matchedQ.correctAnswer) sty = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                                else if (isChecked) sty = "bg-red-50 border-red-500 text-red-900";
                              }
                              return (
                                <button
                                  key={oIdx}
                                  id={`btn-sim-opt-${oIdx}`}
                                  disabled={challengeSubmitted}
                                  onClick={() => setChallengeOption(opt)}
                                  className={`text-left p-2.5 rounded-lg border text-xs ${sty}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-xs">
                            <span className="text-slate-500 block">请输入填空解答：</span>
                            <input
                              type="text"
                              id="inputs-sim-blank"
                              disabled={challengeSubmitted}
                              value={challengeBlank}
                              onChange={(e) => setChallengeBlank(e.target.value)}
                              placeholder="解答范式，如: a > 1"
                              className="w-full p-2 rounded-lg border border-slate-200 outline-none bg-white text-xs"
                            />
                          </div>
                        )}
                      </div>

                      {challengeSubmitted && (
                        <div className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                          challengeCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-red-50 border-red-200 text-red-900"
                        }`}>
                          {challengeCorrect ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                          <div>
                            <span className="font-bold">{challengeCorrect ? "通过！定理完美熟化！🔥" : "还是有些偏差。"}</span>
                            <p className="text-[10px] opacity-90 mt-0.5">本题正确答案是：【{matchedQ.correctAnswer}】。可参考下方的官方原解路径。</p>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end gap-1.5 text-[10px]">
                        {!challengeSubmitted ? (
                          <button
                            id="btn-sim-submit"
                            disabled={matchedQ.type === "choice" ? !challengeOption : challengeBlank.trim() === ""}
                            onClick={() => submitChallenge(matchedQ)}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 disabled:opacity-50"
                          >
                            提交仿真作答
                          </button>
                        ) : (
                          <button
                            onClick={resetChallenge}
                            className="px-2.5 py-1.5 bg-slate-100 text-slate-600 rounded"
                          >
                            再次挑战
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                      <div className="text-[10px] text-slate-500 font-mono">
                        录入时间: {new Date(wq.savedAt).toLocaleDateString()}
                      </div>
                      <div className="flex gap-2">
                        <button
                          id={`btn-sim-trigger-${wq.questionId}`}
                          onClick={() => startChallenge(wq.questionId)}
                          className="px-3 py-1.5 border border-indigo-200 hover:bg-indigo-50/50 text-indigo-700 font-semibold rounded-lg text-[11px]"
                        >
                          模拟重算
                        </button>
                        <button
                          id={`btn-remove-wrong-${wq.questionId}`}
                          onClick={() => onRemoveWrongQuestion(wq.questionId)}
                          className="px-3 py-1.5 border border-red-200 text-red-700 rounded-lg text-[11px] font-semibold hover:bg-red-50 flex items-center gap-1 hover:border-red-300"
                        >
                          <Trash2 className="w-3 h-3" /> 消错移出
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Standard Solution review always readable in drawer */}
                  <div className="pt-3.5 border-t border-slate-100 space-y-2 text-xs">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-slate-500" />
                      官方大纲常规解法审查：
                    </span>
                    <div className="text-slate-600 leading-relaxed whitespace-pre-wrap font-sans bg-slate-50 p-3 rounded-lg text-[11px] select-text">
                      {matchedQ.explanation}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
