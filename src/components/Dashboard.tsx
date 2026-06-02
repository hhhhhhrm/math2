/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { UserStats, MathSubTopic } from "../types";
import { 
  Trophy, 
  Flame, 
  PieChart, 
  Target, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  TrendingUp, 
  BookOpen 
} from "lucide-react";

interface DashboardProps {
  stats: UserStats;
  targetScore: number;
  studyPlanLevelName: string;
}

export function Dashboard({ stats, targetScore, studyPlanLevelName }: DashboardProps) {
  const totalSolved = stats.totalQuestionsSolved;
  const accuracy = totalSolved > 0 ? Math.round((stats.correctCount / totalSolved) * 100) : 0;
  
  // Find strongest & weakest subtopics
  const topicEntries = Object.entries(stats.topicStrengths) as [MathSubTopic, { total: number; correct: number }][];
  
  const formattedTopics = topicEntries.map(([topic, data]) => {
    const rate = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
    return { topic, rate, ...data };
  });

  const sortedByRate = [...formattedTopics].sort((a, b) => b.rate - a.rate);
  const strongestTopic = sortedByRate.find(t => t.total > 0)?.topic || "未确定";
  const weakestTopic = [...sortedByRate].reverse().find(t => t.total > 0)?.topic || "未确定";

  // Calculate standard stage based on solved count and accuracy
  let examStage = "基础阶段 (全面夯实大纲一轮)";
  let stagePercent = 25;
  let stageDesc = "当前专注于高等数学一元函数微分学与线性代数行列式的基础算力培养，拒绝眼高手低。";
  
  if (totalSolved >= 15 && accuracy >= 80) {
    examStage = "冲刺考前模考阶段";
    stagePercent = 90;
    stageDesc = "已完成高强度真题攻防，当前核心工作是高密度模考套卷、极速查漏补缺，死磕二次型正定。";
  } else if (totalSolved >= 6) {
    examStage = "强化综合提高阶段";
    stagePercent = 65;
    stageDesc = "熟练掌握泰勒公式与导数定义大招。当前死磕一阶微分方程特解、伴随矩阵性质。";
  }

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div id="stat-card-total-solved" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">今日累计做题</p>
            <h4 className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{totalSolved} <span className="text-xs font-normal text-slate-400">道</span></h4>
          </div>
        </div>

        {/* Metric 2 */}
        <div id="stat-card-accuracy" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">平均正确率</p>
            <h4 className="text-2xl font-bold text-slate-900 font-mono mt-0.5">
              {accuracy}%
            </h4>
          </div>
        </div>

        {/* Metric 3 */}
        <div id="stat-card-streak" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">连续备考天数</p>
            <h4 className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{stats.continuousDays} <span className="text-xs font-normal text-slate-400">天</span></h4>
          </div>
        </div>

        {/* Metric 4 */}
        <div id="stat-card-level" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Trophy className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">大纲能力评定</p>
            <h4 className="text-lg font-bold text-slate-900 truncate mt-0.5">{studyPlanLevelName || "未测评"}</h4>
          </div>
        </div>
      </div>

      {/* Main Stats Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Study Stage Visual Timeline & Goal Details */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                数学二复习深度规划轴
              </h3>
              <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 font-medium rounded-full">
                {examStage.split(" ")[0]}
              </span>
            </div>
            
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              {stageDesc}
            </p>

            {/* Visual Progress Bar */}
            <div className="space-y-4">
              <div className="relative">
                <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-slate-100">
                  <div 
                    style={{ width: `${stagePercent}%` }} 
                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 rounded-full transition-all duration-500"
                  ></div>
                </div>
                {/* Checkpoint Markers */}
                <div className="flex justify-between text-[11px] font-medium text-slate-400 mt-2">
                  <span className={stagePercent >= 25 ? "text-blue-600 font-semibold" : ""}>基础起步 (25%)</span>
                  <span className={stagePercent >= 65 ? "text-blue-600 font-semibold" : ""}>强化方法突破 (65%)</span>
                  <span className={stagePercent >= 90 ? "text-blue-600 font-semibold" : ""}>考前冲刺套卷 (90%)</span>
                </div>
              </div>
            </div>

            {/* Custom Roadmap stages blocks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6">
              <div className={`p-4 rounded-lg border text-xs leading-relaxed ${stagePercent >= 25 ? "bg-slate-50/50 border-slate-200" : "bg-slate-50/20 border-slate-100 opacity-50"}`}>
                <h5 className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className={`w-4 h-4 ${stagePercent >= 25 ? "text-emerald-500" : "text-slate-300"}`} />
                  一轮基础大纲覆盖
                </h5>
                <p className="text-slate-500 text-[11px]">熟透教材与基础讲义公式，完成一轮习题，掌握考点。</p>
              </div>

              <div className={`p-4 rounded-lg border text-xs leading-relaxed ${stagePercent >= 65 ? "bg-blue-50/30 border-blue-100" : "bg-slate-50/20 border-slate-100 opacity-50"}`}>
                <h5 className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className={`w-4 h-4 ${stagePercent >= 65 ? "text-emerald-500" : "text-slate-300"}`} />
                  二轮核心方法融通
                </h5>
                <p className="text-slate-500 text-[11px]">专题突破。强化中值定理中函数辅助项、特征值参数方程解题技巧。</p>
              </div>

              <div className={`p-4 rounded-lg border text-xs leading-relaxed ${stagePercent >= 90 ? "bg-emerald-50/30 border-emerald-100" : "bg-slate-50/20 border-slate-100 opacity-50"}`}>
                <h5 className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className={`w-4 h-4 ${stagePercent >= 90 ? "text-emerald-500" : "text-slate-300"}`} />
                  真题模拟限时训练
                </h5>
                <p className="text-slate-500 text-[11px]">全套真题（近15年）限时 3 小时模拟，攻克压轴题、保持临考状态。</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">目标数二：</span>
              <span className="text-sm font-bold text-red-600 font-mono">{targetScore} <span className="text-[10px] font-normal text-slate-400">分</span></span>
              <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">考纲满分150分</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> 高等数学 (~80%)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span> 线性代数 (~20%)</span>
            </div>
          </div>
        </div>

        {/* Right column: Topic-wise master strengths and weakness list */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-900 flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-indigo-600" />
              考点能力模型分析
            </h3>

            {/* Weak/Strong Insights */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="p-3 bg-emerald-50/40 border border-emerald-100 rounded-lg text-center">
                <span className="block text-[10px] font-semibold text-emerald-700 uppercase">当前最强模块</span>
                <span className="block text-xs font-bold text-slate-800 truncate mt-1">{strongestTopic !== "未确定" ? strongestTopic.split("、")[0] : "暂无测评"}</span>
              </div>
              <div className="p-3 bg-red-50/40 border border-red-100 rounded-lg text-center">
                <span className="block text-[10px] font-semibold text-red-700 uppercase">亟待突围弱项</span>
                <span className="block text-xs font-bold text-slate-800 truncate mt-1">{weakestTopic !== "未确定" ? weakestTopic.split("、")[0] : "暂无测评"}</span>
              </div>
            </div>

            {/* List of subtopics with completion stats */}
            <div className="space-y-3.5">
              {formattedTopics.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span className="truncate pr-2">{item.topic}</span>
                    <span className="font-mono text-slate-500 text-[11px] flex items-center gap-1">
                      正确率: <span className={`font-semibold ${item.rate >= 80 ? "text-emerald-600" : item.rate >= 50 ? "text-slate-800" : item.total > 0 ? "text-red-500" : "text-slate-400"}`}>
                        {item.total > 0 ? `${item.rate}%` : "未做题"}
                      </span>
                      <span className="text-[10px] text-slate-400">({item.correct}/{item.total}题)</span>
                    </span>
                  </div>
                  
                  {/* Miniature progress bar */}
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${item.rate >= 80 ? "bg-emerald-500" : item.rate >= 50 ? "bg-indigo-500" : "bg-red-400"}`}
                      style={{ width: `${item.total > 0 ? item.rate : 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-500 flex items-start gap-2">
            <span className="p-0.5 bg-blue-100 text-blue-700 rounded-full font-bold text-[9px] w-4 h-4 flex items-center justify-center mt-0.5">!</span>
            <span>
              做题数量及正确率会实时调整考点等级与推荐难度，确保每日任务始终运行在此刻“学习区”。
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
