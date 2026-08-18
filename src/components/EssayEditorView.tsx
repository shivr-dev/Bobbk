import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle } from 'lucide-react';
import { useI18n } from '../i18n';

interface EssayEditorViewProps {
  essayTopic: string;
  readingMaterial?: string;
  essayDraft: string;
  onChangeDraft: (text: string) => void;
  onSubmitEssay: () => void;
  isGrading: boolean;
}

export const EssayEditorView: React.FC<EssayEditorViewProps> = ({
  essayTopic,
  readingMaterial,
  essayDraft,
  onChangeDraft,
  onSubmitEssay,
  isGrading,
}) => {
  const [savedStatus, setSavedStatus] = useState<'saved' | 'saving'>('saved');
  const { t, locale } = useI18n();

  const words = essayDraft.trim().split(/\s+/).filter(Boolean).length;
  const chars = essayDraft.length;

  useEffect(() => {
    setSavedStatus('saving');
    const t = setTimeout(() => {
      setSavedStatus('saved');
    }, 600);
    return () => clearTimeout(t);
  }, [essayDraft]);

  return (
    <div className="w-full flex-1 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-300 bg-white min-h-[calc(100vh-100px)] border-x border-slate-300">
      {/* Left: Reading Material & Prompt */}
      <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)] bg-slate-50/50">
        <div className="space-y-4">
          <div className="pb-3 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {locale === 'zh' ? '作文题目与源论述短文' : 'Essay Prompt & Source Passage'}
          </div>

          {/* Prompt Box */}
          <div className="bg-white border border-slate-300 rounded-xs p-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase mb-1">
              {locale === 'zh' ? '写作要求 / Prompt' : 'Prompt'}
            </h3>
            <p className="text-sm text-slate-900 leading-relaxed">
              {essayTopic || (locale === 'zh' ? '分析作者如何构建论点、运用修辞手法与论据以说服读者。' : 'Analyze how the author builds an argument to persuade the audience.')}
            </p>
          </div>

          {/* Reading Material */}
          {readingMaterial && (
            <div className="bg-white border border-slate-300 rounded-xs p-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase mb-2">
                {locale === 'zh' ? '源阅读短文 / Passage' : 'Passage'}
              </h4>
              <div className="font-serif text-[14px] leading-relaxed text-slate-800 space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {readingMaterial.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-3 border-t border-slate-200 text-xs text-slate-500">
          {locale === 'zh'
            ? '分析性写作模块 • 由 AI 依据阅读 (1-8)、分析 (1-8)、写作 (1-8) 三维度评分'
            : 'Digital PTW Essay Task • Scored across Reading (1-8), Analysis (1-8), Writing (1-8)'}
        </div>
      </div>

      {/* Right: Text Editor */}
      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)] bg-white">
        <div className="flex-1 flex flex-col">
          {/* Top Word Count Bar */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 text-xs">
            <div className="flex items-center space-x-3 text-slate-700">
              <span>
                {t.wordCountLabel || 'Words'}: <strong className="font-mono">{words}</strong>
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500 font-mono">{chars} {locale === 'zh' ? '字符' : 'characters'}</span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500">
                {savedStatus === 'saved'
                  ? locale === 'zh'
                    ? '草稿已自动保存'
                    : 'Draft saved'
                  : locale === 'zh'
                  ? '保存中...'
                  : 'Saving...'}
              </span>
            </div>
          </div>

          {/* Main Textarea */}
          <div className="flex-1 min-h-[380px]">
            <textarea
              value={essayDraft}
              onChange={(e) => onChangeDraft(e.target.value)}
              placeholder={locale === 'zh' ? '在此处键入您的分析性论述文章...' : 'Type your essay here...'}
              className="w-full h-full min-h-[380px] p-4 text-[15px] font-serif leading-relaxed text-slate-900 bg-white border border-slate-300 rounded-xs focus:outline-hidden focus:border-[#0077c8] focus:ring-1 focus:ring-[#0077c8] resize-none"
            />
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-end">
          <button
            onClick={onSubmitEssay}
            disabled={isGrading || words < 10}
            className={`px-4 py-2 rounded-xs text-xs font-semibold transition ${
              isGrading || words < 10
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#0077c8] hover:bg-[#005fa3] text-white'
            }`}
          >
            {isGrading ? (locale === 'zh' ? 'AI 正在深度阅卷与评分...' : 'Grading Essay...') : (locale === 'zh' ? '提交作文并获取评分' : 'Submit Essay for Grading')}
          </button>
        </div>
      </div>
    </div>
  );
};
