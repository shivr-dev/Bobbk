import React, { useState } from 'react';
import { Strikethrough, Highlighter, Eraser, Table, List, Sparkles } from 'lucide-react';
import { Question } from '../types';
import { MathRenderer } from './MathRenderer';
import { useI18n } from '../i18n';

interface ReadingWritingViewProps {
  question: Question;
  selectedAnswer: string;
  onSelectAnswer: (answer: string) => void;
  eliminatedChoices: string[];
  onToggleEliminate: (label: string) => void;
  highlighterActive: boolean;
}

export const ReadingWritingView: React.FC<ReadingWritingViewProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  eliminatedChoices,
  onToggleEliminate,
  highlighterActive,
}) => {
  const [isEliminateMode, setIsEliminateMode] = useState(false);
  const [highlightList, setHighlightList] = useState<string[]>([]);
  const [activeSelection, setActiveSelection] = useState<string | null>(null);
  const { t, locale } = useI18n();

  // Capture selection
  const handleSelectionChange = () => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      const txt = sel.toString().trim();
      setActiveSelection(txt);
      if (highlighterActive) {
        addHighlight(txt);
      }
    } else {
      setActiveSelection(null);
    }
  };

  const addHighlight = (text: string) => {
    if (!text || text.length < 2) return;
    setHighlightList((prev) => {
      if (prev.includes(text)) return prev;
      return [...prev, text];
    });
  };

  const removeHighlight = (textToRemove: string) => {
    setHighlightList((prev) => prev.filter((t) => t !== textToRemove));
  };

  const clearAllHighlights = () => {
    setHighlightList([]);
  };

  // Render text with interactive <mark> highlighting
  const renderHighlightedText = (rawText: string) => {
    if (!rawText) return null;
    if (highlightList.length === 0) {
      return <MathRenderer content={rawText} />;
    }

    // Sort by length descending to match longer phrases first
    const sorted = [...highlightList].filter(Boolean).sort((a, b) => b.length - a.length);
    if (sorted.length === 0) return <MathRenderer content={rawText} />;

    // Escape regex characters
    const escaped = sorted.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const segments = rawText.split(regex);

    return (
      <>
        {segments.map((seg, idx) => {
          const isMarked = sorted.some((h) => h.toLowerCase() === seg.toLowerCase());
          if (isMarked) {
            return (
              <mark
                key={`hl-${idx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeHighlight(seg);
                }}
                className="bg-yellow-200/90 text-slate-900 px-0.5 rounded-xs cursor-pointer hover:bg-yellow-300 transition select-text"
                title={locale === 'zh' ? '点击取消此高亮' : 'Click to remove this highlight'}
              >
                <MathRenderer content={seg} />
              </mark>
            );
          }
          return <MathRenderer key={`seg-${idx}`} content={seg} />;
        })}
      </>
    );
  };

  const questionTypeName = t.questionTypes[question.type] || question.type;

  return (
    <div className="w-full flex-1 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-300 bg-white min-h-[calc(100vh-100px)] border-x border-slate-300">
      {/* Left Pane: Passage, Data Chart, or Student Notes */}
      <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)]">
        <div>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {locale === 'zh' ? '阅读短文 / 考查材料' : 'Passage & Stimulus'}
              </span>
              <span className="text-[11px] font-medium text-[#0077c8] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-xs">
                {questionTypeName}
              </span>
            </div>

            {/* Highlighter toolbar indicators */}
            <div className="flex items-center space-x-2">
              {highlightList.length > 0 && (
                <button
                  onClick={clearAllHighlights}
                  className="flex items-center space-x-1 text-[11px] text-slate-500 hover:text-red-600 bg-slate-100 hover:bg-red-50 border border-slate-200 px-2 py-0.5 rounded-xs transition cursor-pointer"
                  title={t.clearHighlights}
                >
                  <Eraser className="w-3 h-3" />
                  <span>{t.clearHighlights} ({highlightList.length})</span>
                </button>
              )}

              {activeSelection && !highlighterActive && (
                <button
                  onClick={() => addHighlight(activeSelection)}
                  className="flex items-center space-x-1 text-[11px] text-amber-900 bg-yellow-100 hover:bg-yellow-200 border border-yellow-300 px-2 py-0.5 rounded-xs transition cursor-pointer"
                >
                  <Highlighter className="w-3 h-3 text-amber-700" />
                  <span>{locale === 'zh' ? '高亮选中文字' : 'Highlight Selection'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Student Bullet Notes Stimulus (for Rhetorical Synthesis) */}
          {question.bulletNotes && question.bulletNotes.length > 0 && (
            <div className="mb-5 p-4 bg-slate-50 border border-slate-300 rounded-xs space-y-2.5">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 pb-1 border-b border-slate-200">
                <List className="w-3.5 h-3.5 text-[#0077c8]" />
                <span>
                  {locale === 'zh'
                    ? '学生在调研课题时记录了以下要点笔记：'
                    : 'While researching a topic, a student took the following notes:'}
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-800 leading-relaxed font-sans">
                {question.bulletNotes.map((note, idx) => (
                  <li key={idx}>
                    <MathRenderer content={note} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Data Table Stimulus (for Command of Evidence - Quantitative) */}
          {question.dataChart && (
            <div className="mb-5 p-4 bg-white border border-slate-300 rounded-xs shadow-xs space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 text-center justify-center pb-1">
                <Table className="w-3.5 h-3.5 text-[#0077c8]" />
                <span>{question.dataChart.title}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse border border-slate-300">
                  <thead className="bg-slate-100 text-slate-700 font-semibold">
                    <tr>
                      {question.dataChart.headers.map((h, hi) => (
                        <th key={hi} className="border border-slate-300 px-3 py-2 text-center">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {question.dataChart.rows.map((row, ri) => (
                      <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="border border-slate-300 px-3 py-1.5 text-slate-800 text-center">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {question.dataChart.caption && (
                <p className="text-[11px] text-slate-500 italic text-center pt-1">
                  {question.dataChart.caption}
                </p>
              )}
            </div>
          )}

          {/* Passage Content */}
          <div
            onMouseUp={handleSelectionChange}
            className={`font-serif text-[15.5px] leading-relaxed text-slate-900 select-text ${
              highlighterActive ? 'cursor-text' : ''
            }`}
          >
            {question.passage ? (
              renderHighlightedText(question.passage)
            ) : !question.bulletNotes && !question.dataChart ? (
              <div className="text-slate-400 italic text-xs">
                {locale === 'zh'
                  ? '本题无独立长篇短文，请直接阅读右侧问题与选项。'
                  : 'No separate passage for this item. Refer to the question prompt on the right.'}
              </div>
            ) : null}
          </div>
        </div>

        {highlighterActive && (
          <div className="mt-4 pt-2 border-t border-slate-200 text-[11px] text-amber-800 flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <Highlighter className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {locale === 'zh'
                  ? '高亮标记笔已激活：鼠标划选文字即可高亮；点击已高亮单词可清除。'
                  : 'Highlighter active: drag over any words to highlight. Click a highlight to remove it.'}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Right Pane: Question & Choices */}
      <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[calc(100vh-100px)] bg-slate-50/50">
        <div>
          {/* Top of right pane */}
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <span className="w-6 h-6 flex items-center justify-center bg-slate-900 text-white font-mono text-xs font-bold rounded-xs">
                {question.index}
              </span>
            </div>

            {/* Eliminate Choices Mode */}
            <button
              onClick={() => setIsEliminateMode(!isEliminateMode)}
              className={`flex items-center space-x-1 text-xs px-2.5 py-1 rounded-xs border transition cursor-pointer ${
                isEliminateMode
                  ? 'bg-slate-200 border-slate-400 text-slate-900 font-semibold'
                  : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-700'
              }`}
              title={t.eliminateOption}
            >
              <Strikethrough className="w-3.5 h-3.5" />
              <span>{isEliminateMode ? (locale === 'zh' ? '退出排除模式' : 'Cross-out Mode') : (locale === 'zh' ? '排除选项 (ABC)' : 'Cross-out (ABC)')}</span>
            </button>
          </div>

          {/* Question Prompt with Math and Highlight support */}
          <div
            onMouseUp={handleSelectionChange}
            className="text-[15px] font-medium text-slate-900 mb-6 leading-relaxed select-text"
          >
            {renderHighlightedText(question.prompt)}
          </div>

          {/* Choices */}
          <div className="space-y-3">
            {question.choices?.map((choice) => {
              const isSelected = selectedAnswer === choice.label;
              const isEliminated = eliminatedChoices.includes(choice.label);

              return (
                <div
                  key={choice.label}
                  className={`group relative flex items-start p-3.5 rounded-xs border text-sm transition ${
                    isEliminated
                      ? 'bg-slate-100 border-slate-200 opacity-40'
                      : isSelected
                      ? 'bg-blue-50/70 border-[#0077c8] ring-1 ring-[#0077c8]'
                      : 'bg-white border-slate-300 hover:border-slate-400 hover:bg-slate-50 cursor-pointer'
                  }`}
                  onClick={() => {
                    if (!isEliminated) {
                      onSelectAnswer(choice.label);
                    }
                  }}
                >
                  {/* Option Label Letter Circle */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3.5 shrink-0 border transition ${
                      isSelected
                        ? 'bg-[#0077c8] text-white border-[#0077c8]'
                        : 'bg-white text-slate-700 border-slate-400 group-hover:border-slate-600'
                    }`}
                  >
                    {choice.label}
                  </div>

                  {/* Choice Text with Math formula rendering */}
                  <div
                    className={`flex-1 text-[14px] leading-relaxed text-slate-800 pt-0.5 ${
                      isEliminated ? 'line-through text-slate-400' : ''
                    }`}
                  >
                    <MathRenderer content={choice.text} />
                  </div>

                  {/* Eliminate Cross-out Trigger */}
                  {isEliminateMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleEliminate(choice.label);
                      }}
                      className={`ml-2 p-1 rounded-xs border text-xs transition cursor-pointer ${
                        isEliminated
                          ? 'bg-slate-300 text-slate-800 border-slate-400'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-300'
                      }`}
                      title={t.eliminateOption}
                    >
                      <Strikethrough className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
