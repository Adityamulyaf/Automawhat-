import { useState, useCallback } from 'react';
import { AutomatonProvider, useAutomaton } from './context/AutomatonContext';
import { useEditor } from './hooks/useEditor';
import Header from './components/layout/Header';
import Toolbar from './components/layout/Toolbar';
import PropertiesPanel from './components/layout/PropertiesPanel';
import StatusBar from './components/layout/StatusBar';
import GraphCanvas from './components/canvas/GraphCanvas';
import DFASimPanel from './components/panels/DFASimPanel';
import RegexPanel from './components/panels/RegexPanel';
import NFATestPanel from './components/panels/NFATestPanel';
import MinimizePanel from './components/panels/MinimizePanel';
import EquivalencePanel from './components/panels/EquivalencePanel';
import ImportExportPanel from './components/panels/ImportExportPanel';
import type { AppTab } from './types/editor';

function AppInner() {
  const { dispatch } = useAutomaton();
  const [activeTab, setActiveTab] = useState<AppTab>('editor');
  const [activeStates, setActiveStates] = useState<string[]>([]);
  const {
    activeTool,
    selection,
    transitionDraft,
    selectTool,
    selectState,
    selectTransition,
    clearSelection,
    startTransitionDraft,
  } = useEditor();

  const handleTabChange = useCallback(
    (tab: AppTab) => {
      setActiveTab(tab);
      setActiveStates([]);
      clearSelection();
    },
    [clearSelection],
  );

  const handleTransitionComplete = useCallback(
    (from: string, to: string) => {
      const symbol = prompt(`Transition symbol from ${from} → ${to}:`, '');
      if (symbol !== null && symbol.trim()) {
        dispatch({ type: 'ADD_TRANSITION', from, to, symbol: symbol.trim() });
      }
      clearSelection();
    },
    [dispatch, clearSelection],
  );

  const rightPanel = () => {
    switch (activeTab) {
      case 'dfa-sim':
        return <DFASimPanel onActiveStateChange={setActiveStates} />;
      case 'regex':
        return <RegexPanel />;
      case 'nfa-test':
        return <NFATestPanel onActiveStatesChange={setActiveStates} />;
      case 'minimize':
        return <MinimizePanel />;
      case 'equivalence':
        return <EquivalencePanel />;
      case 'editor':
      default:
        return (
          <>
            <PropertiesPanel selection={selection} onClearSelection={clearSelection} />
          </>
        );
    }
  };

  const panelWidth = activeTab === 'editor' ? 280 : 320;

  return (
    <div className="flex flex-col h-screen">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="flex flex-1 overflow-hidden">
        <Toolbar activeTool={activeTool} onToolChange={selectTool} />
        <main className="flex flex-1 overflow-hidden">
          <GraphCanvas
            activeTool={activeTool}
            selection={selection}
            onSelectState={selectState}
            onSelectTransition={selectTransition}
            onClearSelection={clearSelection}
            activeStates={activeStates}
            transitionDraftFrom={transitionDraft?.fromState ?? null}
            onTransitionDraftStart={startTransitionDraft}
            onTransitionDraftComplete={handleTransitionComplete}
          />
          <aside
            className="overflow-y-auto bg-white border-l border-[var(--color-border)] flex-shrink-0"
            style={{ width: panelWidth }}
          >
            {rightPanel()}
          </aside>
        </main>
      </div>
      <StatusBar />

      {/* Import/Export is always accessible via a floating button */}
      <ImportExportButton />
    </div>
  );
}

function ImportExportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Import / Export"
        className="fixed bottom-8 right-6 w-10 h-10 rounded-full bg-white border border-[var(--color-border)] shadow-sm flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors duration-100 z-50"
        style={{ bottom: 36 }}
      >
        ⇅
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
          <div className="bg-white rounded-lg shadow-sm border border-[var(--color-border)] w-[420px] max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">Import / Export</span>
              <button
                onClick={() => setOpen(false)}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] text-xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ImportExportPanel />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AutomatonProvider>
      <AppInner />
    </AutomatonProvider>
  );
}
