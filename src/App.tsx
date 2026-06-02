/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { MathTopic, MathSubTopic, Question, UserAssessment, StudyPlan, SavedWrongQuestion, UserStats } from "./types";
import { Dashboard } from "./components/Dashboard";
import { AssessmentWizard } from "./components/AssessmentWizard";
import { DailyTasks } from "./components/DailyTasks";
import { WrongQuestions } from "./components/WrongQuestions";
import { AITutorChat } from "./components/AITutorChat";
import { 
  Trophy, 
  Flame, 
  Activity, 
  BookOpen, 
  FileEdit, 
  Heart, 
  MessageSquare, 
  CheckCircle, 
  Compass, 
  HelpCircle,
  Menu,
  X,
  Target
} from "lucide-react";

const ROMANTIC_QUOTES = [
  "wyl宝贝今天也是满分的一天！",
  "积分算不出没关系，还有我兜底！",
  "就算行列式算到头秃，你在我心里也是最美的！",
  "今天也要元气满满哦，做不完就罚我请你喝奶茶！",
  "距离研究生又近了一步，wyl冲鸭！"
];

export default function App() {
  const [randomQuote, setRandomQuote] = useState("");

  useEffect(() => {
    setRandomQuote(ROMANTIC_QUOTES[Math.floor(Math.random() * ROMANTIC_QUOTES.length)]);
  }, []);
  // Mobile menu indicator state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active Tab: "dashboard" | "tasks" | "assess" | "wrong" | "chat"
  const [activeTab, setActiveTab] = useState<"dashboard" | "tasks" | "assess" | "wrong" | "chat">("dashboard");

  // Local Storage states with hydration on mount
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);
  const [savedAssessment, setSavedAssessment] = useState<UserAssessment | null>(null);
  const [savedWrongQuestions, setSavedWrongQuestions] = useState<SavedWrongQuestion[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalQuestionsSolved: 0,
    correctCount: 0,
    continuousDays: 1, // Default baseline streak
    weeklyAccuracy: [
      { date: "周一", rate: 75 },
      { date: "周二", rate: 80 },
      { date: "周三", rate: 60 },
      { date: "周四", rate: 70 },
      { date: "周五", rate: 85 },
      { date: "周六", rate: 90 },
      { date: "周日", rate: 0 } // Active today placeholder
    ],
    topicStrengths: {
      [MathSubTopic.LIMIT_CONTINUITY]: { total: 0, correct: 0 },
      [MathSubTopic.DIFFERENTIAL_CALCULUS]: { total: 0, correct: 0 },
      [MathSubTopic.INTEGRAL_CALCULUS]: { total: 0, correct: 0 },
      [MathSubTopic.MULTIVARIATE_CALCULUS]: { total: 0, correct: 0 },
      [MathSubTopic.DIFFERENTIAL_EQUATIONS]: { total: 0, correct: 0 },
      [MathSubTopic.DETERMINANTS_MATRICES]: { total: 0, correct: 0 },
      [MathSubTopic.SYSTEMS_VECTORS]: { total: 0, correct: 0 },
      [MathSubTopic.EIGEN_QUADRATIC]: { total: 0, correct: 0 },
    }
  });

  // Load from local storage
  useEffect(() => {
    try {
      const planHydrated = localStorage.getItem("kaoyan_math2_active_plan");
      const assessHydrated = localStorage.getItem("kaoyan_math2_assessment");
      const wrongHydrated = localStorage.getItem("kaoyan_math2_wrong_questions");
      const statsHydrated = localStorage.getItem("kaoyan_math2_stats");

      if (planHydrated) setActivePlan(JSON.parse(planHydrated));
      if (assessHydrated) setSavedAssessment(JSON.parse(assessHydrated));
      if (wrongHydrated) setSavedWrongQuestions(JSON.parse(wrongHydrated));
      if (statsHydrated) setStats(JSON.parse(statsHydrated));
    } catch (e) {
      console.error("Error hydrating local storage:", e);
    }
  }, []);

  // Update specific plan and assessment
  const handlePlanGenerated = (plan: StudyPlan, assessment: UserAssessment) => {
    setActivePlan(plan);
    setSavedAssessment(assessment);
    localStorage.setItem("kaoyan_math2_active_plan", JSON.stringify(plan));
    localStorage.setItem("kaoyan_math2_assessment", JSON.stringify(assessment));
    
    // Switch to dashboard or tasks
    setActiveTab("dashboard");
  };

  // Record solved status and update Topic strengths percentages dynamically
  const handleQuestionSolved = (questionId: string, isCorrect: boolean, updateStats: boolean) => {
    // We import from QUESTIONS_DB to map subtopics
    import("./questionsData").then(({ QUESTIONS_DB }) => {
      const q = QUESTIONS_DB.find(item => item.id === questionId);
      if (!q) return;

      const sub = q.subTopic;

      setStats(prev => {
        const subData = prev.topicStrengths[sub] || { total: 0, correct: 0 };
        const updatedSub = {
          total: subData.total + (updateStats ? 1 : 0),
          correct: subData.correct + (isCorrect && updateStats ? 1 : 0)
        };

        const newStats = {
          ...prev,
          totalQuestionsSolved: prev.totalQuestionsSolved + (updateStats ? 1 : 0),
          correctCount: prev.correctCount + (isCorrect && updateStats ? 1 : 0),
          topicStrengths: {
            ...prev.topicStrengths,
            [sub]: updatedSub
          }
        };

        // Persist
        localStorage.setItem("kaoyan_math2_stats", JSON.stringify(newStats));
        return newStats;
      });
    });
  };

  // Add question to mistakes book
  const handleSaveWrongQuestion = (questionId: string, note: string) => {
    const freshWrong: SavedWrongQuestion = {
      questionId,
      savedAt: new Date().toISOString(),
      userNote: note,
      completedCount: 0
    };

    setSavedWrongQuestions(prev => {
      // Avoid duplicate
      const filtered = prev.filter(item => item.questionId !== questionId);
      const updated = [freshWrong, ...filtered];
      localStorage.setItem("kaoyan_math2_wrong_questions", JSON.stringify(updated));
      return updated;
    });
  };

  // Remove question from mistakes book
  const handleRemoveWrongQuestion = (questionId: string) => {
    setSavedWrongQuestions(prev => {
      const updated = prev.filter(item => item.questionId !== questionId);
      localStorage.setItem("kaoyan_math2_wrong_questions", JSON.stringify(updated));
      return updated;
    });
  };

  // Edit notes of mistake item
  const handleUpdateWrongNote = (questionId: string, note: string) => {
    setSavedWrongQuestions(prev => {
      const updated = prev.map(item => {
        if (item.questionId === questionId) {
          return { ...item, userNote: note };
        }
        return item;
      });
      localStorage.setItem("kaoyan_math2_wrong_questions", JSON.stringify(updated));
      return updated;
    });
  };

  // Fast score summary values
  const targetVal = savedAssessment?.targetScore || 115;
  const currentLevelName = activePlan?.levelName || "未测评 (推荐进入规划中自测)";

  return (
    <div className="min-h-screen md:h-screen w-full bg-slate-50 text-slate-900 font-sans md:flex overflow-hidden">
      
      {/* Mobile Branding Header */}
      <header className="md:hidden bg-white border-b border-slate-200 sticky top-0 z-50 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center font-bold text-white text-base">
            ❤
          </div>
          <div>
            <h1 className="text-xs font-bold tracking-tight text-slate-800 font-display">
              wyl的专属考研助手
            </h1>
            <p className="text-[9px] text-slate-400">男朋友倾心打造 · 陪你上岸</p>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <button 
          id="btn-mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-slate-600 hover:text-slate-900 focus:outline-none"
        >
          {mobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
        </button>
      </header>

      {/* Mobile Navigation Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 py-3 space-y-1.5 sticky top-[53px] z-45">
          {[
            { id: "dashboard", label: "学习看板", icon: Activity },
            { id: "tasks", label: "每日刷题", icon: BookOpen },
            { id: "assess", label: "智能规划测评", icon: Compass },
            { id: "wrong", label: "我的错题本", icon: Heart },
            { id: "chat", label: "AI 伴学答疑", icon: MessageSquare },
          ].map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-mobile-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs rounded-xl font-medium transition ${
                  isActive 
                    ? "bg-slate-100 text-slate-900" 
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <IconComp className="w-4 h-4 text-slate-500" />
                {tab.label}
                {tab.id === "wrong" && savedWrongQuestions.length > 0 && (
                  <span className="ml-auto bg-red-100 text-red-700 font-bold text-[9px] px-1.5 py-0.2 rounded-full font-mono">
                    {savedWrongQuestions.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Deskop Left Sidebar Navigation */}
      <nav className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col p-6 h-full justify-between shrink-0 select-none">
        <div className="space-y-8">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center shadow-xs">
              <span className="text-white font-bold text-[15px] font-sans">❤</span>
            </div>
            <div>
              <span className="text-[15px] font-bold tracking-tight text-slate-800">wyl专属考研助手</span>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider uppercase mt-0.2">LOVE WYL V2026</p>
            </div>
          </div>
          
          {/* Sidebar Menu Items */}
          <div className="space-y-1">
            {[
              { id: "dashboard", label: "学习看板", icon: Activity, hookId: "tab-dashboard" },
              { id: "tasks", label: "每日刷题", icon: BookOpen, hookId: "tab-tasks" },
              { id: "assess", label: "智能规划测评", icon: Compass, hookId: "tab-assess" },
              { id: "wrong", label: "我的错题本", icon: Heart, hookId: "tab-wrong" },
              { id: "chat", label: "AI 伴学答疑", icon: MessageSquare, hookId: "tab-chat" },
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={tab.hookId}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs transition duration-150 cursor-pointer ${
                    isActive 
                      ? "bg-rose-50/60 text-rose-600 font-semibold border-none" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <IconComp className={`w-4 h-4 transition ${isActive ? "text-rose-500" : "text-slate-400"}`} />
                  <span>{tab.label}</span>
                  {tab.id === "wrong" && savedWrongQuestions.length > 0 && (
                    <span className="ml-auto bg-red-100 text-red-700 font-bold text-[9px] px-1.5 py-0.2 rounded-full font-mono">
                      {savedWrongQuestions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Status Info Card at bottom */}
        <div className="mt-auto space-y-4">
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100/60">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">备考进度</p>
            <p className="text-xs font-bold text-slate-800">{currentLevelName.split(" ")[0]}</p>
            
            {/* Minimalist Progress bar */}
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div 
                className="bg-rose-400 h-full transition-all duration-300"
                style={{ width: `${activePlan ? "45%" : "15%"}` }}
              ></div>
            </div>
            
            {/* Mini details list */}
            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 font-mono">
              <span>倒计时: 154天</span>
              <span>奖励: 🌸{(stats.correctCount * 15) || 0} 朵红花</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Panel Content Area (Right Side) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-full">
        
        {/* Top Header Bar on desktop */}
        <header className="h-20 bg-white border-b border-slate-200 hidden md:flex items-center justify-between px-8 shrink-0">
          <div>
            <h1 className="text-sm font-bold text-slate-800 font-display flex items-center gap-2">
              欢迎回来，最最可爱的 wyl
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-medium">数学二 (Kaoyan Math II)</span>
            </h1>
            <p className="text-[11px] text-rose-400 mt-0.5 font-medium">
              💌 {randomQuote}
            </p>
          </div>

          {/* Stat widgets on Header Right */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 pr-4 border-r border-slate-100 font-sans">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <div>
                <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">备考坚持</p>
                <p className="text-[11px] font-bold text-slate-800 font-mono mt-0.2">{stats.continuousDays} 天</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-4 border-r border-slate-100">
              <Trophy className="w-4 h-4 text-indigo-500" />
              <div>
                <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">目标分数</p>
                <p className="text-[11px] font-bold text-slate-800 font-mono mt-0.2">{targetVal} 分</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">专属小红花</p>
                <p className="text-[11px] font-bold text-rose-500 font-mono mt-0.2">🌸 {(stats.correctCount * 15) || 0} 朵</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                <div className="w-full h-full bg-gradient-to-tr from-rose-100 to-pink-100 flex items-center justify-center font-bold text-[10px] text-rose-500 font-mono">
                  wyl
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab View Scroller */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative math-grid-bg">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
            
            {/* Welcome banner triggered if no plan created yet */}
            {!activePlan && activeTab !== "assess" && (
              <div id="welcome-assess-banner" className="bg-white rounded-2xl border border-slate-205 border-dashed p-6 text-center md:text-left md:flex items-center justify-between gap-5 shadow-2xs">
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center justify-center md:justify-start gap-1.5">
                    <Target className="w-4.5 h-4.5 text-rose-500" />
                    如何快速获得大纲科学日刷数量规划？
                  </h3>
                  <p className="text-xs text-slate-500 max-w-2xl leading-relaxed font-sans">
                    欢迎！数二不考《概率论》，但《高等数学》对微积分几何应用和微分方程特解的要求比数一更尖锐。通过智能诊断测评，AI能为您的功底量身定投基础、提高与冲刺阶段真题。
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("assess")}
                  className="mt-4 md:mt-0 bg-rose-500 text-white font-bold text-xs px-4.5 py-2.5 rounded-xl hover:bg-rose-600 transition-colors shadow-2xs shrink-0 cursor-pointer"
                >
                  去智能大纲诊断测评
                </button>
              </div>
            )}

            {/* Render selected component */}
            <div className="transition-opacity duration-200">
              {activeTab === "dashboard" && (
                <Dashboard 
                  stats={stats} 
                  targetScore={targetVal} 
                  studyPlanLevelName={currentLevelName} 
                />
              )}

              {activeTab === "tasks" && (
                <DailyTasks 
                  studyPlan={activePlan}
                  onQuestionSolved={handleQuestionSolved}
                  onSaveWrongQuestion={handleSaveWrongQuestion}
                  savedWrongQuestionIds={savedWrongQuestions.map(wq => wq.questionId)}
                  stats={stats}
                />
              )}

              {activeTab === "assess" && (
                <AssessmentWizard 
                  onPlanGenerated={handlePlanGenerated}
                  currentPlan={activePlan}
                  savedAssessment={savedAssessment}
                />
              )}

              {activeTab === "wrong" && (
                <WrongQuestions 
                  wrongQuestions={savedWrongQuestions}
                  onRemoveWrongQuestion={handleRemoveWrongQuestion}
                  onUpdateWrongNote={handleUpdateWrongNote}
                />
              )}

              {activeTab === "chat" && (
                <AITutorChat />
              )}
            </div>

          </div>
        </div>

        {/* Global Footer info bar block */}
        <footer className="border-t border-slate-200 bg-rose-50 py-3.5 px-6 text-center md:text-left text-[10px] text-rose-400 flex flex-col md:flex-row justify-between gap-2 shrink-0 select-none">
          <p>❤ 为全世界最可爱的 wyl 专属打造的考研数学神器</p>
          <p>每天都在为你加油，做不出来大不了我养你啊！</p>
        </footer>

      </div>

    </div>
  );
}
