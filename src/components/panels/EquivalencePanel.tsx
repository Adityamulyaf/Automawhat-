import { useState } from 'react';
import { useAutomaton } from '../../context/AutomatonContext';
import { checkEquivalence } from '../../algorithms/dfaEquivalence';
import type { EquivalenceResult } from '../../algorithms/dfaEquivalence';
import { parseAutomatonJSON, jsonToDFA } from '../../utils/serialization';
import type { DFA } from '../../types/automata';

export default function EquivalencePanel() {
  const { dfa } = useAutomaton();
  const [dfa2Text, setDfa2Text] = useState('');
  const [result, setResult] = useState<EquivalenceResult | null>(null);
  const [parseError, setParseError] = useState('');

  const handleCheck = () => {
    setResult(null);
    setParseError('');

    if (!dfa2Text.trim()) { setParseError('Please paste a DFA JSON for comparison.'); return; }

    const { json, error } = parseAutomatonJSON(dfa2Text);
    if (error) { setParseError(error); return; }

    let dfa2: DFA;
    try {
      dfa2 = jsonToDFA(json);
    } catch (e) {
      setParseError(`Failed to parse DFA: ${(e as Error).message}`);
      return;
    }

    setResult(checkEquivalence(dfa, dfa2));
  };

  const handleUseCurrent = () => {
    const transitions: { from: string; to: string; symbol: string }[] = [];
    for (const [from, row] of dfa.transitions) {
      for (const [symbol, to] of row) transitions.push({ from, to, symbol });
    }
    setDfa2Text(JSON.stringify({ type: 'DFA', states: dfa.states, alphabet: dfa.alphabet, transitions, startState: dfa.startState, acceptStates: dfa.acceptStates }, null, 2));
  };

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-y-auto">
      <div>
        <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">DFA Equivalence</p>
        <p className="text-xs text-[var(--color-text-muted)]">Checks if the canvas DFA and a second DFA accept the same language via product construction.</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">DFA 2 (JSON)</p>
          <button onClick={handleUseCurrent} className="text-xs text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">Use current DFA</button>
        </div>
        <textarea
          value={dfa2Text}
          onChange={(e) => { setDfa2Text(e.target.value); setResult(null); setParseError(''); }}
          rows={10}
          placeholder={'{\n  "type": "DFA",\n  "states": ["q0"],\n  ...\n}'}
          className="w-full font-mono text-xs border border-[var(--color-border)] rounded-md p-2 outline-none resize-y bg-[var(--color-surface)] focus:border-[var(--color-border-strong)]"
        />
      </div>

      <button
        onClick={handleCheck}
        disabled={!dfa.startState}
        className="px-3 py-1.5 text-sm bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] disabled:opacity-40 transition-colors duration-100 self-start"
      >
        Check Equivalence
      </button>

      {parseError && (
        <div className="px-3 py-2 rounded-md text-sm bg-[var(--color-reject-light)] text-[var(--color-reject)]">{parseError}</div>
      )}

      {result && (
        <div className={`px-3 py-3 rounded-md text-sm ${result.equivalent ? 'bg-[var(--color-accept-light)] text-[var(--color-accept)]' : 'bg-[var(--color-reject-light)] text-[var(--color-reject)]'}`}>
          <p className="font-semibold">{result.equivalent ? '✓ Equivalent' : '✗ Not Equivalent'}</p>
          <p className="text-xs mt-1 font-normal opacity-80">{result.message}</p>
          {result.distinguishingString && (
            <p className="text-xs mt-1 font-mono">Distinguishing string: <strong>{result.distinguishingString}</strong></p>
          )}
        </div>
      )}
    </div>
  );
}
