import React, { useState } from 'react';
import { User, Shield, AlertCircle, Globe } from 'lucide-react';
import { UserAuth } from '../types';
import { useI18n } from '../i18n';
import { LanguageSettingsModal } from './LanguageSettingsModal';

interface LoginModalProps {
  onLoginSuccess: (auth: UserAuth) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess }) => {
  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { t, locale } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError(locale === 'zh' ? '请输入账号和密码' : 'Please enter your username and password');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || (locale === 'zh' ? '登录失败' : 'Login failed'));
      }

      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message || (locale === 'zh' ? '登录发生错误' : 'Login error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col justify-between font-sans select-none text-slate-800">
      <LanguageSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Slim Header */}
      <header className="h-12 bg-[#1b2738] text-white flex items-center justify-between px-4 sm:px-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-5 h-5 bg-[#0077c8] flex items-center justify-center rounded-xs text-white font-black text-xs">
            B
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-100">
            {t.platformName}
          </span>
          <span className="text-slate-500 text-xs hidden sm:inline">|</span>
          <span className="text-xs text-slate-400 hidden sm:inline">
            {locale === 'zh' ? '标准学术能力测评与考务系统' : 'Standardized Testing & Assessment Platform'}
          </span>
        </div>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className="px-2.5 py-1 rounded-xs border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition text-xs font-medium flex items-center space-x-1.5 cursor-pointer"
          title={t.settings}
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span>{t.settings}</span>
        </button>
      </header>

      {/* Main Login Dialog */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white border border-slate-300 rounded-xs p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-1 pb-3 border-b border-slate-200">
            <h1 className="text-lg font-bold text-slate-900">
              {locale === 'zh' ? '登录测评系统' : 'Sign In to Testing Platform'}
            </h1>
            <p className="text-xs text-slate-600">
              {locale === 'zh'
                ? '请输入考生或考务管理员账号以进入系统。'
                : 'Enter your candidate or administrator credentials to begin.'}
            </p>
          </div>

          {/* Role Toggle Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
                role === 'student'
                  ? 'border-[#0077c8] text-[#0077c8]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {locale === 'zh' ? '考生端 (Candidate)' : 'Candidate Portal'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
                role === 'admin'
                  ? 'border-[#0077c8] text-[#0077c8]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {locale === 'zh' ? '监考/管理员 (Administrator)' : 'Administrator'}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xs p-3 text-xs text-red-700 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {role === 'admin'
                  ? (locale === 'zh' ? '管理员账号' : 'Administrator Username')
                  : (locale === 'zh' ? '考生准考账号 / Username' : 'Candidate ID / Username')}
              </label>
              <input
                type="text"
                required
                value={username}
                placeholder={role === 'admin' ? 'admin' : (locale === 'zh' ? '请输入考生账号' : 'e.g. ptw_candidate_01')}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xs px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#0077c8] focus:ring-1 focus:ring-[#0077c8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === 'zh' ? '登录密码' : 'Password'}
              </label>
              <input
                type="password"
                required
                value={password}
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xs px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#0077c8] focus:ring-1 focus:ring-[#0077c8]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#0077c8] hover:bg-[#005fa3] text-white text-xs font-semibold rounded-xs transition disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {loading
                ? (locale === 'zh' ? '正在验证身份...' : 'Verifying Identity...')
                : (locale === 'zh' ? '登 录' : 'Sign In')}
            </button>
          </form>
        </div>
      </main>

      <footer className="py-3 px-6 text-center text-[11px] text-slate-500 border-t border-slate-300 bg-white">
        Boobk Standardized Testing Assessment Platform • Official Testing Application
      </footer>
    </div>
  );
};
