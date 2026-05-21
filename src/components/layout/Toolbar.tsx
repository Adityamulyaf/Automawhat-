import type { Tool } from '../../types/editor';
import { useAutomaton } from '../../context/AutomatonContext';

interface ToolbarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
}

const tools: { id: Tool; label: string; icon: string; title: string }[] = [
  { id: 'select', label: 'Select', icon: '↖', title: 'Select / Move (V)' },
  { id: 'addState', label: 'Add State', icon: '⊕', title: 'Add State (S)' },
  { id: 'addTransition', label: 'Add Transition', icon: '→', title: 'Add Transition (T)' },
  { id: 'setStart', label: 'Set Start', icon: '▶', title: 'Set Start State' },
  { id: 'toggleAccept', label: 'Toggle Accept', icon: '◎', title: 'Toggle Accept State' },
  { id: 'delete', label: 'Delete', icon: '✕', title: 'Delete (Del)' },
];

export default function Toolbar({ activeTool, onToolChange }: ToolbarProps) {
  const { dispatch } = useAutomaton();

  return (
    <aside className="flex flex-col gap-1 border-r border-[var(--color-border)] bg-white p-2" style={{ width: 56 }}>
      {tools.map((tool) => {
        const active = tool.id === activeTool;
        return (
          <button
            key={tool.id}
            title={tool.title}
            onClick={() => onToolChange(tool.id)}
            className={`w-10 h-10 flex items-center justify-center rounded-md text-lg transition-colors duration-100 ${
              active
                ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {tool.icon}
          </button>
        );
      })}

      <div className="mt-auto flex flex-col gap-1">
        <button
          title="Auto Layout"
          onClick={() => dispatch({ type: 'AUTO_LAYOUT' })}
          className="w-10 h-10 flex items-center justify-center rounded-md text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)] transition-colors duration-100"
        >
          ⊞
        </button>
        <button
          title="Reset / Clear"
          onClick={() => { if (confirm('Reset the automaton?')) dispatch({ type: 'RESET' }); }}
          className="w-10 h-10 flex items-center justify-center rounded-md text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)] transition-colors duration-100"
        >
          ↺
        </button>
      </div>
    </aside>
  );
}
