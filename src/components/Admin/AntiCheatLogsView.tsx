import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Clock, RefreshCw, Search, CheckCircle2 } from 'lucide-react';
import { AntiCheatLog } from '../../types';

interface AntiCheatLogsViewProps {
  logs: AntiCheatLog[];
  onRefresh: () => void;
}

export const AntiCheatLogsView: React.FC<AntiCheatLogsViewProps> = ({ logs, onRefresh }) => {
  const [filterRisk, setFilterRisk] = useState<string>('all');

  const filtered = logs.filter((log) => {
    if (filterRisk === 'all') return true;
    return log.riskLevel === filterRisk;
  });

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xs border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <ShieldAlert className="w-4 h-4 text-red-600 mr-2" />
            <span>Live Anti-Cheat & Proctoring Telemetry</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Real-time event logging of tab switches, copy attempts, devtools shortcuts, and window blur events.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="border border-slate-300 rounded-xs px-2.5 py-1.5 text-xs font-semibold bg-white focus:outline-hidden"
          >
            <option value="all">All Risk Levels</option>
            <option value="high">High Risk Only</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </select>

          <button
            onClick={onRefresh}
            className="p-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xs transition cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xs border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-300 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3">Severity</th>
                <th className="px-5 py-3">Event Type</th>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Violation Details</th>
                <th className="px-5 py-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    No risk violations recorded. All candidate sessions are currently clean.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => {
                  const badge =
                    log.riskLevel === 'high'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : log.riskLevel === 'medium'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-300';

                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider border ${badge}`}
                        >
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          <span>{log.riskLevel}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold capitalize text-slate-900">
                        {log.type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-slate-800 font-semibold">{log.studentId || 'Anonymous'}</span>
                        <div className="text-[10px] text-slate-400 font-mono">Sess: {log.sessionId?.slice(0, 8)}...</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-800 max-w-md leading-relaxed">{log.details}</td>
                      <td className="px-5 py-3.5 text-right text-slate-500 font-mono text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
