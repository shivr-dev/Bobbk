import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Bookmark, Check, Grid, CheckCircle2, Loader2 } from 'lucide-react';
import { Question, StudentAnswer } from '../types';
import { useI18n } from '../i18n';

interface QuestionBottomNavProps {
  currentIndex: number;
  totalQuestions: number;
  questions: Question[];
  answers: Record<string, StudentAnswer>;
  onNavigate: (index: number) => void;
  onNext: () => void;
  onBack: () => void;
  onSubmitExam: () => void;
  isLastQuestion: boolean;
  isEssaySection?: boolean;
  loading?: boolean;
  linearNavigation?: boolean;
}

export const QuestionBottomNav: React.FC<QuestionBottomNavProps> = ({
  currentIndex,
  totalQuestions,
  questions,
  answers,
  onNavigate,
  onNext,
  onBack,
  onSubmitExam,
  isLastQuestion,
  isEssaySection,
  loading = false,
  linearNavigation = false,
}) => {
  const [showMatrix, setShowMatrix] = useState(false);
  const { t, locale } = useI18n();

  return (
    <footer className="w-full bg-[#1b2738] text-white border-t border-slate-700 select-none relative z-30 h-13 flex items-center justify-between px-4">
      {/* Left: Back Button */}
      {!linearNavigation ? (
        <button
          onClick={onBack}
          disabled={loading || (currentIndex <= 1 && !isEssaySection)}
          className={`px-4 py-1.5 rounded-xs text-xs font-semibold border transition flex items-center space-x-1.5 ${
            loading || (currentIndex <= 1 && !isEssaySection)
              ? 'border-slate-800 bg-slate-900/50 text-slate-600 cursor-not-allowed'
              : 'border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
          }`}
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin text-slate-500" />}
          <span>{t.back}</span>
        </button>
      ) : (
        <div className="text-[11px] text-slate-400 font-medium px-2 py-1 bg-slate-800/80 rounded-xs border border-slate-700">
          {locale === 'zh' ? '单向作答模式（不可回退）' : 'Sequential Exam Mode (No Backtracking)'}
        </div>
      )}

      {/* Center: Question Matrix Toggle */}
      <div className="relative">
        <button
          onClick={() => !loading && !linearNavigation && setShowMatrix(!showMatrix)}
          disabled={loading || linearNavigation}
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-xs bg-slate-800 border border-slate-600 text-xs font-semibold transition text-slate-100 ${
            loading || linearNavigation ? 'opacity-90 cursor-default' : 'hover:bg-slate-700 cursor-pointer'
          }`}
        >
          <span>
            {isEssaySection
              ? t.essaySection
              : locale === 'zh'
              ? `第 ${currentIndex} 题 / 共 ${totalQuestions} 题`
              : `Question ${currentIndex} of ${totalQuestions}`}
          </span>
        </button>

        {/* Question Review Grid Popover (Only available in non-linear mode) */}
        {showMatrix && !linearNavigation && (
          <div className="absolute bottom-11 left-1/2 -translate-x-1/2 w-80 bg-[#1b2738] border border-slate-600 rounded-xs shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-700">
              <span className="text-xs font-semibold text-slate-200">
                {t.questionNavigator}
              </span>
              <span className="text-[11px] text-slate-400">
                {Object.keys(answers).length}/{totalQuestions} {t.answered}
              </span>
            </div>

            {/* Grid of Question buttons */}
            <div className="grid grid-cols-5 gap-1.5 max-h-48 overflow-y-auto p-1">
              {Array.from({ length: totalQuestions }).map((_, i) => {
                const idx = i + 1;
                const q = questions.find((item) => item.index === idx);
                const isAnswered = q && answers[q.id] && answers[q.id].studentAnswer;
                const isFlagged = q && answers[q.id]?.flagged;
                const isCurrent = idx === currentIndex && !isEssaySection;

                return (
                  <button
                    key={idx}
                    disabled={loading}
                    onClick={() => {
                      onNavigate(idx);
                      setShowMatrix(false);
                    }}
                    className={`relative h-9 rounded-xs font-mono text-xs font-bold flex items-center justify-center transition border ${
                      isCurrent
                        ? 'border-white text-white bg-[#0077c8]'
                        : isAnswered
                        ? 'bg-slate-700 border-slate-500 text-white hover:bg-slate-600'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <span>{idx}</span>

                    {isFlagged && (
                      <Bookmark className="w-2.5 h-2.5 text-amber-400 fill-current absolute top-0.5 right-0.5" />
                    )}

                    {isAnswered && !isCurrent && (
                      <Check className="w-2.5 h-2.5 text-emerald-400 absolute bottom-0.5 right-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-around text-[10px] text-slate-400">
              <span className="flex items-center">
                <span className="w-2 h-2 bg-[#0077c8] rounded-xs mr-1" /> {t.current}
              </span>
              <span className="flex items-center">
                <span className="w-2 h-2 bg-slate-700 rounded-xs mr-1" /> {t.answered}
              </span>
              <span className="flex items-center">
                <Bookmark className="w-2.5 h-2.5 text-amber-400 fill-current mr-0.5" /> {t.flagged}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Next or Submit */}
      {isLastQuestion ? (
        <button
          type="button"
          onClick={onSubmitExam}
          disabled={loading}
          className={`px-4 py-1.5 rounded-xs text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center space-x-1.5 shadow-xs ${
            loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow'
          }`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          <span>{t.submitExam}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          disabled={loading}
          className={`px-4 py-1.5 rounded-xs text-xs font-semibold bg-[#0077c8] hover:bg-[#005fa3] text-white transition flex items-center space-x-1.5 ${
            loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>{loading ? t.loading : t.next}</span>
        </button>
      )}
    </footer>
  );
};

