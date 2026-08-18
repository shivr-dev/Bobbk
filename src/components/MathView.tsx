import React, { useState } from 'react';
import { Strikethrough } from 'lucide-react';
import { Question } from '../types';
import { MathRenderer } from './MathRenderer';
import { useI18n } from '../i18n';

interface MathViewProps {
  question: Question;
  selectedAnswer: string | string[];
  onSelectAnswer: (answer: string | string[]) => void;
  eliminatedChoices: string[];
  onToggleEliminate: (label: string) => void;
  onOpenCalculator: () => void;
  onOpenFormula: () => void;
}

export const MathView: React.FC<MathViewProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  eliminatedChoices,
  onToggleEliminate,
  onOpenCalculator,
  onOpenFormula,
}) => {
  const [isEliminateMode, setIsEliminateMode] = useState(false);
  const { t, locale } = useI18n();
  const isGridIn = question.type === 'math_grid';
  const isMultiSelect = question.type === 'math_multi';

  // Multi-select toggle
  const handleToggleMulti = (label: string) => {
    const current = Array.isArray(selectedAnswer)
      ? [...selectedAnswer]
      : typeof selectedAnswer === 'string' && selectedAnswer
      ? selectedAnswer.split(',')
      : [];

    let updated: string[];
    if (current.includes(label)) {
      updated = current.filter((l) => l !== label);
    } else {
      updated = [...current, label].sort();
    }
    onSelectAnswer(updated);
  };

  // Grid-In character input
  const handleGridInChar = (char: string) => {
    const cur = typeof selectedAnswer === 'string' ? selectedAnswer : '';
    if (cur.length < 7) {
      onSelectAnswer(cur + char);
    }
  };

  const handleGridInBackspace = () => {
    const cur = typeof selectedAnswer === 'string' ? selectedAnswer : '';
    onSelectAnswer(cur.slice(0, -1));
  };

  return (
    <div className="w-full flex-1 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-300 bg-white min-h-[calc(100vh-100px)] border-x border-slate-300">
      {/* Left Area (Question Prompt with special math formula rendering) */}
      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)]">
        <div>
          <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-200">
            <span className="w-6 h-6 flex items-center justify-center bg-slate-900 text-white font-mono text-xs font-bold rounded-xs">
              {question.index}
            </span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {isGridIn
                ? (locale === 'zh' ? '填空解答题 (Student-Produced Response)' : 'Student-Produced Response')
                : isMultiSelect
                ? (locale === 'zh' ? '多选题 (Multiple Select)' : 'Multiple Select')
                : (locale === 'zh' ? '单项选择题 (Multiple Choice)' : 'Multiple Choice')}
            </span>
          </div>

          {/* Question Text with KaTeX Math Rendering */}
          <div className="text-[15.5px] leading-relaxed text-slate-900 font-medium mb-6 select-text">
            <MathRenderer content={question.prompt} />
          </div>
        </div>

        {/* Quick Tools Callout */}
        <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{locale === 'zh' ? '客观题作答区' : 'Question Assessment Area'}</span>
          <span className="text-slate-400 font-mono text-[11px]">Item #{question.index}</span>
        </div>
      </div>

      {/* Right Area (Answer Options / Grid Input) */}
      <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)] bg-slate-50/50">
        <div>
          {/* Header row with eliminate button */}
          {!isGridIn && (
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <span className="text-xs font-semibold text-slate-600">
                {locale === 'zh' ? '请选择答案：' : 'Select your answer:'}
              </span>
              <button
                onClick={() => setIsEliminateMode(!isEliminateMode)}
                className={`text-xs px-2.5 py-1 rounded-xs border transition flex items-center space-x-1 cursor-pointer ${
                  isEliminateMode
                    ? 'bg-red-50 border-red-300 text-red-700 font-bold'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Strikethrough className="w-3.5 h-3.5" />
                <span>{isEliminateMode ? (locale === 'zh' ? '排除模式：开启' : 'Eliminate: ON') : t.eliminateOption}</span>
              </button>
            </div>
          )}

          {/* 1. Multiple Choice Options with Math Formulas */}
          {!isGridIn && !isMultiSelect && question.choices && (
            <div className="space-y-2.5">
              {question.choices.map((choice) => {
                const isSelected = selectedAnswer === choice.label;
                const isEliminated = eliminatedChoices.includes(choice.label);

                return (
                  <div
                    key={choice.label}
                    onClick={() => {
                      if (isEliminateMode) {
                        onToggleEliminate(choice.label);
                      } else {
                        onSelectAnswer(choice.label);
                      }
                    }}
                    className={`p-3.5 border rounded-xs flex items-start space-x-3 cursor-pointer transition select-none ${
                      isSelected
                        ? 'border-[#0077c8] bg-[#0077c8]/5 text-slate-900 ring-1 ring-[#0077c8]'
                        : isEliminated
                        ? 'border-slate-200 bg-slate-100/80 opacity-40 line-through'
                        : 'border-slate-300 bg-white hover:border-slate-400 text-slate-800'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 transition ${
                        isSelected
                          ? 'border-[#0077c8] bg-[#0077c8] text-white'
                          : 'border-slate-400 bg-white text-slate-700'
                      }`}
                    >
                      {choice.label}
                    </div>

                    <div className="text-[14px] leading-snug pt-0.5 flex-1">
                      <MathRenderer content={choice.text} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. Multi-Select Options */}
          {isMultiSelect && question.choices && (
            <div className="space-y-2.5">
              <div className="text-xs text-slate-500 mb-2">
                {locale === 'zh' ? '（请选择所有正确项）' : '(Select all correct choices that apply)'}
              </div>
              {question.choices.map((choice) => {
                const isSelected = Array.isArray(selectedAnswer)
                  ? selectedAnswer.includes(choice.label)
                  : typeof selectedAnswer === 'string' &&
                    selectedAnswer.split(',').includes(choice.label);

                return (
                  <div
                    key={choice.label}
                    onClick={() => handleToggleMulti(choice.label)}
                    className={`p-3.5 border rounded-xs flex items-start space-x-3 cursor-pointer transition select-none ${
                      isSelected
                        ? 'border-[#0077c8] bg-[#0077c8]/5 text-slate-900 ring-1 ring-[#0077c8]'
                        : 'border-slate-300 bg-white hover:border-slate-400 text-slate-800'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-xs border flex items-center justify-center font-bold text-xs shrink-0 transition ${
                        isSelected
                          ? 'border-[#0077c8] bg-[#0077c8] text-white'
                          : 'border-slate-400 bg-white text-slate-700'
                      }`}
                    >
                      {choice.label}
                    </div>

                    <div className="text-[14px] leading-snug pt-0.5 flex-1">
                      <MathRenderer content={choice.text} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. Grid-In (Student-Produced Numeric Response) */}
          {isGridIn && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-300 rounded-xs p-4 space-y-3">
                <div className="text-xs text-slate-600 font-medium">
                  {locale === 'zh'
                    ? '请输入您的数值答案（支持整数、分数如 3/4、或小数如 1.75）：'
                    : 'Enter your numerical answer (integers, fractions like 3/4, or decimals like 1.75):'}
                </div>

                {/* Answer Display */}
                <div className="h-12 border-2 border-slate-400 bg-white rounded-xs flex items-center justify-center font-mono text-xl font-bold tracking-widest text-slate-900">
                  {typeof selectedAnswer === 'string' && selectedAnswer
                    ? selectedAnswer
                    : <span className="text-slate-300">{locale === 'zh' ? '填写答案' : 'Answer'}</span>}
                </div>

                {/* On-screen Keypad */}
                <div className="grid grid-cols-3 gap-1.5 pt-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '/'].map((char) => (
                    <button
                      key={char}
                      onClick={() => handleGridInChar(char)}
                      className="py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xs text-sm font-mono font-bold text-slate-800 transition active:bg-slate-300 cursor-pointer"
                    >
                      {char}
                    </button>
                  ))}
                  <button
                    onClick={handleGridInBackspace}
                    className="col-span-2 py-2 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded-xs text-xs font-semibold text-slate-800 transition cursor-pointer"
                  >
                    {locale === 'zh' ? '退格' : 'Backspace'}
                  </button>
                  <button
                    onClick={() => onSelectAnswer('')}
                    className="py-2 bg-red-100 hover:bg-red-200 border border-red-300 rounded-xs text-xs font-semibold text-red-800 transition cursor-pointer"
                  >
                    {locale === 'zh' ? '清空' : 'Clear'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footnote */}
        <div className="text-[11px] text-slate-400 mt-6">
          {locale === 'zh' ? '全仿真考试界面' : 'Official Digital PTW Testing Interface'}
        </div>
      </div>
    </div>
  );
};
