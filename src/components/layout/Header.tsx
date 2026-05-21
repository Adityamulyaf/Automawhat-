import type { AppTab } from '../../types/editor';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const tabs: { id: AppTab; label: string }[] = [
  { id: 'editor', label: 'Editor' },
  { id: 'dfa-sim', label: 'DFA Simulator' },
  { id: 'regex', label: 'Regex to NFA' },
  { id: 'nfa-test', label: 'NFA Test' },
  { id: 'minimize', label: 'Minimize' },
  { id: 'equivalence', label: 'Equivalence' },
];

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="flex items-center border-b border-[var(--color-border)] bg-white px-4" style={{ height: 48 }}>
      <div className="flex items-center gap-1 mr-6">
        <span className="font-semibold text-[var(--color-text-primary)] tracking-tight text-base">
          Automawhat?
        </span>
      </div>
      <nav className="flex items-center gap-0.5">
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-100 ${
                active
                  ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] font-medium'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
