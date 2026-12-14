---
name: algorithm-index
description: Find quantum algorithms and read their references for speedups, assumptions and sources.
---

# 量子算法索引(Quantum Algorithm Zoo)

本表列出 74 条量子算法。讨论复杂度、加速比和适用条件前，用 `read` 打开本技能目录下的
`references/<slug>.md`，例如 HHL 对应 `references/linear-systems.md`。查最新进展时再核对文献。

标记写的是一个实例怎么跑:`[本地可搭]` 有现成工具/技能能搭出可跑实例;`[部分可搭]` 能搭核心子程序或小例;`[工具可跑]` 没有配方,但小实例的 oracle 能用门搭出来,走 QuSpect 工具;`[本地模拟]` 小实例要在本地环境用 qiskit-aer 或 qutip(oracle 写成矩阵、超过工具的比特上限,或连续时间演化);`[规模过大]` 能体现算法的实例超出模拟器规模,讲透原理,至多跑缩小的子程序。后三个标记按算法结构估计,不是逐条跑过的结论,动手前先算比特数。

**条目是 2026-08-09 的快照。** 问「目前最好」「最优」「最新进展」时,读完条目再查论文,看此后有没有新结果;有就以新结果为准,并说明快照写的是什么、哪篇论文更新了它。条目里的「Since the snapshot」一节记着已知的更新。

Zoo 只收独立算法,**没有 VQE/QFT/QPE 这类子程序的条目**,别在本索引里找:Grover、Bell/GHZ、QFT 配方见 `skill({"name":"circuit-recipes"})`,VQE/QAOA 见 `skill({"name":"variational"})`。QPE 目前没有配方:用 `build_qft(inverse=True)` 的门序列加上每个计数比特一组受控幂自己搭,读数规则见 circuit-recipes 的 `references/qft.md`。

## Algebraic and Number Theoretic Algorithms
- **factoring** [部分可搭] — Shor 算法,多项式时间分解 n 位整数的质因数,破解 RSA;核心是阶查找归约到 QFT。(加速:Superpolynomial)
- **discrete-log** [本地模拟] — Shor 类算法,多项式时间求离散对数,破解 DSA/ECDSA 与 Diffie-Hellman 密钥交换。(加速:Superpolynomial)
- **pell-s-equation** [规模过大] — 求解佩尔方程 x²-dy²=1,归约到实二次域的隐子群,超多项式加速。(加速:Superpolynomial)
- **principal-ideal** [规模过大] — 判定理想是否主理想并求生成元,归约到隐子群,超多项式加速。(加速:Superpolynomial)
- **unit-group** [规模过大] — 计算数域的单位群,归约到隐子群,超多项式加速。(加速:Superpolynomial)
- **class-group** [规模过大] — 计算数域的理想类群,归约到隐子群,超多项式加速。(加速:Superpolynomial)
- **gauss-sums** [本地模拟] — 估计有限域上的高斯和,超多项式加速;与数论深层结构相关。(加速:Superpolynomial)
- **primality-proving** [本地模拟] — 为 n 位数给出素性证明;量子相对经典有多项式加速。(加速:Polynomial)
- **solving-exponential-congruences** [规模过大] — 求解有限域上的指数同余方程,量子有多项式加速。(加速:Polynomial)
- **matrix-elements-and-multiplicity-coefficients-of-group-representations** [本地模拟] — 计算群表示的矩阵元与重数(如 Clebsch-Gordan)系数,超多项式加速。(加速:Superpolynomial)
- **verifying-matrix-products** [本地模拟] — 验证 AB=C 是否成立,量子游走给出优于经典的多项式加速。(加速:Polynomial)
- **subset-sum** [工具可跑] — 子集和判定问题(NP 完全),量子给出对暴力搜索的多项式加速。(加速:Polynomial)
- **decoding** [本地模拟] — 经典纠错码的译码问题,量子对某些码给出加速;加速幅度随码而异。(加速:Varies)
- **quantum-cryptanalysis** [工具可跑] — 量子密码分析总目,除 Shor 破公钥外,还含对对称密码/哈希的 Grover 与 Simon 类攻击。(加速:Various)

## Oracular Algorithms
- **searching** [本地可搭] — Grover 算法,无序 N 项搜索用 O(√N) 次 oracle 查询,对经典有平方加速。(加速:Polynomial)
- **abelian-hidden-subgroup** [部分可搭] — 阿贝尔隐子群问题,QFT 求解;是 Shor 因数分解、离散对数的共同数学母题。(加速:Superpolynomial)
- **non-abelian-hidden-subgroup** [本地模拟] — 非阿贝尔隐子群问题,涵盖图同构与某些格问题;一般情形仍是开放难题。(加速:Superpolynomial)
- **bernstein-vazirani** [本地可搭] — 一次 oracle 查询确定隐藏比特串 s(经典要 n 次);量子并行的经典教学例。(加速:Polynomial Directly, Superpolynomial Recursively)
- **deutsch-jozsa** [本地可搭] — 一次查询判定 oracle 是常值还是平衡函数;最早展示量子指数优势的算法。(加速:Exponential over P, none over BPP)
- **formula-evaluation** [本地模拟] — 布尔公式(如 NAND 树)求值,量子游走对经典有多项式加速;与博弈树搜索相关。(加速:Polynomial)
- **hidden-shift** [工具可跑] — 求两函数间的隐藏移位量,对某些函数类有超多项式加速。(加速:Superpolynomial)
- **polynomial-interpolation** [本地模拟] — 有限域上多项式插值(求系数),量子查询复杂度依情形优于经典。(加速:Varies)
- **pattern-matching** [工具可跑] — 字符串模式匹配:最坏情形用 Grover 配合确定性采样,查询数约 √n+√m,是平方级加速;平均情形在 m 大于 log n 量级时,用推广的 Kuperberg 筛才有超多项式加速。(加速:Superpolynomial)
- **ordered-search** [本地模拟] — 有序表中搜索,量子仅在常数因子上优于经典二分;最优约 0.221 log₂N 次查询(下界 ln2/π,2026 年已由精确算法达到)。(加速:Constant factor)
- **graph-properties-in-the-adjacency-matrix-model** [工具可跑] — 邻接矩阵 oracle 下判定图性质(连通/二分等),Grover/游走给多项式加速。(加速:Polynomial)
- **graph-properties-in-the-adjacency-list-model** [本地模拟] — 邻接表 oracle 下判定图性质,针对稀疏图的多项式量子加速。(加速:Polynomial)
- **welded-tree** [本地模拟] — 焊接树穿越问题,连续时间量子游走给出对经典的指数级加速的经典范例。(加速:Superpolynomial)
- **collision-finding-and-element-distinctness** [本地模拟] — 碰撞查找与元素不同性,量子游走给出优于 Grover 的加速;对哈希碰撞攻击相关。(加速:Polynomial)
- **graph-collision** [本地模拟] — 图碰撞问题,作为许多图算法的子程序;量子游走给出多项式加速。(加速:Polynomial)
- **matrix-commutativity** [本地模拟] — 判定一组矩阵是否两两可交换,量子游走给出多项式加速。(加速:Polynomial)
- **group-commutativity** [本地模拟] — 判定黑箱群是否阿贝尔(可交换),量子有多项式加速。(加速:Polynomial)
- **hidden-nonlinear-structures** [本地模拟] — 求解隐藏的非线性结构(如隐藏多项式),对某些情形超多项式加速。(加速:Superpolynomial)
- **center-of-radial-function** [规模过大] — 求径向(球对称)函数的中心,量子有多项式加速。(加速:Polynomial)
- **group-order-and-membership** [本地模拟] — 黑箱群的阶计算与成员判定,超多项式加速。(加速:Superpolynomial)
- **group-isomorphism** [本地模拟] — 判定两个群是否同构,某些群类上超多项式加速。(加速:Superpolynomial)
- **statistical-difference** [本地模拟] — 估计两分布的统计差异,量子有多项式加速。(加速:Polynomial)
- **finite-rings-and-ideals** [规模过大] — 有限环与理想的结构计算(如求幂零根),超多项式加速。(加速:Superpolynomial)
- **counterfeit-coins** [工具可跑] — 用天平找出假币(称重 oracle),量子对经典称重次数有多项式加速。(加速:Polynomial)
- **matrix-rank** [本地模拟] — 估计矩阵的秩,量子对经典有多项式加速。(加速:Polynomial)
- **matrix-multiplication-over-semirings** [工具可跑] — 半环(如布尔/热带)上的矩阵乘法,量子有多项式加速;与最短路等相关。(加速:Polynomial)
- **subset-finding** [本地模拟] — 找满足给定关系的 k 元子集(k-distinctness 等),量子游走给多项式加速。(加速:Polynomial)
- **search-with-wildcards** [本地模拟] — 带通配符的搜索问题,量子对经典有多项式加速。(加速:Polynomial)
- **network-flows** [规模过大] — 图的网络流/匹配问题,量子对经典有多项式加速。(加速:Polynomial)
- **electrical-resistance** [本地模拟] — 估计图的有效电阻,量子游走给出指数级加速(特定图上)。(加速:Exponential)
- **junta-testing-and-group-testing** [工具可跑] — junta 测试(找出真正相关的少数变量)与群体测试,量子有多项式加速。(加速:Polynomial)

## Approximation and Simulation Algorithms
- **simulating-quantum-hamiltonian-dynamics** [部分可搭] — 量子系统时间演化 e^{-iHt} 的模拟,量子计算最初的动机;Trotter/qDRIFT 等方法。(加速:Superpolynomial)
- **preparing-eigenstates-and-thermal-states** [部分可搭] — 制备哈密顿量的本征态或热(吉布斯)态,常配相位估计;量子化学与凝聚态的基础子程序。(加速:Superpolynomial)
- **knot-invariants** [本地模拟] — 逼近 Jones 多项式等纽结不变量,是 BQP 完全问题;拓扑量子计算的代表。(加速:Superpolynomial)
- **three-manifold-invariants** [规模过大] — 逼近三维流形的拓扑不变量(如 Turaev-Viro),BQP 完全;拓扑量子计算相关。(加速:Superpolynomial)
- **partition-functions** [本地模拟] — 逼近 Potts 模型等的配分函数,超多项式加速;与统计物理和图论相连。(加速:Superpolynomial)
- **zeta-functions** [规模过大] — 估计有限域上曲线的 zeta 函数,超多项式加速;深层数论问题。(加速:Superpolynomial)
- **weight-enumerators** [工具可跑] — 判定二次符号重量枚举(QWGT)在给定承诺下的符号,该问题 BQP 完全;这不是计算普通码的重量枚举多项式。(加速:Superpolynomial)
- **simulated-annealing** [本地模拟] — 量子游走(Szegedy)加速的模拟退火/马尔可夫链混合,对经典退火采样有多项式加速;solve_qubo/solve_ising 是经典模拟退火,只作对照,量子版要在本地环境模拟。(加速:Polynomial)
- **string-rewriting** [规模过大] — 字符串重写/半群字问题,某些情形有超多项式量子加速。(加速:Superpolynomial)
- **matrix-powers** [本地模拟] — 计算矩阵高次幂的元素,特定条件下超多项式加速。(加速:Superpolynomial)
- **probabilistic-sampling** [工具可跑] — 量子采样问题(玻色采样等),经典难以模拟——"量子优越性"的理论支柱。(加速:Superpolynomial)

## Optimization, Numerics, and Machine Learning
- **polynomial-quantum-speedups-for-constraint-satisfaction-problems** [工具可跑] — 约束满足问题(CSP/SAT)的多项式量子加速,常基于 Grover 与回溯。(加速:Polynomial)
- **adiabatic-algorithms** [本地模拟] — 绝热量子计算,从易制备基态缓慢演化到问题哈密顿量基态求解优化。(加速:A plausible example of superpolynomial speedup appears in [arXiv:2311.00811])
- **quantum-approximate-optimization** [本地可搭] — QAOA,参数化线路交替施加问题哈密顿量与混合哈密顿量,近似求解组合优化。Superpolynomial 是上游分类:E3LIN2 上的优势已被经典算法超过,目前只有潜在优势的证据。(加速:Superpolynomial)
- **gradient-estimation-and-learning-polynomials** [部分可搭] — 一次查询估计 d 维梯度(Jordan 算法),对经典的 d 次查询有多项式加速。(加速:Polynomial)
- **semidefinite-programming** [规模过大] — 半定规划求解,量子对经典有多项式加速(部分参数下有例外)。(加速:Polynomial (with some exceptions))
- **convex-optimization** [规模过大] — 一般凸优化,量子对经典查询复杂度有多项式加速。(加速:Polynomial)
- **optimization-by-decoded-quantum-interferometry** [本地模拟] — 解码量子干涉(DQI),对某些优化问题给出超多项式加速的新框架。(加速:Superpolynomial)
- **linear-systems** [工具可跑] — HHL 算法,在特定条件下指数级加速求解稀疏良态线性方程组 Ax=b(输出是量子态)。(加速:Superpolynomial)
- **estimating-determinants-and-other-spectral-sums** [本地模拟] — 估计矩阵行列式与谱和(迹函数),超多项式加速。(加速:Superpolynomial)
- **machine-learning** [部分可搭] — 量子机器学习总目,涵盖量子核、量子神经网络等;加速幅度随任务而异,多有前提条件。(加速:Varies)
- **tensor-principal-component-analysis** [规模过大] — 张量主成分分析,量子对经典有四次方(quartic)加速。(加速:Polynomial (quartic))
- **solving-linear-differential-equations** [本地模拟] — 求解线性常/偏微分方程组,常归约到线性系统求解;特定条件下指数加速。(加速:Superpolynomial)
- **solving-nonlinear-differential-equations** [本地模拟] — 求解非线性微分方程,通过线性化嵌入等技巧;适用范围与加速受限。(加速:Superpolynomial)
- **quantum-dynamic-programming-for-path-in-the-hypercube** [规模过大] — 超立方体上路径的量子动态规划,对旅行商等 NP 难问题的暴力有多项式加速。(加速:Polynomial)
- **computing-the-principal-eigenvector** [本地模拟] — 计算矩阵主特征向量(如 PageRank),特定条件下量子有多项式加速。(加速:Polynomial)
- **approximating-nash-equilibria** [规模过大] — 逼近零和博弈的纳什均衡,量子对经典有多项式加速。(加速:Polynomial)
- **lattice-problems-by-filtering** [规模过大] — 用滤波技术改进格上最短向量与最近向量问题之间的量子归约,对某些没有已知经典多项式算法的格问题给出多项式时间量子算法(Chen-Liu-Zhandry);适用的参数区间不破解主要后量子密码候选方案。(加速:Exponential)
- **double-bracket-quantum-algorithms** [本地模拟] — 双括号量子算法,用对角化流迭代逼近本征态/对角化;加速幅度尚未完全确定。(加速:Unknown)
