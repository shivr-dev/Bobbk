import React, { useState } from 'react';
import {
  Clock,
  Eye,
  EyeOff,
  Calculator,
  Bookmark,
  FileText,
  Highlighter,
  ChevronDown,
  Globe,
  Settings,
} from 'lucide-react';
import { ExamConfig, ExamSession } from '../types';
import { useI18n } from '../i18n';
import { LanguageSettingsModal } from './LanguageSettingsModal';

interface HeaderProps {
  session?: ExamSession;
  exam?: ExamConfig;
  currentSectionTitle: string;
  timeRemainingSeconds: number;
  onOpenCalculator?: () => void;
  onOpenFormula?: () => void;
  onOpenNotepad: () => void;
  onToggleFlag: () => void;
  isFlagged: boolean;
  onExitExam: () => void;
  highlighterActive: boolean;
  onToggleHighlighter: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  session,
  exam,
  currentSectionTitle,
  timeRemainingSeconds,
  onOpenNotepad,
  onToggleFlag,
  isFlagged,
  onExitExam,
  highlighterActive,
  onToggleHighlighter,
}) => {
  const [showTimer, setShowTimer] = useState(true);
  const [showDirections, setShowDirections] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { t, locale } = useI18n();

  const isUntimed = exam?.durationMinutes === 0 || timeRemainingSeconds === 0 && exam?.durationMinutes === 0;
  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;
  const timeFormatted = isUntimed
    ? (locale === 'zh' ? '不限时' : 'Untimed')
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isTimeCritical = !isUntimed && timeRemainingSeconds < 300 && timeRemainingSeconds > 0;

  return (
    <header className="w-full bg-[#1b2738] text-white select-none border-b border-slate-700 h-13 flex items-center justify-between px-4">
      {/* Discreet Language & System Settings Modal */}
      <LanguageSettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Left: Section info and Directions */}
      <div className="flex items-center space-x-3">
        <div className="text-xs font-semibold text-slate-100">
          {currentSectionTitle}
        </div>

        <button
          onClick={() => setShowDirections(!showDirections)}
          className="text-xs text-slate-300 hover:text-white flex items-center space-x-1 px-2 py-1 rounded-xs hover:bg-slate-800 transition cursor-pointer"
        >
          <span>{t.directions}</span>
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      {/* Center: Official Bluebook Timer */}
      <div className="flex items-center space-x-2">
        {showTimer ? (
          <div
            className={`font-mono text-sm font-semibold tracking-wider ${
              isTimeCritical ? 'text-red-400' : 'text-slate-100'
            }`}
          >
            {timeFormatted}
          </div>
        ) : (
          <div className="text-xs text-slate-400">{t.timerHidden}</div>
        )}

        {!isUntimed && (
          <button
            onClick={() => setShowTimer(!showTimer)}
            className="text-xs text-slate-300 hover:text-white px-2 py-0.5 rounded-xs hover:bg-slate-800 border border-slate-600 transition cursor-pointer"
          >
            {showTimer ? t.hideTimer : t.showTimer}
          </button>
        )}
      </div>

      {/* Right: Tools & Utilities */}
      <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs">
        {/* Discreet Settings & Language Icon Button */}
        <button
          onClick={() => setShowSettings(true)}
          className="flex items-center space-x-1 p-1.5 sm:px-2 sm:py-1 rounded-xs border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition font-medium cursor-pointer"
          title={t.settings}
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden xl:inline">{t.settings}</span>
        </button>

        {/* Annotate / Highlighter */}
        <button
          onClick={onToggleHighlighter}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-xs border transition cursor-pointer ${
            highlighterActive
              ? 'bg-amber-500 text-slate-900 border-amber-400 font-semibold'
              : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title={t.annotate}
        >
          <Highlighter className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.annotate}</span>
        </button>

        {/* Scratchpad */}
        <button
          onClick={onOpenNotepad}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-xs border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 transition cursor-pointer"
          title={t.notes}
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.notes}</span>
        </button>

        {/* Mark for Review (Flag) */}
        <button
          onClick={onToggleFlag}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-xs border transition cursor-pointer ${
            isFlagged
              ? 'bg-[#0077c8] border-[#0077c8] text-white font-semibold'
              : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title={t.markForReview}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
          <span className="hidden sm:inline">{t.markForReview}</span>
        </button>

        {/* Pause / Exit Test */}
        <button
          onClick={onExitExam}
          className="px-2.5 py-1 rounded-xs border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 transition ml-1 cursor-pointer"
          title={t.saveAndExit}
        >
          {t.saveAndExit}
        </button>
      </div>

      {/* Directions Modal Popup */}
      {showDirections && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-2">
              {t.sectionDirectionsTitle}
            </h3>
            <div className="text-xs text-slate-700 space-y-2 leading-relaxed max-h-80 overflow-y-auto">
              <p>{t.sectionDirectionsText}</p>
            </div>
            <div className="text-right pt-2 border-t border-slate-200">
              <button
                onClick={() => setShowDirections(false)}
                className="px-4 py-1.5 bg-[#0077c8] text-white text-xs font-semibold rounded-xs hover:bg-[#005fa3] cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
