import React, { useEffect, useState } from 'react';
import { Loader2, Shield, BookOpen, Lock } from 'lucide-react';
import { useI18n } from '../i18n';

interface ExamInitializationLoaderProps {
  examTitle: string;
  examCode: string;
  totalBatchCount?: number;
  onReady?: () => void;
}

export const ExamInitializationLoader: React.FC<ExamInitializationLoaderProps> = ({
  examTitle,
  examCode,
  totalBatchCount = 5,
}) => {
  const { t, locale } = useI18n();
  const [progress, setProgress] = useState(15);
  const [currentStepText, setCurrentStepText] = useState(
    locale === 'zh'
      ? '正在初始化考场安全环境...'
      : 'Initializing secure examination runtime...'
  );

  useEffect(() => {
    const steps =
      locale === 'zh'
        ? [
            { p: 25, text: '启动防作弊安全沙箱与实时监考协议...' },
            { p: 50, text: '正在载入测试模块与试题数据...' },
            { p: 75, text: '校准作答计时器与状态持久化管道...' },
            { p: 95, text: '试卷准备就绪，正在开启试题...' },
          ]
        : [
            { p: 25, text: 'Establishing proctoring protocols & secure sandbox...' },
            { p: 50, text: 'Loading test modules and section items...' },
            { p: 75, text: 'Calibrating timers and state persistence pipeline...' },
            { p: 95, text: 'Session ready. Launching examination...' },
          ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < steps.length) {
        setProgress(steps[currentIdx].p);
        setCurrentStepText(steps[currentIdx].text);
        currentIdx++;
      }
    }, 380);

    return () => clearInterval(interval);
  }, [totalBatchCount, locale]);

  return (
    <div className="fixed inset-0 z-50 bg-[#f8fafc] text-slate-900 flex flex-col items-center justify-center p-6 select-none animate-in fade-in duration-200">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xs p-8 shadow-lg space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-xs bg-[#0077c8]/10 border border-[#0077c8]/20 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-[#0077c8]" />
          </div>
          <div>
            <div className="text-[11px] font-mono tracking-widest text-[#0077c8] uppercase font-bold">
              {examCode} • {locale === 'zh' ? 'Boobk 安全考试系统' : 'Boobk Examination Engine'}
            </div>
            <h2 className="text-base font-bold text-slate-900 truncate">{examTitle}</h2>
          </div>
        </div>

        {/* Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="flex items-center space-x-2 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin text-[#0077c8]" />
              <span>{locale === 'zh' ? '正在准备考场试卷...' : 'Preparing Examination Session...'}</span>
            </span>
            <span className="font-mono font-bold text-[#0077c8] text-sm">{progress}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
            <div
              className="bg-[#0077c8] h-full transition-all duration-300 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-xs font-mono text-slate-500 min-h-[20px] transition-all duration-200">
            {currentStepText}
          </p>
        </div>

        {/* Security notice */}
        <div className="bg-sky-50/60 border border-sky-200 rounded-xs p-3.5 text-xs text-sky-950 space-y-1">
          <div className="flex items-center space-x-1.5 font-bold text-sky-900">
            <Lock className="w-3.5 h-3.5 text-[#0077c8]" />
            <span>{locale === 'zh' ? '考场纪律须知' : 'Test Security Protocol'}</span>
          </div>
          <p className="text-sky-800 text-[11px] leading-relaxed">
            {locale === 'zh'
              ? '考试期间请勿切换应用、截屏或离开全屏模式。所有违规行为均将被防作弊监考系统实时记录。'
              : 'Do not switch windows or leave full screen during the exam. All activity is proctored.'}
          </p>
        </div>
      </div>
    </div>
  );
};
