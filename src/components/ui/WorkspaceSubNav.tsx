import React from 'react';
import { Box, GitBranch, Layers, PlayCircle } from 'lucide-react';
import type { PageId } from '../../engine/types';
import { useSimulation } from '../../engine/useSimulation';

const EXPLORER_TABS: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'explorer', label: '3D Topology', icon: Box },
  { id: 'memory', label: 'Memory X-Ray', icon: Layers },
  { id: 'simulator', label: 'Execution Engine', icon: PlayCircle },
  { id: 'callgraph', label: 'Call Graph', icon: GitBranch },
];

export const WorkspaceSubNav: React.FC = () => {
  const { activePage, setActivePage } = useSimulation();

  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-full glass-pill p-1">
      {EXPLORER_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activePage === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActivePage(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              active
                ? 'bg-[#FF1744]/20 text-white border border-[#FF1744]/45 shadow-[0_0_16px_rgba(255,23,68,0.2)]'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF1744]' : ''}`} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
