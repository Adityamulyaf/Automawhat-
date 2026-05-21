import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { DFA, NFA, Position } from '../types/automata';
import { EPSILON } from '../types/automata';
import { layoutStates } from '../utils/graphLayout';

interface AutomatonState {
  dfa: DFA;
  positions: Map<string, Position>;
}

type Action =
  | { type: 'SET_DFA'; dfa: DFA; positions?: Map<string, Position> }
  | { type: 'ADD_STATE'; name: string; position: Position }
  | { type: 'DELETE_STATE'; name: string }
  | { type: 'RENAME_STATE'; oldName: string; newName: string }
  | { type: 'SET_START'; state: string }
  | { type: 'TOGGLE_ACCEPT'; state: string }
  | { type: 'ADD_TRANSITION'; from: string; to: string; symbol: string }
  | { type: 'DELETE_TRANSITION'; from: string; to: string; symbol: string }
  | { type: 'EDIT_TRANSITION'; from: string; to: string; oldSymbol: string; newSymbol: string }
  | { type: 'UPDATE_POSITION'; state: string; position: Position }
  | { type: 'AUTO_LAYOUT' }
  | { type: 'RESET' };

function emptyDFA(): DFA {
  return { states: [], alphabet: [], transitions: new Map(), startState: '', acceptStates: [] };
}

function computeAlphabet(transitions: Map<string, Map<string, string>>): string[] {
  const syms = new Set<string>();
  for (const row of transitions.values()) {
    for (const sym of row.keys()) {
      if (sym !== EPSILON) syms.add(sym);
    }
  }
  return [...syms].sort();
}

function reducer(state: AutomatonState, action: Action): AutomatonState {
  const { dfa, positions } = state;

  switch (action.type) {
    case 'SET_DFA': {
      const pos = action.positions ?? layoutStates(action.dfa.states, action.dfa.startState);
      return { dfa: action.dfa, positions: pos };
    }

    case 'RESET':
      return { dfa: emptyDFA(), positions: new Map() };

    case 'ADD_STATE': {
      if (dfa.states.includes(action.name)) return state;
      const transitions = new Map(dfa.transitions);
      transitions.set(action.name, new Map());
      const newPositions = new Map(positions);
      newPositions.set(action.name, action.position);
      return {
        dfa: {
          ...dfa,
          states: [...dfa.states, action.name],
          startState: dfa.startState || action.name,
          transitions,
        },
        positions: newPositions,
      };
    }

    case 'DELETE_STATE': {
      const newStates = dfa.states.filter((s) => s !== action.name);
      const transitions = new Map(dfa.transitions);
      transitions.delete(action.name);
      for (const [from, row] of transitions) {
        const newRow = new Map(row);
        for (const [sym, to] of newRow) {
          if (to === action.name) newRow.delete(sym);
        }
        transitions.set(from, newRow);
      }
      const newPositions = new Map(positions);
      newPositions.delete(action.name);
      return {
        dfa: {
          ...dfa,
          states: newStates,
          startState: dfa.startState === action.name ? (newStates[0] ?? '') : dfa.startState,
          acceptStates: dfa.acceptStates.filter((s) => s !== action.name),
          transitions,
          alphabet: computeAlphabet(transitions),
        },
        positions: newPositions,
      };
    }

    case 'RENAME_STATE': {
      const rename = (s: string) => (s === action.oldName ? action.newName : s);
      const transitions = new Map<string, Map<string, string>>();
      for (const [from, row] of dfa.transitions) {
        const newRow = new Map<string, string>();
        for (const [sym, to] of row) newRow.set(sym, rename(to));
        transitions.set(rename(from), newRow);
      }
      const newPositions = new Map(positions);
      const pos = newPositions.get(action.oldName);
      if (pos) { newPositions.delete(action.oldName); newPositions.set(action.newName, pos); }
      return {
        dfa: {
          ...dfa,
          states: dfa.states.map(rename),
          startState: rename(dfa.startState),
          acceptStates: dfa.acceptStates.map(rename),
          transitions,
        },
        positions: newPositions,
      };
    }

    case 'SET_START':
      return { ...state, dfa: { ...dfa, startState: action.state } };

    case 'TOGGLE_ACCEPT': {
      const isAccept = dfa.acceptStates.includes(action.state);
      return {
        ...state,
        dfa: {
          ...dfa,
          acceptStates: isAccept
            ? dfa.acceptStates.filter((s) => s !== action.state)
            : [...dfa.acceptStates, action.state],
        },
      };
    }

    case 'ADD_TRANSITION': {
      const transitions = new Map(dfa.transitions);
      if (!transitions.has(action.from)) transitions.set(action.from, new Map());
      transitions.set(action.from, new Map(transitions.get(action.from)!).set(action.symbol, action.to));
      return { ...state, dfa: { ...dfa, transitions, alphabet: computeAlphabet(transitions) } };
    }

    case 'DELETE_TRANSITION': {
      const transitions = new Map(dfa.transitions);
      const row = new Map(transitions.get(action.from));
      row.delete(action.symbol);
      transitions.set(action.from, row);
      return { ...state, dfa: { ...dfa, transitions, alphabet: computeAlphabet(transitions) } };
    }

    case 'EDIT_TRANSITION': {
      const transitions = new Map(dfa.transitions);
      const row = new Map(transitions.get(action.from));
      row.delete(action.oldSymbol);
      row.set(action.newSymbol, action.to);
      transitions.set(action.from, row);
      return { ...state, dfa: { ...dfa, transitions, alphabet: computeAlphabet(transitions) } };
    }

    case 'UPDATE_POSITION': {
      const newPositions = new Map(positions);
      newPositions.set(action.state, action.position);
      return { ...state, positions: newPositions };
    }

    case 'AUTO_LAYOUT':
      return { ...state, positions: layoutStates(dfa.states, dfa.startState) };

    default:
      return state;
  }
}

interface AutomatonContextValue {
  dfa: DFA;
  positions: Map<string, Position>;
  dispatch: React.Dispatch<Action>;
  loadNFA: (nfa: NFA, positions?: Map<string, Position>) => void;
  loadDFA: (dfa: DFA, positions?: Map<string, Position>) => void;
}

const AutomatonContext = createContext<AutomatonContextValue | null>(null);

export function AutomatonProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { dfa: emptyDFA(), positions: new Map() });

  const loadDFA = useCallback((newDFA: DFA, pos?: Map<string, Position>) => {
    dispatch({ type: 'SET_DFA', dfa: newDFA, positions: pos });
  }, []);

  const loadNFA = useCallback((nfa: NFA, pos?: Map<string, Position>) => {
    const dfaTrans = new Map<string, Map<string, string>>();
    for (const [from, row] of nfa.transitions) {
      const newRow = new Map<string, string>();
      for (const [sym, targets] of row) newRow.set(sym, targets.join(','));
      dfaTrans.set(from, newRow);
    }
    const fakeDFA: DFA = {
      states: nfa.states,
      alphabet: nfa.alphabet,
      transitions: dfaTrans,
      startState: nfa.startState,
      acceptStates: nfa.acceptStates,
    };
    dispatch({ type: 'SET_DFA', dfa: fakeDFA, positions: pos });
  }, []);

  return (
    <AutomatonContext.Provider value={{ dfa: state.dfa, positions: state.positions, dispatch, loadNFA, loadDFA }}>
      {children}
    </AutomatonContext.Provider>
  );
}

export function useAutomaton() {
  const ctx = useContext(AutomatonContext);
  if (!ctx) throw new Error('useAutomaton must be used within AutomatonProvider');
  return ctx;
}
