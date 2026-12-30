import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'crimson';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  variant = 'default',
}) => {
  const base = variant === 'crimson' ? 'glass-panel-crimson' : 'glass-panel';
  return <div className={`${base} rounded-2xl ${className}`}>{children}</div>;
};

interface StatusBadgeProps {
  tone: 'safe' | 'warning' | 'critical' | 'cyan' | 'purple' | 'crimson';
  children: React.ReactNode;
  pulse?: boolean;
}

const TONE_MAP: Record<StatusBadgeProps['tone'], string> = {
  safe: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/30',
  warning: 'bg-amber-500/12 text-amber-300 border-amber-400/35',
  critical: 'bg-[#FF1744]/15 text-rose-200 border-[#FF1744]/45',
  cyan: 'bg-[#42A5FF]/12 text-sky-200 border-[#42A5FF]/35',
  purple: 'bg-[#873CFF]/14 text-purple-200 border-[#873CFF]/40',
  crimson: 'bg-[#FF1744]/15 text-rose-200 border-[#FF1744]/45',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, children, pulse }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${TONE_MAP[tone]}`}
  >
    {pulse && (
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
      </span>
    )}
    {children}
  </span>
);
