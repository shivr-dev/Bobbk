import React from 'react';
import { X, Globe, Check, Settings } from 'lucide-react';
import { useI18n, Locale, SUPPORTED_LANGUAGES } from '../i18n';

interface LanguageSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSettingsModal: React.FC<LanguageSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { locale, setLocale, t } = useI18n();
  const supportedLanguages = SUPPORTED_LANGUAGES;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 border border-slate-300 rounded-sm max-w-lg w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#1b2738] text-white">
          <div className="flex items-center space-x-2.5">
            <Globe className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold tracking-tight">{t.settings}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-xs transition cursor-pointer"
            title={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {t.languageSelect}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.languageSelectDesc}
            </p>
          </div>

          {/* 12-Language Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
            {supportedLanguages.map((lang) => {
              const isSelected = locale === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLocale(lang.code);
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xs border text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#0077c8] bg-blue-50/80 text-[#0077c8] font-bold shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span className="text-base leading-none">{lang.flag}</span>
                    <div className="truncate">
                      <div className="text-xs font-semibold truncate leading-tight">
                        {lang.nativeName}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {lang.label}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#0077c8] shrink-0 ml-1" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>{t.platformName}</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#0077c8] hover:bg-[#005fa3] text-white font-semibold rounded-xs transition cursor-pointer"
            >
              {t.confirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
