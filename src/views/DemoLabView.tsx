import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, FlaskConical, Layers, PlayCircle, Sparkles, Users } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { useSimulation } from '../engine/useSimulation';
import type { DemoProgram } from '../engine/types';

export const DemoLabView: React.FC = () => {
  const { demos, activeDemo, loadDemo } = useSimulation();
  const [category, setCategory] = useState<'All' | DemoProgram['category']>('All');

  const filtered = demos.filter((d) => category === 'All' || d.category === category);

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#42A5FF]">
            <Users className="w-3.5 h-3.5" />
            COMMUNITY TRACES & SOFTWARE X-RAY DEMO LAB
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Community & Ready-to-Run Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Explore curated architectural traces and community-inspired benchmarks. Launch any
            program directly into Studio, Memory X-Ray, or the Execution Engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full glass-pill p-1">
          {(['All', 'Memory', 'Execution', 'Architecture', 'Safety'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                category === cat
                  ? 'bg-[#FF1744]/20 text-white border border-[#FF1744]/45'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((demo, idx) => {
          const isCurrent = demo.id === activeDemo.id;
          const snippet = demo.files[0]?.content.split('\n').slice(0, 7).join('\n') ?? '';

          return (
            <motion.div
              key={demo.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
            >
              <GlassCard
                variant={isCurrent ? 'crimson' : 'default'}
                className="p-5 h-full flex flex-col justify-between gap-4 rounded-2xl"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#42A5FF] flex items-center gap-1">
                        <FlaskConical className="w-3 h-3" />
                        {demo.category} • {demo.entryFile}
                      </span>
                      <h2 className="font-display text-lg font-bold text-white mt-0.5">
                        {demo.title}
                      </h2>
                      <p className="text-xs text-slate-400">{demo.subtitle}</p>
                    </div>
                    <StatusBadge
                      tone={
                        demo.safetyStatus === 'safe'
                          ? 'safe'
                          : demo.safetyStatus === 'warning'
                            ? 'warning'
                            : 'critical'
                      }
                    >
                      {demo.safetyStatus}
                    </StatusBadge>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{demo.description}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {demo.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-[#873CFF]" />
                        {h}
                      </span>
                    ))}
                  </div>

                  <pre className="rounded-xl border border-white/[0.06] bg-[#050609] p-3 font-mono text-[10px] text-slate-300 overflow-x-auto leading-relaxed">
                    {snippet}
                  </pre>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => loadDemo(demo.id, 'studio')}
                    className="inline-flex items-center justify-center gap-1 rounded-full btn-crimson-glow py-2 px-2 text-[11px] font-semibold text-white cursor-pointer transition"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => loadDemo(demo.id, 'memory')}
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-[#873CFF]/40 bg-[#873CFF]/15 hover:bg-[#873CFF]/25 py-2 px-2 text-[11px] font-semibold text-purple-200 cursor-pointer transition"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Memory
                  </button>
                  <button
                    type="button"
                    onClick={() => loadDemo(demo.id, 'simulator')}
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-[#42A5FF]/40 bg-[#42A5FF]/15 hover:bg-[#42A5FF]/25 py-2 px-2 text-[11px] font-semibold text-sky-200 cursor-pointer transition"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    Simulate
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
