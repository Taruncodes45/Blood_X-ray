import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Code2,
  FlaskConical,
  GitBranch,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useSimulation } from '../../engine/useSimulation';
import type { PageId } from '../../engine/types';

interface SearchEntry {
  id: string;
  group: 'Workspaces' | 'Demo Programs' | 'Active Functions';
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    setActivePage,
    demos,
    loadDemo,
    activeDemo,
    setSelectedFunctionId,
  } = useSimulation();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const closeModal = () => {
    setQuery('');
    setIsSearchOpen(false);
  };

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('');
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isSearchOpen, setIsSearchOpen]);

  const entries = useMemo<SearchEntry[]>(() => {
    const go = (page: PageId) => {
      setActivePage(page);
      setIsSearchOpen(false);
    };

    const pages: SearchEntry[] = [
      { id: 'p_home', group: 'Workspaces', title: 'Home — Cinematic Core', subtitle: 'Hero 3D Blood core & system overview', icon: Sparkles, action: () => go('home') },
      { id: 'p_studio', group: 'Workspaces', title: 'BLOOD X-Ray Studio', subtitle: 'Interactive IDE, parser & 3D mapping', icon: Code2, action: () => go('studio') },
      { id: 'p_explorer', group: 'Workspaces', title: '3D Program Explorer', subtitle: 'Spatial node graph & execution path', icon: Box, action: () => go('explorer') },
      { id: 'p_memory', group: 'Workspaces', title: 'Memory X-Ray', subtitle: 'Stack frames, heap objects & leak detector', icon: Layers, action: () => go('memory') },
      { id: 'p_sim', group: 'Workspaces', title: 'Execution Engine', subtitle: 'Real-time step-by-step trace playback', icon: PlayCircle, action: () => go('simulator') },
      { id: 'p_call', group: 'Workspaces', title: 'Call Graph Visualizer', subtitle: 'Hierarchical call stack & payload flow', icon: GitBranch, action: () => go('callgraph') },
      { id: 'p_perf', group: 'Workspaces', title: 'Analytics & Performance Lab', subtitle: '3D telemetry, bottlenecks & verification', icon: Activity, action: () => go('profiler') },
      { id: 'p_docs', group: 'Workspaces', title: 'Documentation', subtitle: 'Architecture, Blood syntax & safety model', icon: BookOpen, action: () => go('docs') },
      { id: 'p_comm', group: 'Workspaces', title: 'Community & Demo Lab', subtitle: 'Ready-to-run traces & shared programs', icon: FlaskConical, action: () => go('demolab') },
    ];

    const demoItems: SearchEntry[] = demos.map((d) => ({
      id: `d_${d.id}`,
      group: 'Demo Programs',
      title: d.title,
      subtitle: `${d.category} • ${d.entryFile}`,
      icon: FlaskConical,
      action: () => {
        loadDemo(d.id, 'studio');
        setIsSearchOpen(false);
      },
    }));

    const fnItems: SearchEntry[] = activeDemo.functions.map((fn) => ({
      id: `f_${fn.id}`,
      group: 'Active Functions',
      title: `${fn.name}()`,
      subtitle: `${fn.module} • ${fn.signature}`,
      icon: Code2,
      action: () => {
        setSelectedFunctionId(fn.id);
        setActivePage('explorer');
        setIsSearchOpen(false);
      },
    }));

    return [...pages, ...demoItems, ...fnItems];
  }, [demos, activeDemo.functions, loadDemo, setActivePage, setIsSearchOpen, setSelectedFunctionId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-md px-4 pt-20"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-xl rounded-2xl overflow-hidden border border-white/15"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search workspaces, demo programs, or functions..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.06] transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 group-hover:border-[#FF1744]/50 group-hover:text-[#FF1744] transition shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10px] text-slate-500">{item.group}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition" />
                    </div>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  No matching modules, programs, or functions found.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
