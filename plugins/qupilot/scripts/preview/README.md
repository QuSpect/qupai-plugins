# The detail picture

`docs/preview.png` and `docs/preview.zh.png` are the picture on QuPilot's page in DeepSeek Harness, and the picture at the top of the guides. Every number and curve in it comes from a seeded run of the open-source QuSpect SDK.

| Panel | What ran | Result |
| --- | --- | --- |
| Grover search | 3 qubits, 2 iterations, 1,024 shots, seed 7 | the marked state 101 in 954 shots |
| Noise | A 4-qubit GHZ state, 4,096 shots, ideal and with depolarizing noise (1% after one-qubit gates, 5% after two-qubit gates) | the two GHZ outcomes fall from 100% to 90.9% |
| Chemistry | H₂ in the STO-3G basis at 24 bond lengths, VQE with one parameter | VQE equals the exact energy within 1e-8 mHa |
| Optimization | Max-Cut on 8 nodes and 12 edges with the native Ising solver | a cut of 10 edges, equal to the brute-force optimum |

To make the picture again, run the three scripts in this folder in order: `results.py`, `h2.py`, `picture.py`. Each starts with the command that runs it. Then capture the two pages as `picture.py` describes.

The generated files (`data.json`, `h2.json`, `grover.svg`, `hero-*.html`) are not kept in the repository.
