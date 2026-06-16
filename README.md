# Automawhat?

Interactive automata simulator for Theory of Computation. Built with React + TypeScript + Vite.

## Features

- **Visual graph editor** — add states, draw transitions, drag to reposition
- **DFA simulator** — run or step through input strings with tape visualization
- **Regex to NFA** — Thompson's construction from regular expressions
- **NFA to DFA** — subset construction with conversion table
- **NFA string testing** — simulate with active state-set highlighting
- **DFA minimization** — Hopcroft's algorithm with partition refinement steps
- **DFA equivalence** — product construction with distinguishing string
- **Import / Export** — JSON format

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Tech Stack

React 18 · TypeScript · Tailwind CSS · SVG (no graph library)
