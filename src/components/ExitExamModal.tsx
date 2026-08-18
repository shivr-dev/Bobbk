import React from 'react';
import { LogOut, AlertCircle, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface ExitExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmExit: () => void;
}

export const ExitExamModal: React.FC<ExitExamModalProps> = ({
  isOpen,
  onClose,
  onConfirmExit,
}) => {
  const { locale } = useI18n();
  if (!isOpen) return null;

  const isZh = locale.startsWith('zh');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="bg-[#1b2738] text-white px-5 py-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <LogOut className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">
              {isZh ? '暂停并退出考试？' : 'Pause & Exit Exam?'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-700 leading-relaxed">
            {isZh
              ? '您的本场答题记录与已保存答案已同步存储。退出后，您可以随时在考生主界面重新进入考试继续作答。'
              : 'Your answers and progress are saved. You can resume this exam session anytime from your dashboard.'}
          </p>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500">
            {isZh
              ? '提示：计时器将在您离开考场后暂停记录，重新进入考场后恢复。'
              : 'Notice: The timer will pause while you are outside the exam session.'}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            {isZh ? '继续考试' : 'Continue Exam'}
          </button>

          <button
            type="button"
            onClick={onConfirmExit}
            className="py-2 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
          >
            {isZh ? '确认退出' : 'Exit Exam'}
          </button>
        </div>
      </div>
    </div>
  );
};
