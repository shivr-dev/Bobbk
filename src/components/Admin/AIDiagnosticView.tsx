import React, { useState, useEffect } from 'react';
import {
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  Terminal,
  Cpu,
  Database,
  Layers,
} from 'lucide-react';

export const AIDiagnosticView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [testModel, setTestModel] = useState('@cf/qwen/qwen3-30b-a3b-fp8');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/ai-logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error('Failed to fetch AI logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRunTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/test-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: testModel,
          prompt: 'Generate one short PTW reading question with choices A, B, C, D in JSON format.',
        }),
      });
      const data = await res.json();
      setTestResult(data);
      fetchLogs();
    } catch (err: any) {
      setTestResult({
        success: false,
        error: err.message,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-800">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-300 rounded-xs p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center space-x-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#0077c8]" />
            <span>Primary AI Inference Model</span>
          </div>
          <div className="text-sm font-mono font-bold text-slate-900 truncate">
            @cf/qwen/qwen3-30b-a3b-fp8
          </div>
          <div className="text-[11px] text-emerald-700 font-medium flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Hardcoded Cloudflare Workers AI Active</span>
          </div>
        </div>

        <div className="bg-white border border-slate-300 rounded-xs p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center space-x-1.5">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>Supabase Cloud Sync</span>
          </div>
          <div className="text-sm font-mono font-bold text-slate-900 truncate">
            gdwyylrxrpwgdmhfvebr.supabase.co
          </div>
          <div className="text-[11px] text-emerald-700 font-medium flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Active Supabase REST Sync</span>
          </div>
        </div>

        <div className="bg-white border border-slate-300 rounded-xs p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <span>Total AI Invocations Tracked</span>
          </div>
          <div className="text-sm font-mono font-bold text-slate-900">
            {logs.length} Operations Logged
          </div>
          <div className="text-[11px] text-slate-500">
            Auto-refreshing buffer (every 5s)
          </div>
        </div>
      </div>

      {/* Interactive AI Diagnostic Tester */}
      <div className="bg-white border border-slate-300 rounded-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-[#0077c8]" />
              <span>Real-Time Cloudflare AI Inference Tester</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Send a test probe directly to Cloudflare Workers AI using the hardcoded credentials.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={testModel}
              onChange={(e) => setTestModel(e.target.value)}
              className="bg-white border border-slate-300 rounded-xs px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden"
            >
              <option value="@cf/qwen/qwen3-30b-a3b-fp8">@cf/qwen/qwen3-30b-a3b-fp8 (Primary)</option>
              <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">@cf/meta/llama-3.3-70b-instruct-fp8-fast</option>
              <option value="@cf/meta/llama-3.1-8b-instruct">@cf/meta/llama-3.1-8b-instruct</option>
            </select>

            <button
              onClick={handleRunTest}
              disabled={testing}
              className="px-3.5 py-1.5 bg-[#0077c8] hover:bg-[#005fa3] text-white text-xs font-semibold rounded-xs transition flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Play className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
              <span>{testing ? 'Testing AI...' : 'Run Probe'}</span>
            </button>
          </div>
        </div>

        {/* Test Result Display */}
        {testResult && (
          <div
            className={`p-3.5 rounded-xs border text-xs font-mono space-y-2 ${
              testResult.success
                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                : 'bg-red-50/70 border-red-300 text-red-950'
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span>
                Status:{' '}
                {testResult.success ? 'SUCCESS (200 OK)' : 'ERROR DETECTED'}
              </span>
              <span>
                Duration: {testResult.durationMs}ms | Provider: {testResult.provider || 'unknown'}
              </span>
            </div>

            {testResult.error && (
              <div className="text-red-700 bg-red-100/50 p-2 rounded-xs">
                Error: {testResult.error}
              </div>
            )}

            {testResult.rawSnippet && (
              <div>
                <div className="text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Response Output Preview:
                </div>
                <div className="bg-white/80 border border-slate-300 p-2 rounded-xs whitespace-pre-wrap max-h-48 overflow-y-auto text-slate-800 text-[11px]">
                  {testResult.rawSnippet}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live AI Logs Table */}
      <div className="bg-white border border-slate-300 rounded-xs overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50 border-b border-slate-300 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Live AI Invocation History & Execution Log (Last {logs.length})
            </h3>
          </div>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="text-xs text-slate-600 hover:text-slate-900 flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No AI invocations recorded yet. Click "Run Probe" or start a candidate test to generate logs.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 max-h-[500px] overflow-y-auto font-mono text-xs">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 hover:bg-slate-50 transition flex flex-col space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-1.5 py-0.2 rounded-xs font-bold ${
                        log.status === 'success'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {log.status.toUpperCase()}
                    </span>
                    <span className="font-bold text-slate-800">
                      [{log.provider}] {log.model}
                    </span>
                  </div>
                  <div className="text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString()} • {log.durationMs}ms
                  </div>
                </div>

                {log.error && (
                  <div className="text-[11px] text-red-600 font-sans">
                    <strong>Error:</strong> {log.error}
                  </div>
                )}

                {log.promptSnippet && (
                  <div className="text-[11px] text-slate-600 truncate">
                    <span className="text-slate-400">Prompt: </span>
                    {log.promptSnippet}
                  </div>
                )}

                {log.responseSnippet && (
                  <div className="text-[11px] text-slate-800 bg-slate-100/70 p-1.5 rounded-xs truncate">
                    <span className="text-slate-500">Output: </span>
                    {log.responseSnippet}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
