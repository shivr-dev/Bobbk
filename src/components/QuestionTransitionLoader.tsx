import React from 'react';
import { Loader2 } from 'lucide-react';
import { useI18n } from '../i18n';

interface QuestionTransitionLoaderProps {
  targetIndex?: number;
  currentQuestionIndex?: number;
  aiModel?: string;
  domain?: 'reading_writing' | 'math' | 'essay';
}

export const QuestionTransitionLoader: React.FC<QuestionTransitionLoaderProps> = ({
  targetIndex,
  currentQuestionIndex,
  domain = 'reading_writing',
}) => {
  const { t, locale } = useI18n();
  const indexToShow = targetIndex || currentQuestionIndex || 1;

  return (
    <div className="w-full flex-1 p-6 md:p-8 flex flex-col justify-center items-center select-none animate-in fade-in duration-200">
      <div className="max-w-2xl w-full bg-white border border-slate-300 rounded-xs p-8 shadow-xs space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#0077c8]">
            <Loader2 className="w-4 h-4 text-[#0077c8] animate-spin" />
            <span>
              {locale === 'zh'
                ? `正在载入第 ${indexToShow} 题...`
                : `Loading Question ${indexToShow}...`}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            {t.loading}
          </div>
        </div>

        {/* Skeleton Passage & Prompt */}
        <div className="space-y-4">
          {domain !== 'math' && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xs border border-slate-200">
              <div className="h-3.5 bg-slate-200 rounded-xs w-3/4 animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded-xs w-full animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded-xs w-5/6 animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded-xs w-2/3 animate-pulse"></div>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <div className="h-4 bg-slate-300 rounded-xs w-1/2 animate-pulse"></div>
            <div className="h-3 bg-slate-200 rounded-xs w-4/5 animate-pulse"></div>
          </div>

          {/* Skeleton Choices */}
          <div className="space-y-2 pt-3">
            {['A', 'B', 'C', 'D'].map((label) => (
              <div
                key={label}
                className="flex items-center space-x-3 p-3 border border-slate-200 rounded-xs bg-white"
              >
                <div className="w-6 h-6 rounded-xs bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-500">
                  {label}
                </div>
                <div className="h-3.5 bg-slate-200 rounded-xs flex-1 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom notice */}
        <div className="flex items-center justify-center space-x-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>{locale === 'zh' ? '请稍候，正在为您准备下一道试题...' : 'Please wait, preparing the next question item...'}</span>
        </div>
      </div>
    </div>
  );
};
