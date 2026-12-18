interface HeaderProps {
  hasAnalysis: boolean;
  savedCount: number;
  activeSection: 'analyzer' | 'saved';
  onNavigate: (target: 'analyzer' | 'breakdown' | 'checklist' | 'saved') => void;
  onPrimaryAction: () => void;
}

export function Header({
  hasAnalysis,
  savedCount,
  activeSection,
  onNavigate,
  onPrimaryAction,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('analyzer')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          RoleDecode
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              activeSection === 'analyzer' ? 'text-slate-900 underline underline-offset-4' : ''
            }`}
          >
            Analyzer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('breakdown')}
            disabled={!hasAnalysis}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 hover:underline underline-offset-4 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Role Breakdown
          </button>
          <button
            type="button"
            onClick={() => onNavigate('checklist')}
            disabled={!hasAnalysis}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 hover:underline underline-offset-4 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Checklist
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              activeSection === 'saved' ? 'text-slate-900 underline underline-offset-4' : ''
            }`}
          >
            Saved Roles ({savedCount})
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {hasAnalysis ? 'New Analysis' : 'Try Sample'}
          </button>
        </div>
      </div>
    </header>
  );
}
