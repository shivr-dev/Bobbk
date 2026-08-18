import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, FileText, CheckCircle2, Lock, ArrowRight, X } from 'lucide-react';
import Markdown from 'react-markdown';
import { ExamConfig, UserAuth } from '../types';
import { useI18n } from '../i18n';

interface HonorAgreementModalProps {
  isOpen: boolean;
  exam: ExamConfig;
  user: UserAuth;
  onAgreeAndProceed: () => void;
  onCancel: () => void;
}

export const HonorAgreementModal: React.FC<HonorAgreementModalProps> = ({
  isOpen,
  exam,
  user,
  onAgreeAndProceed,
  onCancel,
}) => {
  const [agreed, setAgreed] = useState(false);
  const [signedName, setSignedName] = useState(user.name || user.username);
  const { t, locale } = useI18n();

  if (!isOpen) return null;

  const customAgreement = exam.honorAgreementText?.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white text-slate-900 border border-slate-300 rounded-sm max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Solemn Header */}
        <div className="px-6 py-4 bg-[#1b2738] text-white flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 rounded-xs bg-[#0077c8] flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-white">
                {t.honorCodeTitle}
              </h3>
              <p className="text-[11px] text-slate-300">
                {exam.title} ({exam.code})
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-white p-1 rounded-xs cursor-pointer"
            title={t.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs text-slate-700">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xs flex items-start space-x-3">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">{t.honorCodeSubtitle}</span>
            </div>
          </div>

          {/* Agreement Clauses (with Markdown support) */}
          <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xs">
            {customAgreement ? (
              <div className="markdown-body text-xs text-slate-800 leading-relaxed font-sans space-y-2">
                <Markdown>{customAgreement}</Markdown>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {t.honorCodeRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5">
                    <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-xs text-slate-800 leading-relaxed">
                      {rule}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Verification & Electronic Signature */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t.candidateSignatureLabel}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={signedName}
                  onChange={(e) => setSignedName(e.target.value)}
                  placeholder={user.name || user.username}
                  className="w-full border border-slate-300 rounded-xs p-2.5 text-xs text-slate-900 bg-white font-mono font-medium focus:outline-hidden focus:border-[#0077c8]"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'zh'
                  ? '请输入您的法定全名以完成电子签署确认。'
                  : 'Type your legal full name to certify your digital agreement.'}
              </p>
            </div>

            {/* Checkbox */}
            <label className="flex items-start space-x-3 p-3 bg-blue-50/50 border border-blue-200 rounded-xs cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded-xs text-[#0077c8] cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-900 leading-relaxed">
                {t.honorCodeCheckbox}
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-xs transition cursor-pointer"
          >
            {t.cancel}
          </button>

          <button
            type="button"
            onClick={onAgreeAndProceed}
            disabled={!agreed || !signedName.trim()}
            className={`px-5 py-2 text-xs font-bold rounded-xs flex items-center space-x-2 transition cursor-pointer ${
              agreed && signedName.trim()
                ? 'bg-[#0077c8] hover:bg-[#005fa3] text-white shadow-xs'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60'
            }`}
          >
            <span>{t.agreeAndProceedBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
