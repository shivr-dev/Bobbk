import React, { useState, useEffect } from 'react';
import {
  Layers,
  Users,
  FileCheck,
  ShieldAlert,
  Cloud,
  LogOut,
  RefreshCw,
  Activity,
  Terminal,
} from 'lucide-react';
import { ExamConfig, Student, ExamSession, AntiCheatLog, UserAuth } from '../../types';
import { ExamManager } from './ExamManager';
import { StudentManager } from './StudentManager';
import { SessionLogsManager } from './SessionLogsManager';
import { AntiCheatLogsView } from './AntiCheatLogsView';
import { CloudflareExportModal } from './CloudflareExportModal';
import { AIDiagnosticView } from './AIDiagnosticView';

interface AdminDashboardProps {
  user: UserAuth;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'exams' | 'students' | 'sessions' | 'anticheat' | 'aidiag' | 'deploy'>('exams');
  const [exams, setExams] = useState<ExamConfig[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [antiCheatLogs, setAntiCheatLogs] = useState<AntiCheatLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [exRes, stRes, seRes, acRes] = await Promise.all([
        fetch('/api/exams'),
        fetch('/api/students'),
        fetch('/api/sessions'),
        fetch('/api/anticheat/logs'),
      ]);

      if (exRes.ok) setExams(await exRes.json());
      if (stRes.ok) setStudents(await stRes.json());
      if (seRes.ok) setSessions(await seRes.json());
      if (acRes.ok) setAntiCheatLogs(await acRes.json());
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col font-sans select-none text-slate-800">
      {/* Official Top Admin Bar - Slim Desktop Style */}
      <header className="h-12 bg-[#1b2738] text-white flex items-center justify-between px-4 sm:px-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-5 h-5 bg-amber-500 flex items-center justify-center rounded-xs text-slate-900 font-black text-xs">
            A
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-100">
            PTW Admin Console
          </span>
          <span className="text-slate-500 text-xs hidden sm:inline">|</span>
          <span className="text-xs text-slate-400 hidden sm:inline">
            Digital PTW Adaptive Engine Management
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={fetchAll}
            disabled={loading}
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xs transition cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <span className="text-xs text-slate-300 font-medium hidden sm:inline">
            {user.name} (Admin)
          </span>

          <button
            onClick={onLogout}
            className="text-slate-300 hover:text-white px-2.5 py-1 rounded-xs hover:bg-slate-800 transition flex items-center space-x-1 text-xs cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Admin Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-300 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex space-x-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('exams')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'exams'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Exam Suites (S1, S2, S3...)</span>
            <span className="bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-xs text-[10px] font-bold">
              {exams.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'students'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Candidates</span>
            <span className="bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-xs text-[10px] font-bold">
              {students.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'sessions'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Test Sessions & AI Scores</span>
            <span className="bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-xs text-[10px] font-bold">
              {sessions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('anticheat')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'anticheat'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            <span>Anti-Cheat Logs</span>
            <span className="bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded-xs text-[10px] font-bold">
              {antiCheatLogs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('aidiag')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'aidiag'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <span>AI Diagnostics & Live Logs</span>
          </button>

          <button
            onClick={() => setActiveTab('deploy')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'deploy'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Cloud className="w-3.5 h-3.5 text-orange-500" />
            <span>Cloudflare & Supabase Config</span>
          </button>
        </div>
      </div>

      {/* Main Admin Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'exams' && (
          <ExamManager exams={exams} onRefresh={fetchAll} />
        )}

        {activeTab === 'students' && (
          <StudentManager students={students} onRefresh={fetchAll} />
        )}

        {activeTab === 'sessions' && (
          <SessionLogsManager sessions={sessions} onRefresh={fetchAll} />
        )}

        {activeTab === 'anticheat' && (
          <AntiCheatLogsView logs={antiCheatLogs} onRefresh={fetchAll} />
        )}

        {activeTab === 'aidiag' && <AIDiagnosticView />}

        {activeTab === 'deploy' && <CloudflareExportModal />}
      </main>

      {/* Footer note */}
      <footer className="py-3 px-6 text-center text-[11px] text-slate-500 border-t border-slate-300 bg-white">
        Digital PTW System Administration • Real-Time Adaptive AI Engine
      </footer>
    </div>
  );
};
