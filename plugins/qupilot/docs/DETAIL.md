![Four results from the QuSpect SDK: a Grover search circuit that finds the marked state in 93.2% of shots, a GHZ state with and without noise, the H2 energy curve by VQE, and a Max-Cut solution on 8 nodes](preview.png)

## What you can ask for

- **Circuits.** Build, draw and inspect circuits. Standard ones come ready: Bell and GHZ states, Grover search, the quantum Fourier transform.
- **Compilation.** Optimize a circuit and transpile it to a device's native gates and coupling map, with routing. Import OpenQASM, and export OpenQASM and QSAL.
- **Simulation and noise.** State-vector, density-matrix and Monte Carlo simulation. Depolarizing, damping and thermal-relaxation noise. Statistical comparison of two measured distributions.
- **Chemistry and variational methods.** VQE and QAOA with exact gradients, Jordan-Wigner and Bravyi-Kitaev mappings, molecular energies such as H₂ and LiH, and circuits for Hamiltonian evolution.
- **Optimization.** QUBO and Ising models with constraints and penalties, Max-Cut, simulated annealing, and a check of each candidate against the original objective.
- **Algorithms.** An index of 74 quantum algorithms with their speedups, assumptions and sources.


## Try it

- Draw a Bell circuit and simulate 1,024 measurements with seed 7. Show the diagram and the distribution.
- Add an X gate to q0 just before measurement. Redraw, resample and compare.
- Signed in: 5 quantum coins are linked so that they always land the same way. How often would a real quantum computer get that wrong?
- Signed in: hide the secret code 10110 and let a quantum computer find it in one try. How often would a real chip get it right?
- Signed in: run a 5-qubit GHZ circuit on the emulator of LogicQubit's QZ01 beside the ideal result. Which of the chip's errors costs the most?
- Signed in, with a vendor key saved in QuPai: which real chips are online now, and which one is best for a 5-qubit GHZ circuit?

## On this machine and on QuPai

- **On this machine, always first.** The model writes QuSpect code and runs the open-source SDK on this machine, which needs Python 3.10 or later. The result appears as circuit and measurement cards in the conversation. No sign-in is needed and nothing is sent to QuPai.
- **On QuPai, for the rest.** Signing in adds 24 hosted QuSpect tools. A device emulator runs a circuit with a real chip's published noise (LogicQubit's QZ01 first). The others draw, sample, compile and optimize where this machine cannot: sampling up to 20 qubits and the variational tools 23.
- **Real chips.** With your own vendor keys saved in QuPai, `live_chips` shows which chips are online and their queue, and `chip_calibration` saves their calibration on this machine, where the model ranks them for your circuit. Both only read. QuPilot's other tools simulate. In DSH Web, signed in, a finished ideal sampling, local or on QuPai, or an emulated chip has **Run on hardware** under the answer: choose a vendor, enter your own API key for it, choose a device and confirm the compiled run (circuits of up to 64 qubits, as far as the device has them). To run on LogicQubit's chips from a script, open a chip session for one of your keys in QuPai; a script on this machine then sends the job there.

## Sign in

Open **QuPilot** beside the composer, or enter `/qupilot login` in a conversation. `/qupilot status` shows the connection, and `/qupilot logout` disconnects this client.
