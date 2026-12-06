import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IntelligentInsight } from '../../types/domain';
import { StatusBadge } from '../ui/StatusBadge';

interface IntelligentInsightsPanelProps {
  insights: IntelligentInsight[];
  maxItems?: number;
}

export const IntelligentInsightsPanel: React.FC<IntelligentInsightsPanelProps> = ({
  insights,
  maxItems = 6,
}) => {
  const { navigate } = useApp();
  const visible = insights.slice(0, maxItems);

  return (
    <section
      aria-label="Partner360 Intelligence"
      className="rounded-[16px] bg-gradient-to-br from-[#F3E8FF]/75 via-[#FAF5FF] to-white border border-[#E9D5FF] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E9D5FF]/70">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-4.5 h-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-[15.5px] font-bold text-[#1E293B]">
              Partner360 Intelligence
            </h2>
            <p className="text-xs text-[#6D28D9] font-medium">
              Rule-based intelligent insights · Live record analysis
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-[#6D28D9] tabular-nums">
          {insights.length} active recommendation{insights.length === 1 ? '' : 's'}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="py-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#22C55E] mx-auto" />
          <p className="mt-2 text-sm font-semibold text-[#1E293B]">
            All ecosystem checks look healthy
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            No pending bottlenecks or policy alerts detected across your accessible records.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {visible.map((item) => (
            <li
              key={item.id}
              className="rounded-[12px] bg-white/90 border border-[#E9D5FF]/80 p-3.5 hover:border-[#C4B5FD] hover:shadow-xs transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium text-[#7C3AED]">
                      {item.category}
                    </span>
                    <StatusBadge status={item.priority} size="sm" />
                  </div>
                  <h3 className="mt-1 text-[13.5px] font-semibold text-[#1E293B] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{item.evidence}</p>
                </div>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#475569] truncate">
                  Next step: {item.recommendedAction}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      route: item.targetRoute,
                      filter: item.targetFilter,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:text-[#5B21B6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
