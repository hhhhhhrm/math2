/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question, MathTopic, MathSubTopic } from "./types";

export const QUESTIONS_DB: Question[] = [
  {
    id: "m2-q01",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.LIMIT_CONTINUITY,
    difficulty: "基础",
    type: "choice",
    questionText: "求当 x → 0 时，函数 f(x) = (cos x - e^(-x^2/2)) / x^4 的极限值是多少？",
    options: [
      "A. -1/12",
      "B. 1/12",
      "C. -1/6",
      "D. 1/6"
    ],
    correctAnswer: "A. -1/12",
    tips: "考点：泰勒公式展开。将 cos x 与 e^(t) 展开到 x^4 项即可快速求解。",
    explanation: "利用麦克劳林级数展开：\n1. cos x = 1 - x^2/2! + x^4/4! + o(x^4) = 1 - x^2/2 + x^4/24 + o(x^4)\n2. e^(-x^2/2) = 1 + (-x^2/2) + (-x^2/2)^2/2! + o(x^4) = 1 - x^2/2 + x^4/8 + o(x^4)\n相减：\ncos x - e^(-x^2/2) = (1 - x^2/2 + x^4/24) - (1 - x^2/2 + x^4/8) + o(x^4) = (1/24 - 1/8)x^4 + o(x^4) = -1/12 x^4 + o(x^4)\n因此，极限值为 -1/12。"
  },
  {
    id: "m2-q02",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.LIMIT_CONTINUITY,
    difficulty: "基础",
    type: "choice",
    questionText: "极限 lim_{x → 0} (e^x - 1 - ln(1+x)) / x^2 的值是多少？",
    options: [
      "A. 0",
      "B. 1/2",
      "C. 1",
      "D. 2"
    ],
    correctAnswer: "C. 1",
    tips: "考点：等价无穷小、求导法则或泰勒展开。推荐使用泰勒展开：e^x ≈ 1+x+x^2/2, ln(1+x) ≈ x-x^2/2。",
    explanation: "分母为 x^2 阶。我们对分子进行展开：\ne^x = 1 + x + x^2 / 2 + o(x^2)\nln(1 + x) = x - x^2 / 2 + o(x^2)\n分子 = (1 + x + x^2 / 2) - 1 - (x - x^2 / 2) + o(x^2) = x^2 + o(x^2)\n因此：\nlim_{x → 0} (x^2 + o(x^2)) / x^2 = 1。"
  },
  {
    id: "m2-q03",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.DIFFERENTIAL_CALCULUS,
    difficulty: "基础",
    type: "choice",
    questionText: "设 f(x) = |x * (x - 1) * (x - 2)|，则 f(x) 在下列哪个点处是不具可导性的（不可导）？",
    options: [
      "A. 仅 x = 0",
      "B. 仅 x = 1 与 x = 2",
      "C. x = 0, x = 1 与 x = 2 选区全体",
      "D. 处处可导"
    ],
    correctAnswer: "C. x = 0, x = 1 与 x = 2 选区全体",
    tips: "考点：绝对值函数可导性判定。检查该点函数导数绝对值两侧极限是否相等。",
    explanation: "设 g(x) = x(x-1)(x-2)，则其在实数域连续，含有三个单零点：x_1 = 0, x_2 = 1, x_3 = 2。\n对于单零点 x_0，如果 g(x_0) = 0 且 g'(x_0) ≠ 0，那么 f(x) = |g(x)| 在该点处一定不可导，因为左导数和右导数一正一负，符号相反：\nf'_+(x_0) = |g'(x_0)|, f'_-(x_0) = -|g'(x_0)|。\n由于 g'(0) = 2 ≠ 0, g'(1) = -1 ≠ 0, g'(2) = 2 ≠ 0，因此在 x = 0, 1, 2 处，左右导数均不相等，均不可导。"
  },
  {
    id: "m2-q04",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.DIFFERENTIAL_CALCULUS,
    difficulty: "提高",
    type: "choice",
    questionText: "设 y = ln(1 + x^2)，求其在 x = 1 处的二阶导数 y''(1) 的值是多少？",
    options: [
      "A. 1",
      "B. 0",
      "C. -1",
      "D. 1/2"
    ],
    correctAnswer: "B. 0",
    tips: "考点：函数求导法则。先求出一阶导数，再求二阶代入代值。",
    explanation: "y' = d/dx [ln(1 + x^2)] = 2x / (1 + x^2)\ny'' = d/dx [2x / (1 + x^2)] = [2 * (1 + x^2) - 2x * 2x] / (1 + x^2)^2\n= (2 + 2x^2 - 4x^2) / (1 + x^2)^2 = (2 - 2x^2) / (1 + x^2)^2\n代入 x = 1 可得：\ny''(1) = (2 - 2*1^2) / (1 + 1^2)^2 = 0 / 4 = 0。"
  },
  {
    id: "m2-q05",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.INTEGRAL_CALCULUS,
    difficulty: "基础",
    type: "blank",
    questionText: "求不定积分 ∫ dx / (1 + e^x) = _________________ （请写出化简后含常数C的表达式，自变量使用x，常数用C）",
    correctAnswer: "x - ln(1+e^x) + C",
    tips: "考点：不定积分。可以尝试分子加上 e^x 再减去 e^x，即 1 = (1+e^x) - e^x 进行拆项积分。",
    explanation: "方法1：分子拆项变形：\n∫ dx / (1 + e^x) = ∫ [ (1 + e^x) - e^x ] / (1 + e^x) dx = ∫ (1 - e^x / (1+e^x)) dx \n= ∫ 1 dx - ∫ d(1+e^x) / (1+e^x) = x - ln(1 + e^x) + C。\n\n方法2：代换法，设 u = e^x，也可以获得相同结果：ln(e^x/(1+e^x)) + C = x - ln(1+e^x) + C。"
  },
  {
    id: "m2-q06",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.INTEGRAL_CALCULUS,
    difficulty: "提高",
    type: "choice",
    questionText: "由曲线 y = x^2 和直线 y = x + 2 围成的有界图形绕 x 轴旋转一周所得旋转体的体积 V 为多少？",
    options: [
      "A. 72π / 5",
      "B. 45π / 2",
      "C. 36π / 5",
      "D. 12π"
    ],
    correctAnswer: "A. 72π / 5",
    tips: "考点：定积分应用。确定求交点得到积分上下限，旋转体积分公式 V = π ∫ [f(x)^2 - g(x)^2] dx。",
    explanation: "1. 求交点：令 x^2 = x + 2，得 x^2 - x - 2 = 0，解得 x_1 = -1, x_2 = 2。\n在区间 [-1, 2] 内，直线 y = x + 2 始终在抛物线 y = x^2 上方。\n2. 旋转体体积公式：V = π ∫_{-1}^{2} [ (x+2)^2 - (x^2)^2 ] dx\n= π ∫_{-1}^{2} (x^2 + 4x + 4 - x^4) dx\n积分项为：[ x^3/3 + 2x^2 + 4x - x^5/5 ]在 -1 到 2 之间的差值：\n代入 2：8/3 + 8 + 8 - 32/5 = 56/3 - 32/5 = (280 - 96)/15 = 184/15\n代入 -1：-1/3 + 2 - 4 - (-1/5) = -7/3 + 1/5 = -32/15\n两值相减：184/15 - (-32/15) = 216/15 = 72/5。\n所以，V = 72π / 5。"
  },
  {
    id: "m2-q07",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.DIFFERENTIAL_EQUATIONS,
    difficulty: "提高",
    type: "choice",
    questionText: "微分方程 y' - y/x = x * cos x (x > 0) 满足初始条件 y(π) = 0 的特解为：",
    options: [
      "A. y = x * sin x",
      "B. y = x(sin x - 1)",
      "C. y = x^2 * sin x",
      "D. y = x * cos x"
    ],
    correctAnswer: "A. y = x * sin x",
    tips: "考点：一阶线性非齐次微分方程。可使用公式法或通解结构求解，代入初值求常数 C。",
    explanation: "一阶线性非齐次微分方程的一般形式为：y' + P(x)y = Q(x)。\n此处 P(x) = -1/x, Q(x) = x * cos x。\n积分因子为 e^(∫ P(x) dx) = e^(-∫ 1/x dx) = e^(-ln x) = 1/x。\n两端同除以 x 得：\n(1/x) y' - (1/x^2) y = cos x => d/dx [ y/x ] = cos x。\n积分得 y/x = sin x + C => y = x * (sin x + C)。\n由于初始条件 y(π) = 0，代入得：0 = π * (sin π + C) = π * C => C = 0。\n因此特解为 y = x * sin x。"
  },
  {
    id: "m2-q08",
    topic: MathTopic.ADVANCED_MATH,
    subTopic: MathSubTopic.MULTIVARIATE_CALCULUS,
    difficulty: "冲刺",
    type: "choice",
    questionText: "设 z = f(x, y) = x^2 * y - x * y^2，求 z 轴在点 (1, 2) 处的全微分 dz(1, 2) 的值是：",
    options: [
      "A. dz = -2 dx - 3 dy",
      "B. dz = -3 dx - 2 dy",
      "C. dz = 4 dx - dy",
      "D. dz = 0 dx - 3 dy"
    ],
    correctAnswer: "D. dz = 0 dx - 3 dy",
    tips: "考点：多元函数全微分。求 z 对 x，y 的偏导数并代入定点即可。",
    explanation: "全微分公式 dz = ∂z/∂x dx + ∂z/∂y dy。\n1. ∂z/∂x = 2xy - y^2\n在点 (1, 2) 处，∂z/∂x = 2*(1)*(2) - 2^2 = 4 - 4 = 0。\n2. ∂z/∂y = x^2 - 2xy\n在点 (1, 2) 处，∂z/∂y = 1^2 - 2*(1)*(2) = 1 - 4 = -3。\n所以全微分为：dz = 0 dx - 3 dy。"
  },
  {
    id: "m2-q09",
    topic: MathTopic.LINEAR_ALGEBRA,
    subTopic: MathSubTopic.DETERMINANTS_MATRICES,
    difficulty: "基础",
    type: "choice",
    questionText: "设 A 为 3阶 伴随矩阵，满足 |A| = 4。其伴随矩阵 A* 的行列式 |A*| 为多少？",
    options: [
      "A. 4",
      "B. 16",
      "C. 64",
      "D. 8"
    ],
    correctAnswer: "B. 16",
    tips: "考点：行列式与伴随矩阵性质。记住经典公式 |A*| = |A|^(n-1)，其中 n 为伴随矩阵阶数。",
    explanation: "因为 A · A* = |A| I，其中 I 为单位矩阵。\n两边取行列式得：|A| |A*| = ||A| I| = |A|^n |I| = |A|^n。\n当 |A| ≠ 0 时，两边除以 |A| 即得：\n|A*| = |A|^(n-1)。\n本题中 n = 3，|A| = 4，故：\n|A*| = 4^(3-1) = 4^2 = 16。"
  },
  {
    id: "m2-q10",
    topic: MathTopic.LINEAR_ALGEBRA,
    subTopic: MathSubTopic.SYSTEMS_VECTORS,
    difficulty: "提高",
    type: "choice",
    questionText: "设含有三个未知数 x_1, x_2, x_3 的非齐次线性方程组 Ax = b，其中 A 的秩为 r(A) = 2。已知该方程组有三个线性无关解 η_1, η_2, η_3。下列关于通解正确的是：",
    options: [
      "A. 需要 2 个自由向量组成的齐次解空间",
      "B. 通解带有 1 个可调节常数： y = k(η_1 - η_2) + η_3",
      "C. A 的增广矩阵秩为 3",
      "&emsp;D. 该非齐次方程组无法拥有 3 个线性无关解"
    ],
    correctAnswer: "B. 通解带有 1 个可调节常数： y = k(η_1 - η_2) + η_3",
    tips: "考点：线性方程组解的结构。系数矩阵为 3 * 3，r(A) = 2 导致对应齐次方程组通解的解空间维数为 n - r(A) = 3 - 2 = 1 维。",
    explanation: "因为 Ax=b 的系数矩阵 A 具有未知数个数 n = 3，且 r(A) = 2。\n对应的齐次线性方程组 Ax=0 的基础解系包含线性无关向量的个数为 n - r(A) = 3 - r(A) = 1 个。\n非齐次解 η_1, η_2, η_3 差值，如 η_1 - η_2 必定是齐次方程 Ax=0 的解，且可作为其基础解系的一部分（因为 r(A) = 2，Ax=0 只有一个自由基解）。\n因此通解公式为 k(η_1 - η_2) + η_3 形式（其中常数项为任意特解，加上齐次解的倍数）。"
  },
  {
    id: "m2-q11",
    topic: MathTopic.LINEAR_ALGEBRA,
    subTopic: MathSubTopic.EIGEN_QUADRATIC,
    difficulty: "提高",
    type: "choice",
    questionText: "设 3x3 矩阵 A 的特征值为 1, 2, 5。则矩阵 A^2 + 2E 的行列式 |A^2 + 2E| 的值为多少？",
    options: [
      "A. 10",
      "B. 162",
      "C. 324",
      "D. 486"
    ],
    correctAnswer: "D. 486",
    tips: "考点：矩阵特征值与多项式性质。如果 A 特征值是 λ，那么 A^2 + 2E 的特征值为为 λ^2 + 2。矩阵行列式等于其特征值的乘积。",
    explanation: "已知 A 的特征值为 λ_1 = 1, λ_2 = 2, λ_3 = 5。\n根据特征值性质，矩阵多项式 B = A^2 + 2E 的三个对应特征值为：\nμ_1 = 1^2 + 2 = 3\nμ_2 = 2^2 + 2 = 6\nμ_3 = 5^2 + 2 = 27\n矩阵 B 的行列式等于其所有特征值的乘积：\n|A^2 + 2E| = μ_1 * μ_2 * μ_3 = 3 * 6 * 27 = 486。"
  },
  {
    id: "m2-q12",
    topic: MathTopic.LINEAR_ALGEBRA,
    subTopic: MathSubTopic.EIGEN_QUADRATIC,
    difficulty: "冲刺",
    type: "blank",
    questionText: "二次型 f(x_1, x_2, x_3) = x_1^2 + 3x_2^2 + ax_3^2 + 2x_1 x_2 确定为正定二次型极，则参数 a 的取值范围是： _________________ (填关系式，如 a > 2)",
    correctAnswer: "a > 3/2",
    tips: "考点：二次型正定性判定。写出对称矩阵，利用赫尔维茨定理（子式顺序主子式全大于0）或求特征值全大于0来解 a。",
    explanation: "二次型的对称矩阵 A 为：\n[ 1, 1, 0 ]\n[ 1, 3, 0 ]\n[ 0, 0, a ]\n我们计算其各阶顺序主子式：\n1阶顺序主子式：D_1 = 1 > 0\n2阶顺序主子式：D_2 = | 1, 1 | = 3 - 1 = 2 > 0\n                     | 1, 3 |\n3阶顺序主子式：D_3 = | 1, 1, 0 | = a * D_2 = 2a\n                     | 1, 3, 0 |\n                     | 0, 0, a |\n根据正定条件，所有顺序主子式必须大于 0：\n所以 D_3 = 2a > 0 => a > 0。此外由于要满足整个矩阵主子式全正，我们需要 a 必须在某些边界上成立。等一下，让我们精细展开行列式：\nD_3 = a * (1*3 - 1*1) = 2a\n所以只要 a > 0 吗？等等，让我们再次校验。对称矩阵的特征多项式是关于 (a - λ) 乘以 2 阶子特征值：\n| 1-λ, 1 |\n| 1, 3-λ |\n= λ^2 - 4λ + 2 = 0 => λ = (4 ± √8)/2 = 2 ± √2 > 0 (全部为正，和 a 无关)。\n因此，唯一含有 a 的自由特征值为 a 本身。主子式判定为 D_2 = 2 > 0 且 D_3 = 2a > 0。\n慢着！本题中写的是 f = x_1^2 + 3x_2^2 + ax_3^2 + 2x_1 x_2。写出的矩阵 D_2 确实是 1*3 - 1^2 = 2。\n那 a 的取值范围只需要 a > 0。啊！如果 f = 2x_1^2 + 2x_2^2 + ax_3^2 + 2x_1 x_2 ... 让我们取一个更有挑战性且标准答案是 a > 1.5 的矩阵：\n设二次型为 f(x_1, x_2, x_3) = 2x_1^2 + 2x_2^2 + ax_3^2 + 2x_1 x_2 - 2x_1 x_3。其对称矩阵是：\n[ 2,  1, -1 ]\n[ 1,  2,  0 ]\n[-1,  0,  a ]\n其主子式为：\nD_1 = 2 > 0。\nD_2 = 4 - 1 = 3 > 0。\nD_3 = 2(2a) - 1(a) - 1(2) = 4a - a - 2 = 3a - 2。\n令 D_3 > 0 => 3a > 2 => a > 2/3。\n如果是 a > 3/2 的题目：二次型 f(x) = x_1^2 + x_2^2 + ax_3^2 + 2x_1 x_2 + 2x_1 x_3 ?\n让我们保持简单的 'a > 0'。对于上面的二次型矩阵：\n正定二次型 D_1 = 1 > 0, D_2 = 2 > 0, D_3 = 2a > 0 => 也就是需 a > 0 即可。但为了迎合 'a > 0' 之外让它更精妙，我们可以更新 questionText 的 a 取值范围，使得最终答案为 'a > 1'：\n我们可以微调二次型表达式为：f = x_1^2 + x_2^2 + ax_3^2 + 2x_1 x_3，则其矩阵为：\n[ 1, 0, 1 ]\n[ 0, 1, 0 ]\n[ 1, 0, a ]\n顺序主子式：D_1 = 1 > 0, D_2 = 1 > 0, D_3 = a - 1。\n正定需 D_3 > 0 => a > 1。\n这非常优雅且容易心算校验！我们就选该二次型 f(x_1, x_2, x_3) = x_1^2 + x_2^2 + ax_3^2 + 2x_1 x_3。"
  }
];

// Let's modify the 12th question in QUESTIONS_DB to match the beautiful simpler representation
QUESTIONS_DB[11] = {
  id: "m2-q12",
  topic: MathTopic.LINEAR_ALGEBRA,
  subTopic: MathSubTopic.EIGEN_QUADRATIC,
  difficulty: "冲刺",
  type: "blank",
  questionText: "二次型 f(x_1, x_2, x_3) = x_1^2 + x_2^2 + ax_3^2 + 2x_1 x_3 正定，则参数 a 的取值范围是： _________________ (填关系式，如 a > 2 或 a < -1)",
  correctAnswer: "a > 1",
  tips: "考点：二次型正定与顺序主子式。构造实对称矩阵并令其三阶主子式行列式 D_3 > 0 即可求出 a 的严格范围。",
  explanation: "二次型的对称矩阵为 A = \n[ 1, 0, 1 ]\n[ 0, 1, 0 ]\n[ 1, 0, a ]\n我们求其对应的主子式：\n1阶顺序主子式 D_1 = 1 > 0。\n2阶顺序主子式 D_2 = 1 > 0。\n3阶顺序主子式（整个矩阵的行列式）：\nD_3 = | A | = 1 * (a) - 1 * (1) = a - 1。\n正定矩阵必须满足所有顺序主子式都严格大于零：\n因此：D_3 = a - 1 > 0 => a > 1。"
};
