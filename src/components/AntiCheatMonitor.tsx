import React, { useEffect, useState, useRef } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { AntiCheatLog } from '../types';

interface AntiCheatMonitorProps {
  sessionId?: string;
  studentId?: string;
  onLogRisk?: (log: Partial<AntiCheatLog>) => void;
  onTriggerLock?: (reason: string, unlockCode: string) => void;
  isExamLocked?: boolean;
}

export const AntiCheatMonitor: React.FC<AntiCheatMonitorProps> = ({
  sessionId,
  studentId,
  onLogRisk,
  onTriggerLock,
  isExamLocked = false,
}) => {
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [switchCount, setSwitchCount] = useState(0);
  const leaveTimeRef = useRef<number | null>(null);

  const logViolation = (
    type: AntiCheatLog['type'],
    details: string,
    riskLevel: AntiCheatLog['riskLevel']
  ) => {
    const payload = {
      sessionId,
      studentId,
      type,
      details,
      riskLevel,
      timestamp: new Date().toISOString(),
    };

    const unlockCode = `PTW-${Math.floor(1000 + Math.random() * 9000)}`;

    if (onLogRisk) {
      try {
        onLogRisk(payload);
      } catch (err) {
        console.warn('onLogRisk error:', err);
      }
    }

    // Lock exam immediately on violation if onTriggerLock provided
    if (onTriggerLock && !isExamLocked) {
      try {
        onTriggerLock(details, unlockCode);
      } catch (err) {
        console.warn('onTriggerLock error:', err);
      }
    }

    // Report to backend
    fetch('/api/anticheat/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch((e) => console.warn('AntiCheat API log error:', e));
  };

  useEffect(() => {
    if (isExamLocked) return;

    // 1. Tab / Visibility Change Listener
    const handleVisibilityChange = () => {
      if (document.hidden) {
        leaveTimeRef.current = Date.now();
      } else {
        const awayMs = leaveTimeRef.current ? Date.now() - leaveTimeRef.current : 0;
        const awaySeconds = Math.round(awayMs / 1000);
        setSwitchCount((c) => {
          const next = c + 1;
          const reason = `Candidate left the examination tab for ${awaySeconds}s (Switch #${next})`;
          setWarningMessage(reason);
          logViolation('tab_switch', reason, 'high');
          return next;
        });
      }
    };

    // 2. Window Blur (e.g. clicking outside or multi-monitor focus)
    const handleWindowBlur = () => {
      logViolation('window_blur', 'Exam window lost focus to another application or window', 'high');
    };

    // 3. Copy attempt blocker
    const handleCopy = (e: ClipboardEvent) => {
      // Allow copying within input fields or textareas if needed, otherwise block question theft
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
      logViolation('copy_attempt', 'Candidate attempted to copy question text to clipboard', 'high');
    };

    // 4. DevTools and inspect shortcut blockers (F12, Ctrl+Shift+I, Ctrl+U)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.ctrlKey && e.key === 'u')
      ) {
        e.preventDefault();
        logViolation('devtools_attempt', `Candidate attempted developer inspect key shortcut: ${e.key}`, 'high');
      }
    };

    // 5. Context Menu Blocker on questions
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (!e.shiftKey) {
        e.preventDefault();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [sessionId, studentId, isExamLocked]);

  if (!warningMessage || isExamLocked) return null;

  return (
    <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4 animate-in slide-in-from-top-4 duration-200">
      <div className="bg-red-950/95 border-2 border-red-500 text-white rounded-xs p-3.5 shadow-2xl backdrop-blur-md flex items-start justify-between space-x-3">
        <div className="flex items-start space-x-2.5">
          <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-xs uppercase tracking-wider text-red-300">
              Proctoring Security Alert (Violations: {switchCount})
            </div>
            <p className="text-xs text-red-100 mt-0.5 leading-relaxed">{warningMessage}</p>
          </div>
        </div>
        <button
          onClick={() => setWarningMessage(null)}
          className="text-red-300 hover:text-white p-1 rounded-xs hover:bg-red-900 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
