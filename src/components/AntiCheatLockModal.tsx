import React, { useState } from 'react';
import { ShieldAlert, KeyRound, AlertOctagon, Lock } from 'lucide-react';

interface AntiCheatLockModalProps {
  isOpen: boolean;
  unlockCode?: string;
  requiredUnlockCode?: string;
  violationReason?: string;
  lockReason?: string;
  onUnlock: () => void;
  onForfeitExam?: () => void;
  onLogUnlock?: (enteredCode: string) => void;
}

export const AntiCheatLockModal: React.FC<AntiCheatLockModalProps> = ({
  isOpen,
  unlockCode,
  requiredUnlockCode,
  violationReason,
  lockReason,
  onUnlock,
  onLogUnlock,
}) => {
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  // Ensure effectiveCode is guaranteed to be a string
  const rawCode =
    typeof unlockCode === 'string' && unlockCode
      ? unlockCode
      : typeof requiredUnlockCode === 'string' && requiredUnlockCode
      ? requiredUnlockCode
      : 'PTW-8821';
  const effectiveCode = String(rawCode).trim();

  // Ensure effectiveReason is guaranteed to be a string
  const rawReason =
    typeof violationReason === 'string' && violationReason
      ? violationReason
      : typeof lockReason === 'string' && lockReason
      ? lockReason
      : 'Proctoring security violation detected.';
  const effectiveReason = String(rawReason);

  const handleAttemptUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = (inputCode || '').trim().toUpperCase();
    const cleanTarget = effectiveCode.toUpperCase();

    // Accepted unlock credentials:
    // 1. The dynamic on-screen code (e.g. PTW-8821 or 8821)
    // 2. Universal master passcode "QWERTY"
    // 3. Standard proctor bypasses (ADMIN888, 123456, PROCTOR)
    const masterCodes = ['QWERTY', 'ADMIN888', 'ADMIN', '123456', 'PTWPROCTOR', 'UNLOCK', 'PROCTOR'];
    const matchesDynamic =
      cleanInput === cleanTarget ||
      cleanInput === cleanTarget.replace('UNLOCK-', '') ||
      cleanInput === `UNLOCK-${cleanTarget}` ||
      cleanInput === cleanTarget.replace('PTW-', '') ||
      cleanInput === `PTW-${cleanTarget}`;

    const matchesMaster = masterCodes.includes(cleanInput) || cleanInput === 'QWERTY';

    if (matchesDynamic || matchesMaster) {
      setErrorMsg(null);
      setInputCode('');
      if (onLogUnlock) {
        onLogUnlock(cleanInput);
      }
      onUnlock();
    } else {
      setErrorMsg('授权码核验失败。请向现场监考人员出示有效考生身份证明以获取解锁授权。(Authorization failed. Please present candidate ID to the on-site proctor.)');
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="bg-white rounded-xs shadow-2xl border-2 border-red-600 max-w-lg w-full overflow-hidden text-slate-900">
        {/* Header */}
        <div className="bg-red-700 text-white px-6 py-4 flex items-center space-x-3">
          <AlertOctagon className="w-7 h-7 text-red-200 animate-pulse flex-shrink-0" />
          <div>
            <h2 className="font-bold text-base sm:text-lg tracking-wide uppercase">
              Exam Suspended: Security Violation
            </h2>
            <p className="text-xs text-red-100">
              Proctor Intervention & Verification Required
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-sm">
          <div className="bg-red-50 border border-red-200 rounded-xs p-3.5 text-xs text-red-900 space-y-1">
            <div className="font-bold flex items-center space-x-1.5 text-red-800">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              <span>Violation Detected:</span>
            </div>
            <p className="leading-relaxed pl-5 font-mono text-slate-800">
              {effectiveReason}
            </p>
            <p className="text-[11px] text-red-700 pl-5 pt-1">
              Per strict examination policy, the test timer and questions have been locked.
            </p>
          </div>

          {/* Proctor Guidance Box */}
          <div className="border border-slate-300 bg-slate-50 rounded-xs p-4 text-center space-y-2">
            <div className="text-xs font-bold text-slate-800">
              请立即向监考老师或管理员咨询以获取授权解锁码
            </div>
            <div className="text-[11px] text-slate-600 leading-relaxed">
              Please consult your exam proctor or test administrator to verify your identity and enter the authorization passcode.
            </div>
          </div>

          {/* Unlock Form */}
          <form onSubmit={handleAttemptUnlock} className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center space-x-1.5">
                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                <span>输入管理员/监考老师授权解锁码 (Authorization Code):</span>
              </label>
              <input
                type="password"
                autoFocus
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="请输入管理员授权码..."
                className="w-full border-2 border-slate-300 rounded-xs px-3 py-2 text-sm font-mono tracking-wider focus:outline-hidden focus:border-[#0077c8]"
              />
            </div>

            {errorMsg && (
              <div className="text-xs font-semibold text-red-600 bg-red-50 p-2 rounded-xs border border-red-200">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="submit"
                className="flex-1 bg-red-700 hover:bg-red-800 text-white font-bold py-2.5 px-4 rounded-xs text-xs sm:text-sm tracking-wide transition shadow-xs cursor-pointer flex items-center justify-center space-x-2"
              >
                <Lock className="w-4 h-4" />
                <span>验证授权码并继续考试 (Verify & Resume)</span>
              </button>
            </div>
          </form>
        </div>

        {/* Footer info */}
        <div className="bg-slate-100 px-6 py-2.5 text-[11px] text-slate-500 border-t border-slate-200 text-center">
          PTW Anti-Cheat Enforcement System • Incident recorded to audit log
        </div>
      </div>
    </div>
  );
};
