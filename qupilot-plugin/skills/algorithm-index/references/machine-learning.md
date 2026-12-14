---
name: "Machine Learning"
slug: "machine-learning"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Varies"
summary: "量子机器学习总目,涵盖量子核、量子神经网络等;加速幅度随任务而异,多有前提条件。"
quspect: "partial"
aliases: ["量子机器学习", "QML", "量子机器学习算法", "量子神经网络", "量子分类"]
implementations:
  - "Classiq (QSVM) https://short.classiq.io/qsvm"
  - "Classiq (Autoencoder) https://short.classiq.io/autoencoder"
  - "PennyLane https://pennylane.ai/qml/demos/tutorial_variational_classifier"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Machine Learning

> 量子机器学习总目,涵盖量子核、量子神经网络等;加速幅度随任务而异,多有前提条件。

Machine learning encompasses a wide variety of computational problems and can be attacked by a wide variety of algorithmic techniques. This
entry summarizes quantum algorithmic techniques for improved machine learning. Many of the quantum algorithms here are cross-listed under other headings. In [214,250,251,309,338,339,359,403], quantum algorithms for solving linear systems [104] are applied to speed up cluster-finding, principal component analysis, binary classification, training of neural networks, and various forms of regression, provided the data satisfies certain conditions. (See also [433] for subsequent improvements to quantum principal component analysis.) However, a number of quantum machine learning algorithms based on linear systems have subsequently been "dequantized". Specifically, Tang showed in [400, 401] that the problems of recommendation systems and principal component analysis solved by the quantum algorithms of [251,309] can in fact also be solved in polynomial time randomized classical algorithms. The works [222,487,488,489,490] give quantum algorithms for topological data analysis by persistent homology. A cluster-finding method not based on the linear systems algorithm of [104] is given in [336]. The papers [192,195,344,345,346,348] explore the use of adiabatic optimization techniques for the training of classifiers. In [456] quantum Ising machines are used for the training of classical neural networks. In [221], a method is proposed for training Boltzmann machines by manipulating coherent quantum states with amplitudes proportional to the Boltzmann weights. Polynomial speedups can be obtained by applying Grover search and related techniques such as amplitude amplification to amenable subroutines of state of the art classical machine learning algorithms. See, for example [358,340,341,342,343]. Other quantum machine learning algorithms not falling into one of the above categories include [337,349]. Some limitations of quantum machine learning algorithms are nicely summarized in [246]. Many other quantum query algorithms that extract hidden structure of the black-box function could be cast as machine learning algorithms. See for example [146,23,11,31,212]. Query algorithms for learning the majority and "battleship" functions are given in [224]. Large quantum advantages for learning from noisy oracles are given in [236,237]. In [428] quantum kernel estimation is used to implement a support-vector classifier solving a learning problem that is provably as hard as discrete logarithm. Several recent review articles [299,332,333] and a book [331] are available which summarize the state of the field. There is a related body of work, not strictly within the standard setting of quantum algorithms, regarding quantum learning in the case that the data itself is quantum coherent. See *e.g.* [350,334,335,351,352,353,354,355,356,357].

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [11] Ethan Bernstein and Umesh Vazirani Quantum complexity theory. In *Proceedings of the 25th ACM Symposium on the Theory of Computing*, pages 11-20, 1993.
- [23] A. M. Childs, L. J. Schulman, and U. V. Vazirani Quantum algorithms for hidden nonlinear structures. In *Proceedings of the 48th IEEE Symposium on Foundations of Computer Science*, pages 395-404, 2007. — arXiv:0705.2784
- [31] Thomas Decker, Jan Draisma, and Pawel Wocjan Quantum algorithm for identifying hidden polynomials. *Quantum Information and Computation*, 9(3):215-230, 2009. — arXiv:0706.1219
- [104] Aram W. Harrow, Avinatan Hassidim, and Seth Lloyd Quantum algorithm for solving linear systems of equations. *Physical Review Letters* 15(103):150502, 2009. — arXiv:0811.3171
- [146] Ashley Montanaro The quantum query complexity of learning multilinear polynomials. *Information Processing Letters*, 112(11):438-442, 2012. — arXiv:1105.3310
- [192] Kristen L. Pudenz and Daniel A. Lidar Quantum adiabatic machine learning. *Quantum Information Processing*, 12:2027, 2013. — arXiv:1109.0325
- [195] Hartmut Neven, Vasil S. Denchev, Geordie Rose, and William G. Macready Training a binary classifier with the quantum adiabatic algorithm. *arXiv:0811.0416*, 2008. — arXiv:0811.0416
- [212] Thomas Decker, Peter Høyer, Gabor Ivanyos, and Miklos Santha Polynomial time quantum algorithms for certain bivariate hidden polynomial problems *arXiv:1305.1543* — arXiv:1305.1543
- [214] Seth Lloyd, Masoud Mohseni, and Patrick Robentrost Quantum algorithms for supervised and unsupervised machine learning *arXiv:1307.0411* — arXiv:1307.0411
- [221] Nathan Wiebe, Ashish Kapoor, and Krysta Svore Quantum deep learning *arXiv:1412.3489* — arXiv:1412.3489
- [222] Seth Lloyd, Silvano Garnerone, and Paolo Zanardi Quantum algorithms for topological and geometric analysis of big data *arXiv:1408.3106* — arXiv:1408.3106
- [224] Markus Hunziker, David A. Meyer, Jihun Park, James Pommersheim, and Mitch Rothstein The geometry of quantum learning *Quantum Information Processing 9:321-341, 2010.* — arXiv:quant-ph/0309059
- [236] Andrew W. Cross, Graeme Smith, and John A. Smolin Quantum learning robust to noise *arXiv:1407.5088* — arXiv:1407.5088
- [237] Aram W. Harrow and David J. Rosenbaum Uselessness for an oracle model with internal randomness *Quantum Information and Computation 14(7/8):608-624, 2014* — arXiv:1111.1462
- [246] Scott Aaronson Read the fine print *Nature Physics* 11:291-293, 2015.
- [250] S. Lloyd, M. Mohseni, and P. Rebentrost Quantum principal component analysis *Nature Physics.* 10(9):631, 2014. — arXiv:1307.0401
- [251] Patrick Rebentrost, Masoud Mohseni, and Seth Lloyd Quantum support vector machine for big data classification *Phys. Rev. Lett.* 113, 130503, 2014. — arXiv:1307.0471
- [299] J. Adcock, E. Allen, M. Day, S. Frick, J. Hinchliff, M. Johnson, S. Morley-Short, S. Pallister, A. Price, and S. Stanisic Advances in quantum machine learning *arXiv:1512.02900*, 2015. — arXiv:1512.02900
- [309] Iordanis Kerenidis and Anupam Prakash Quantum recommendation systems *Innovations in Theoretical Computer Science (ITCS 2017)*, LIPIcs, vol. 67, pg. 1868-8969. — arXiv:1603.08675
- [331] Peter Wittek Quantum Machine Learning: what quantum computing means to data mining Academic Press, 2014.
- [332] Maria Schuld, Ilya Sinayskiy, and Francesco Petruccione An introduction to quantum machine learning *Contemporary Physics*, 56(2):172, 2014. — arXiv:1409.3097
- [333] J. Biamonte, P. Wittek, N. Pancotti, P. Rebentrost, N. Wiebe, and S. Lloyd Quantum machine learning *arXiv:1611.09347* — arXiv:1611.09347
- [334] Esma Aïmeur, Gilles Brassard, and Sébastien Gambs Machine learning in a quantum world In *Advances in Artificial Intelligence: 19th Conference of the Canadian Society for Computational Studies of Intelligence* pg. 431-442, Springer, 2006.
- [335] Vedran Dunjko, Jacob Taylor, and Hans Briegel Quantum-enhanced machine learning *Phys. Rev. Lett* 117:130501, 2016.
- [336] Nathan Wiebe, Ashish Kapoor, and Krysta Svore Quantum algorithms for nearest-neighbor methods for supervised and unsupervised learning *Quantum Information and Computation* 15(3/4): 0318-0358, 2015. — arXiv:1401.2142
- [337] Seokwon Yoo, Jeongho Bang, Changhyoup Lee, and Junhyoug Lee A quantum speedup in machine learning: finding a N-bit Boolean function for a classification *New Journal of Physics* 6(10):103014, 2014. — arXiv:1303.6055
- [338] Maria Schuld, Ilya Sinayskiy, and Francesco Petruccione Prediction by linear regression on a quantum computer *Physical Review A* 94:022342, 2016. — arXiv:1601.07823
- [339] Zhikuan Zhao, Jack K. Fitzsimons, and Joseph F. Fitzsimons Quantum assisted Gaussian process regression *arXiv:1512.03929* — arXiv:1512.03929
- [340] Esma Aïmeur, Gilles Brassard, and Sébastien Gambs Quantum speed-up for unsupervised learning *Machine Learning*, 90(2):261-287, 2013.
- [341] Nathan Wiebe, Ashish Kapoor, and Krysta Svore Quantum perceptron models Advances in Neural Information Processing Systems 29 (NIPS 2016), pg. 3999–4007, 2016. — arXiv:1602.04799
- [342] G. Paparo, V. Dunjko, A. Makmal, M. Martin-Delgado, and H. Briegel Quantum speedup for active learning agents *Physical Review X*4(3):031002, 2014. — arXiv:1401.4997
- [343] Daoyi Dong, Chunlin Chen, Hanxiong Li, and Tzyh-Jong Tarn Quantum reinforcement learning *IEEE Transactions on Systems, Man, and Cybernetics- Part B (Cybernetics)*38(5):1207, 2008.
- [344] Daniel Crawford, Anna Levit, Navid Ghadermarzy, Jaspreet S. Oberoi, and Pooya Ronagh Reinforcement learning using quantum Boltzmann machines *arXiv:1612.05695*, 2016. — arXiv:1612.05695
- [345] Steven H. Adachi and Maxwell P. Henderson Application of Quantum Annealing to Training of Deep Neural Networks *arXiv:1510.06356*, 2015. — arXiv:1510.06356
- [346] M. Benedetti, J. Realpe-Gómez, R. Biswas, and A. Perdomo-Ortiz Quantum-assisted learning of graphical models with arbitrary pairwise connectivity *arXiv:1609.02542*, 2016. — arXiv:1609.02542
- [348] M. H. Amin, E. Andriyash, J. Rolfe, B. Kulchytskyy, and R. Melko Quantum Boltzmann machine *arXiv:1601.02036*, 2016. — arXiv:1601.02036
- [349] Peter Wittek and Christian Gogolin Quantum enhanced inference in Markov logic networks *Scientific Reports*7:45672, 2017. — arXiv:1611.08104
- [350] N. H. Bshouty and J. C. Jackson Learning DNF over the uniform distribution using a quantum example oracle *SIAM Journal on Computing*28(3):1136-1153, 1999.
- [351] Srinivasan Arunachalam and Ronald de Wolf A survey of quantum learning theory *arXiv:1701.06806*, 2017. — arXiv:1701.06806
- [352] Rocco A. Servedio and Steven J. Gortler Equivalences and separations between quantum and classical learnability *SIAM Journal on Computing*, 33(5):1067-1092, 2017.
- [353] Srinivasan Arunachalam and Ronald de Wolf Optimal quantum sample complexity of learning algorithms *arXiv:1607.00932*, 2016. — arXiv:1607.00932
- [354] Alex Monràs, Gael Sentís, and Peter Wittek Inductive quantum learning: why you are doing it almost right *arXiv:1605.07541*, 2016. — arXiv:1605.07541
- [355] A. Bisio, G. Chiribella, G. M. D'Ariano, S. Facchini, and P. Perinotti Optimal quantum learning of a unitary transformation *Physical Review A* 81:032324, 2010. — arXiv:0903.0543
- [356] M. Sasaki, A. Carlini, and R. Jozsa Quantum template matching *Physical Review A* 64:022317, 2001. — arXiv:quant-ph/0102020
- [357] Masahide Sasaki and Alberto Carlini Quantum learning and universal quantum matching machine *Physical Review A* 66:022303, 2002. — arXiv:quant-ph/0202173
- [358] Esma Aïmeur, Gilles Brassard, and Sébastien Gambs Quantum clustering algorithms In *Proceedings of the 24th International Conference on Machine Learning (ICML)*, pg. 1-8, 2007.
- [359] Iordanis Kerenidis and Anupam Prakash Quantum gradient descent for linear systems and least squares *arXiv:1704.04992*, 2017. — arXiv:1704.04992
- [400] Ewin Tang A quantum-inspired classical algorithm for recommendation systems In *Proceedings of STOC 2019*, pg. 217-228. — arXiv:1807.04271
- [401] Ewin Tang Quantum-inspired classical algorithms for principal component analysis and supervised clustering *arXiv:1811.00414*, 2018. — arXiv:1811.00414
- [403] Zhikuan Zhao, Alejandro Pozas-Kerstjens, Patrick Rebentrost, and Peter Wittek Bayesian Deep Learning on a Quantum Computer *Quantum Machine Intelligence* vol. 1, pg. 41-51, 2019. — arXiv:1806.11463
- [428] Yunchao Liu, Srinivasan Arunachalam, and Kristan Temme A rigorous and robust quantum speed-up in supervised machine learning *arXiv:2010.02174* — arXiv:2010.02174
- [433] András Gilyén, Yuan Su, Guang Hao Low, and Nathan Wiebe Quantum singular value transformation and beyond: exponential improvements for quantum matrix arithmetics *Proceedings of STOC 2019*, pg. 193-204 — arXiv:1806.01838
- [456] Xujie Song, Tong Liu, Shengbo Eben Li, Jingliang Duan, Wenxuan Wang, and Keqiang Li Training multi-layer neural networks on Ising machine *arXiv:2311.03408*. — arXiv:2311.03408
- [487] Sam McArdle, András Gilyén, and Mario Berta A streamlined quantum algorithm for topological data analysis with exponentially fewer qubits *arXiv:2209.12887*, 2022. — arXiv:2209.12887
- [488] Bernardo Ameneyro, Vasileios Maroulas, and George Siopsis Quantum persistent homology *Journal of Applied and Computational Topology*, 1-20, 2024. — arXiv:2202.12965
- [490] Dominic W. Berry, Yuan Su, Casper Gyurik, Robbie King, Joao Basso, Alexander Del Toro Barba, Abhishek Rajput, Nathan Wiebe, Vedran Dunjko, and Ryan Babbush Analyzing prospects for quantum advantage in topological data analysis *PRX Quantum*, 5:010319, 2022. — arXiv:2209.13581
