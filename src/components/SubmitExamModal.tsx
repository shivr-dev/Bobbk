import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  FileCheck,
  Loader2,
  X,
  ArrowRight,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { Question, StudentAnswer } from '../types';
import { useI18n } from '../i18n';

interface SubmitExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  isSubmitting: boolean;
  totalQuestions: number;
  questions: Question[];
  answers: Record<string, StudentAnswer>;
  isEssaySection?: boolean;
  essayDraft?: string;
  onNavigateToQuestion?: (index: number) => void;
}

export const SubmitExamModal: React.FC<SubmitExamModalProps> = ({
  isOpen,
  onClose,
  onConfirmSubmit,
  isSubmitting,
  totalQuestions,
  questions,
  answers,
  isEssaySection = false,
  essayDraft = '',
  onNavigateToQuestion,
}) => {
  const { t, locale } = useI18n();

  if (!isOpen) return null;

  const isZh = locale.startsWith('zh');

  // Count answered, unanswered, flagged
  let answeredCount = 0;
  let flaggedCount = 0;

  for (let i = 1; i <= totalQuestions; i++) {
    const q = questions.find((item) => item.index === i);
    const ans = q ? answers[q.id] : undefined;
    if (ans && ans.studentAnswer !== undefined && ans.studentAnswer !== '') {
      if (Array.isArray(ans.studentAnswer) ? ans.studentAnswer.length > 0 : true) {
        answeredCount++;
      }
    }
    if (ans?.flagged) {
      flaggedCount++;
    }
  }

  const unansweredCount = Math.max(0, totalQuestions - answeredCount);
  const essayWords = essayDraft.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#1b2738] text-white px-6 py-4.5 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <FileCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                {t.confirmSubmitTitle || (isZh ? '确认提交考试？' : 'Confirm Exam Submission')}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isZh ? '请仔细确认答题情况，提交后将立即进行智能评卷' : 'Review your answers before official score generation'}
              </p>
            </div>
          </div>
          {!isSubmitting && (
            <button
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4.5 max-h-[70vh] overflow-y-auto">
          {/* Summary Stats Pill Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
              <span className="text-[11px] text-slate-500 block mb-0.5">
                {t.answered || (isZh ? '已作答' : 'Answered')}
              </span>
              <span className="text-lg font-bold font-mono text-emerald-600">
                {answeredCount} <span className="text-xs font-normal text-slate-400">/ {totalQuestions}</span>
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
              <span className="text-[11px] text-slate-500 block mb-0.5">
                {t.unanswered || (isZh ? '未作答' : 'Unanswered')}
              </span>
              <span className={`text-lg font-bold font-mono ${unansweredCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
                {unansweredCount}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
              <span className="text-[11px] text-slate-500 block mb-0.5">
                {t.flagged || (isZh ? '待复查标记' : 'Flagged')}
              </span>
              <span className="text-lg font-bold font-mono text-amber-500 flex items-center justify-center space-x-1">
                <Bookmark className="w-3.5 h-3.5 fill-current inline" />
                <span>{flaggedCount}</span>
              </span>
            </div>
          </div>

          {/* Unanswered Warning Banner if any */}
          {unansweredCount > 0 && !isEssaySection && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg flex items-start space-x-2.5 text-amber-800 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">
                  {isZh ? `注意：您还有 ${unansweredCount} 道题目尚未作答` : `Warning: You have ${unansweredCount} unanswered question(s)`}
                </strong>
                <span>
                  {isZh
                    ? '未作答题目将无法获得相应分数。您可以点击下方题号直接跳转作答，或点击确认提交结束本场考试。'
                    : 'Unanswered questions will not earn points. You may click a question number below to answer, or submit to finalize.'}
                </span>
              </div>
            </div>
          )}

          {/* Essay Section Notice if applicable */}
          {isEssaySection && (
            <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-lg flex items-start space-x-2.5 text-sky-900 text-xs">
              <FileText className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">
                  {isZh ? '分析性写作模块 (Analytical Essay)' : 'Analytical Essay Section'}
                </strong>
                <span>
                  {isZh
                    ? `当前作文草稿字数：${essayWords} 词。提交后 AI 评卷引擎将对阅读理解、论证分析与英文写作三项维度进行权威打分。`
                    : `Current essay word count: ${essayWords} words. AI will evaluate Reading, Analysis, and Writing rubrics upon submission.`}
                </span>
              </div>
            </div>
          )}

          {/* Question Grid Status */}
          {!isEssaySection && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{isZh ? '答题状态速览 (点击题号可直接跳转复查)' : 'Question Status Matrix (Click to jump)'}</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  {isZh ? '绿色=已答 • 灰色=未答' : 'Green=Answered • Gray=Unanswered'}
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 p-2 bg-slate-100/70 border border-slate-200 rounded-lg max-h-36 overflow-y-auto">
                {Array.from({ length: totalQuestions }).map((_, i) => {
                  const idx = i + 1;
                  const q = questions.find((item) => item.index === idx);
                  const isAns = q && answers[q.id] && answers[q.id].studentAnswer;
                  const isFlg = q && answers[q.id]?.flagged;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        if (onNavigateToQuestion) {
                          onNavigateToQuestion(idx);
                          onClose();
                        }
                      }}
                      className={`relative h-8 rounded-md text-xs font-bold font-mono flex items-center justify-center transition border ${
                        isAns
                          ? 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900'
                      } ${isSubmitting ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                    >
                      <span>{idx}</span>
                      {isFlg && (
                        <Bookmark className="w-2.5 h-2.5 text-amber-300 fill-current absolute top-0.5 right-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Scoring Notice */}
          <p className="text-[11px] text-slate-500 leading-relaxed text-center">
            {t.confirmSubmitDesc || (isZh ? '提交后系统将立即完成评卷并生成包含防伪加密校验码的官方正式成绩单。' : 'Official scaled scores and item analysis will be generated immediately.')}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {isZh ? '返回继续检查' : 'Return to Review'}
          </button>

          <button
            type="button"
            onClick={onConfirmSubmit}
            disabled={isSubmitting}
            className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm hover:shadow cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isZh ? '正在评卷并生成报告...' : 'Grading & Generating...'}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.submitExam || (isZh ? '确认提交试卷' : 'Submit Exam')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
