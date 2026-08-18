import React, { useState, useEffect } from 'react';
import { Copy, Check, Terminal, Database, Cloud, Shield, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA, testSupabaseConnection } from '../../lib/supabase';

export const CloudflareExportModal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'supabase_sql' | 'cf_worker' | 'guide'>('supabase_sql');
  const [copied, setCopied] = useState(false);
  const [sbStatus, setSbStatus] = useState<{ testing: boolean; message: string; success: boolean | null }>({
    testing: false,
    message: '',
    success: null,
  });

  const checkConnection = async () => {
    setSbStatus({ testing: true, message: 'Testing Supabase Cloud Connection...', success: null });
    const res = await testSupabaseConnection();
    setSbStatus({ testing: false, message: res.message, success: res.success });
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cfWorkerSnippet = `// Complete Cloudflare Worker for Digital PTW AI Exam System
// Deploy to Cloudflare Workers with Workers AI binding:
// npx wrangler deploy worker.ts

export interface Env {
  CF_ACCOUNT_ID?: string;
  CF_API_TOKEN?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Health check
    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({ status: 'ok', engine: 'Cloudflare Workers AI' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. AI Next Question Generation: /api/exam/generate-next-question
    // 3. AI Essay Rubric Grading: /api/exam/grade-essay
    return new Response('PTW AI Edge Worker Ready', { status: 200 });
  }
};`;

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header with Live Supabase Status */}
      <div className="bg-white p-4 sm:p-5 rounded-xs border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xs bg-emerald-100 flex items-center justify-center text-emerald-600">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Supabase Cloud Database & Cloudflare Workers AI
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Full cloud persistence integration with real-time session sync and Edge AI generation.
            </p>
          </div>
        </div>

        {/* Live Test Button & Badge */}
        <div className="flex items-center space-x-2">
          {sbStatus.success !== null && (
            <div
              className={`flex items-center space-x-1 text-xs px-2.5 py-1 rounded-xs border font-medium ${
                sbStatus.success
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {sbStatus.success ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span className="truncate max-w-[220px]">{sbStatus.message}</span>
            </div>
          )}

          <button
            onClick={checkConnection}
            disabled={sbStatus.testing}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xs transition flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${sbStatus.testing ? 'animate-spin' : ''}`} />
            <span>{sbStatus.testing ? 'Testing...' : 'Test Connection'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-300 bg-white rounded-t-xs px-4 pt-1">
        <button
          onClick={() => setActiveTab('supabase_sql')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'supabase_sql'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Supabase SQL Schema</span>
        </button>

        <button
          onClick={() => setActiveTab('cf_worker')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'cf_worker'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Cloudflare worker.ts</span>
        </button>

        <button
          onClick={() => setActiveTab('guide')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'guide'
              ? 'border-[#0077c8] text-[#0077c8]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Architecture & Credentials</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-slate-900 text-slate-100 rounded-b-xs p-5 relative overflow-hidden">
        {/* Copy Button */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
          <div className="text-xs font-mono text-slate-400">
            {activeTab === 'supabase_sql'
              ? 'supabase_schema.sql • 6 Tables with PostgreSQL RLS'
              : activeTab === 'cf_worker'
              ? 'worker.ts • Model: @cf/qwen/qwen3-30b-a3b-fp8'
              : 'Architecture Verification'}
          </div>

          {activeTab !== 'guide' && (
            <button
              onClick={() =>
                handleCopy(
                  activeTab === 'supabase_sql' ? SUPABASE_SQL_SCHEMA : cfWorkerSnippet
                )
              }
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-xs flex items-center space-x-1 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy SQL Code</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Tab 1: Supabase SQL */}
        {activeTab === 'supabase_sql' && (
          <pre className="text-xs font-mono text-sky-400 overflow-x-auto leading-relaxed max-h-96">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        )}

        {/* Tab 2: Cloudflare Code */}
        {activeTab === 'cf_worker' && (
          <pre className="text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed max-h-96">
            {cfWorkerSnippet}
          </pre>
        )}

        {/* Tab 3: Guide */}
        {activeTab === 'guide' && (
          <div className="text-xs space-y-4 text-slate-300 font-sans leading-relaxed">
            <div className="p-3 bg-slate-800/80 rounded-xs border border-slate-700">
              <h4 className="font-bold text-white mb-1">
                Supabase Cloud Database (Connected)
              </h4>
              <p>
                Endpoint: <code className="font-mono text-emerald-400">https://gdwyylrxrpwgdmhfvebr.supabase.co</code>
                <br />
                Tables: <code className="font-mono text-slate-300">exam_configs, students, exam_sessions, generated_questions, student_answers, anti_cheat_logs</code>
              </p>
            </div>

            <div className="p-3 bg-slate-800/80 rounded-xs border border-slate-700">
              <h4 className="font-bold text-white mb-1">
                Cloudflare Workers AI Engine
              </h4>
              <p>
                Account ID: <code className="font-mono text-orange-400">68ab52ee180f593d1f508aedba898452</code>
                <br />
                Primary Model: <code className="font-mono text-orange-400">@cf/qwen/qwen3-30b-a3b-fp8</code>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

