![A Bell circuit beside its measurement result: 527 counts of 00 and 497 counts of 11 from 1,024 shots](preview.svg)

## What you can ask for

- **Circuits.** Draw, inspect, optimize and transpile a circuit. Import OpenQASM, and export OpenQASM and QSAL.
- **Simulation.** Sample a circuit with or without noise, read its state vector or density matrix, and compare distributions.
- **Variational methods.** VQE and QAOA, Pauli Hamiltonians, molecular energies, expectation values and gradients.
- **Optimization.** QUBO and Ising models, Max-Cut, constraints and penalties, and checks of candidate solutions.
- **Algorithms.** An index of 74 quantum algorithms with their speedups, assumptions and sources.

## Try it

- Draw a Bell circuit and simulate 1,024 measurements with seed 7. Show the diagram and the distribution.
- Add an X gate to q0 just before measurement. Redraw, resample and compare.

## Signed out and signed in

- **Signed out.** The model writes QuSpect code and runs the open-source SDK on this machine, which needs Python 3.10 or later. Nothing is sent to QuPai.
- **Signed in.** 22 hosted QuSpect tools are added, and results appear as circuit and measurement cards in the conversation. Hosted sampling and variational optimization handle up to six qubits. Larger circuits run locally.
- **Simulation only.** QuPilot starts no job on real hardware.

## Sign in

Open **QuPilot** beside the composer, or enter `/qupilot login` in a conversation. `/qupilot status` shows the connection, and `/qupilot logout` disconnects this client.
