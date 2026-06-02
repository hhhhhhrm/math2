/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum MathTopic {
  ADVANCED_MATH = "高等数学",
  LINEAR_ALGEBRA = "线性代数"
}

export enum MathSubTopic {
  LIMIT_CONTINUITY = "函数、极限、连续",
  DIFFERENTIAL_CALCULUS = "一元函数微分学",
  INTEGRAL_CALCULUS = "一元函数积分学",
  DIFFERENTIAL_EQUATIONS = "常微分方程",
  MULTIVARIATE_CALCULUS = "多元函数微积分学",
  DETERMINANTS_MATRICES = "行列式与矩阵",
  SYSTEMS_VECTORS = "线性方程组与向量",
  EIGEN_QUADRATIC = "特征值特征向量与二次型"
}

export interface Question {
  id: string;
  topic: MathTopic;
  subTopic: MathSubTopic;
  difficulty: "基础" | "提高" | "冲刺"; // Low, Medium, High matching level 1, 2, 3
  type: "choice" | "blank";
  questionText: string;
  options?: string[]; // Only for choice
  correctAnswer: string;
  explanation: string; // Static standard explanation
  tips?: string; // Quick hint
}

export interface UserAssessment {
  currentStage: string; // "大三备考" | "二战备考" | "在职备考"
  mathBase: "跨考零基础" | "基础一般(过四级)" | "基础较好(过六级/重本)" | "高分冲刺";
  dailyStudyHours: number; // Hours / day
  targetScore: number; // Target score (out of 150)
  completedCalculus: boolean;
  completedLinAlg: boolean;
  weakSubTopics: MathSubTopic[];
}

export interface StudyPlan {
  level: number; // 1 (Intro), 2 (Basic), 3 (Medium), 4 (Advanced)
  levelName: string; // e.g. "数二青铜起步级", "数二白银巩固级", "数二黄金提高级", "数二星耀通关级"
  dailyTaskCount: number; // How many questions per day
  focusRatioCalculus: number; // e.g. 80 (80% Advanced Math)
  focusRatioLinAlg: number; // e.g. 20 (20% Linear Algebra)
  stageName: string; // active master stage: e.g. "基础精调夯实期"
  curriculumSyllabus: string[]; // Key areas to focus on right now
  aiAnalysisText: string; // Generated personalized AI comments
}

export interface DailyTask {
  date: string; // YYYY-MM-DD
  questions: string[]; // List of question IDs for today
  completedQuestionIds: string[]; // Which ones are solved correctly
  incorrectQuestionIds: string[]; // Failed attempts
  isCompleted: boolean; // Fully completed status
}

export interface SavedWrongQuestion {
  questionId: string;
  savedAt: string;
  userNote: string;
  completedCount: number;
}

export interface UserStats {
  totalQuestionsSolved: number;
  correctCount: number;
  continuousDays: number; // Streak day count
  weeklyAccuracy: { date: string; rate: number }[];
  topicStrengths: Record<MathSubTopic, { total: number; correct: number }>;
}
