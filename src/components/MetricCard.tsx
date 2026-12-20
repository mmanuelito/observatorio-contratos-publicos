import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'teal' | 'amber' | 'rose' | 'emerald' | 'slate';
  badge?: string;
  progress?: {
    percent: number;
    label?: string;
  };
  onClick?: () => void;
  className?: string;
}

const ACCENT_STYLES: Record<
  NonNullable<MetricCardProps['accent']>,
  { iconBg: string; iconText: string; bar: string; badgeBg: string; badgeText: string; topBar: string }
> = {
  indigo: {
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-600',
    bar: 'bg-indigo-600',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    topBar: 'from-indigo-500 to-indigo-600',
  },
  teal: {
    iconBg: 'bg-teal-50',
    iconText: 'text-teal-600',
    bar: 'bg-teal-600',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
    topBar: 'from-teal-500 to-teal-600',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
    bar: 'bg-amber-500',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    topBar: 'from-amber-400 to-amber-600',
  },
  rose: {
    iconBg: 'bg-rose-50',
    iconText: 'text-rose-600',
    bar: 'bg-rose-500',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    topBar: 'from-rose-500 to-rose-600',
  },
  emerald: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    bar: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    topBar: 'from-emerald-500 to-emerald-600',
  },
  slate: {
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-600',
    bar: 'bg-slate-600',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    topBar: 'from-slate-500 to-slate-700',
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'indigo',
  badge,
  progress,
  onClick,
  className = '',
}) => {
  const s = ACCENT_STYLES[accent];
  const clampedPct = progress ? Math.min(100, Math.max(0, progress.percent)) : 0;

  return (
    <div
      onClick={onClick}
      className={`card-surface rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between group ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Subtle top accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${s.topBar} opacity-80`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-display">
            {title}
          </p>
          {badge && (
            <span
              className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full font-mono ${s.badgeBg} ${s.badgeText}`}
            >
              {badge}
            </span>
          )}
        </div>
        <div
          className={`p-2.5 rounded-xl ${s.iconBg} ${s.iconText} shrink-0 transition-transform duration-200 group-hover:scale-105`}
        >
          <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight font-display tabular-nums leading-none">
          {value}
        </h3>

        {subtitle && (
          <p
            className="text-xs font-medium text-slate-500 font-sans mt-2 truncate"
            title={subtitle}
          >
            {subtitle}
          </p>
        )}

        {progress && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${s.bar} transition-all duration-500`}
                style={{ width: `${clampedPct}%` }}
              />
            </div>
            {progress.label && (
              <p className="text-[10px] text-slate-400 font-medium mt-1.5 flex justify-between font-mono tabular-nums">
                <span>{progress.label}</span>
                <span className="font-semibold text-slate-600">
                  {clampedPct.toFixed(0)}%
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
