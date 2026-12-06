import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { DESIGN_TOKENS } from '../../config/designTokens';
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
      className={`rounded-[18px] bg-gradient-to-br from-[#F3E8FF]/90 via-[#FAF5FF] to-white border border-[#DDD6FE] p-5 sm:p-6 ${DESIGN_TOKENS.shadows.intelligence}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E9D5FF]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(124,58,237,0.28)]">
            <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-[16px] font-bold text-[#1E293B] tracking-tight">
                Partner360 Intelligence
              </h2>
            </div>
            <p className="text-xs text-[#6D28D9] font-medium mt-0.5">
              Rule-based intelligent insights · Real-time ecosystem scan
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] bg-white/85 border border-[#DDD6FE] px-2.5 py-1 rounded-[9px] tabular-nums">
          <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" aria-hidden="true" />
          {insights.length} active
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="py-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#1E293B]">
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
              className="group rounded-[13px] bg-white/95 border border-[#E9D5FF] p-4 hover:border-[#C4B5FD] hover:shadow-[0_6px_18px_-6px_rgba(124,58,237,0.14)] transition-all duration-150"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#7C3AED]">
                      <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {item.category}
                    </span>
                    <StatusBadge status={item.priority} size="sm" />
                  </div>
                  <h3 className="mt-1.5 font-display text-[14px] font-bold text-[#1E293B] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{item.evidence}</p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#475569] truncate">
                  Recommended: {item.recommendedAction}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      route: item.targetRoute,
                      filter: item.targetFilter,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:text-[#5B21B6] bg-[#F3E8FF]/60 hover:bg-[#F3E8FF] px-2.5 py-1 rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
