import React, { useState } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Eye,
  TrendingUp,
  UserCheck,
  Save,
  X,
  Clock,
  Search,
} from 'lucide-react';
import { ExamSession, Question } from '../../types';

interface SessionLogsManagerProps {
  sessions: ExamSession[];
  onRefresh: () => void;
}

export const SessionLogsManager: React.FC<SessionLogsManagerProps> = ({ sessions, onRefresh }) => {
  const [selectedSession, setSelectedSession] = useState<ExamSession | null>(null);
  const [humanScore, setHumanScore] = useState<number>(20);
  const [humanFeedback, setHumanFeedback] = useState<string>('');
  const [savingOverride, setSavingOverride] = useState(false);
  const [filterCode, setFilterCode] = useState('all');

  const handleOpenDetail = (sess: ExamSession) => {
    setSelectedSession(sess);
    if (sess.essaySubmission?.rubric) {
      setHumanScore(
        sess.essaySubmission.rubric.humanAdjustedScore !== undefined
          ? sess.essaySubmission.rubric.humanAdjustedScore
          : sess.essaySubmission.rubric.totalScore
      );
      setHumanFeedback(sess.essaySubmission.rubric.humanFeedback || '');
    }
  };

  const handleSaveHumanOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    setSavingOverride(true);

    try {
      const res = await fetch(`/api/sessions/${selectedSession.id}/essay-review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          humanAdjustedScore: Number(humanScore),
          humanFeedback,
        }),
      });

      if (!res.ok) throw new Error('Failed to save score override');

      alert('Human score review updated successfully.');
      onRefresh();
      setSelectedSession((prev) => {
        if (!prev || !prev.essaySubmission || !prev.essaySubmission.rubric) return prev;
        return {
          ...prev,
          essaySubmission: {
            ...prev.essaySubmission,
            rubric: {
              ...prev.essaySubmission.rubric,
              humanAdjustedScore: Number(humanScore),
              humanFeedback,
            },
          },
        };
      });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingOverride(false);
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (filterCode === 'all') return true;
    return s.examCode === filterCode;
  });

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Header */}
      <div className="bg-white p-4 sm:p-5 rounded-xs border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Student Exam Logs & AI Grading Review</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Audit live adaptive question trajectories, answer breakdowns, and submit instructor human overrides on AI essays.
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-600">Filter Suite:</span>
          <select
            value={filterCode}
            onChange={(e) => setFilterCode(e.target.value)}
            className="border border-slate-300 rounded-xs px-2.5 py-1.5 text-xs font-semibold bg-white focus:outline-hidden"
          >
            <option value="all">All Exam Suites</option>
            <option value="S1">S1 Official</option>
            <option value="S2">S2 STEM</option>
            <option value="S3">S3 Academic</option>
          </select>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-white rounded-xs border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-300 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Suite</th>
                <th className="px-5 py-3">Scaled Score</th>
                <th className="px-5 py-3">Accuracy</th>
                <th className="px-5 py-3">AI Essay Score</th>
                <th className="px-5 py-3">Risk Logs</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    No exam logs recorded yet.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((sess) => {
                  const essayScore = sess.essaySubmission?.rubric
                    ? sess.essaySubmission.rubric.humanAdjustedScore !== undefined
                      ? `${sess.essaySubmission.rubric.humanAdjustedScore} (Human Rev)`
                      : `${sess.essaySubmission.rubric.totalScore} / 24`
                    : 'N/A';

                  return (
                    <tr key={sess.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{sess.studentName}</div>
                        <div className="text-[10px] font-mono text-slate-500">{sess.studentUsername}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-800">{sess.examCode}</td>
                      <td className="px-5 py-3.5">
                        {sess.finalScore ? (
                          <span className="font-mono font-bold text-slate-900 text-sm">
                            {sess.finalScore.scaledScore}
                          </span>
                        ) : (
                          <span className="text-slate-400">In Progress</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {sess.finalScore?.accuracyPct ? `${sess.finalScore.accuracyPct}%` : '-'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-mono">{essayScore}</td>
                      <td className="px-5 py-3.5">
                        {sess.antiCheatLogs?.length > 0 ? (
                          <span className="text-red-700 font-bold bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-xs text-[10px]">
                            {sess.antiCheatLogs.length} Events
                          </span>
                        ) : (
                          <span className="text-emerald-700 text-[10px] font-medium">Clean</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {new Date(sess.startTime).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleOpenDetail(sess)}
                          className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xs text-xs font-semibold inline-flex items-center space-x-1 transition cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Audit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Audit Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white text-slate-900 border border-slate-300 rounded-xs max-w-4xl w-full my-8 overflow-hidden shadow-2xl animate-in fade-in duration-150">
            <div className="flex items-center justify-between p-4 bg-[#1b2738] text-white">
              <div>
                <h3 className="text-sm font-bold">
                  Exam Session Audit: {selectedSession.examTitle} ({selectedSession.examCode})
                </h3>
                <p className="text-xs text-slate-400">
                  Candidate: {selectedSession.studentName} ({selectedSession.studentUsername})
                </p>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="text-slate-400 hover:text-white p-1 rounded-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs">
              {/* Question Breakdown List */}
              <div>
                <h4 className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px] pb-1 border-b">
                  Adaptive Question Trajectory & Answers ({selectedSession.questions.length} Items)
                </h4>
                <div className="space-y-3">
                  {selectedSession.questions.map((q) => {
                    const ans = selectedSession.answers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="p-3 border border-slate-200 rounded-xs bg-slate-50 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            #{q.index} • {q.domain.toUpperCase()} • Level {q.difficulty}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded-xs font-bold text-[10px] ${
                              ans?.isCorrect
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {ans?.isCorrect ? 'CORRECT' : 'INCORRECT'}
                          </span>
                        </div>
                        <p className="text-slate-700">{q.prompt}</p>
                        <div className="flex items-center space-x-4 text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                          <span>
                            Student: <strong>{String(ans?.studentAnswer || '(None)')}</strong>
                          </span>
                          <span>
                            Key: <strong>{String(q.correctAnswer)}</strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Essay & Human Score Override Section */}
              {selectedSession.essaySubmission && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] pb-1 border-b">
                    Analytical Essay & Instructor Grading Review
                  </h4>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xs space-y-2">
                    <div className="font-semibold text-slate-800">
                      Topic: {selectedSession.essaySubmission.essayTopic}
                    </div>
                    <div className="font-mono text-[11px] p-2 bg-white border border-slate-200 rounded-xs max-h-40 overflow-y-auto whitespace-pre-wrap">
                      {selectedSession.essaySubmission.studentEssay || '(No text submitted)'}
                    </div>
                  </div>

                  {/* Override Form */}
                  <form
                    onSubmit={handleSaveHumanOverride}
                    className="p-4 bg-blue-50/60 border border-blue-200 rounded-xs space-y-3"
                  >
                    <div className="font-bold text-blue-950">
                      Teacher Manual Score Override
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">
                          Manual Score (1 - 24)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={humanScore}
                          onChange={(e) => setHumanScore(parseInt(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">
                          Instructor Review Comments
                        </label>
                        <input
                          type="text"
                          value={humanFeedback}
                          onChange={(e) => setHumanFeedback(e.target.value)}
                          placeholder="Feedback explaining the score override..."
                          className="w-full bg-white border border-slate-300 rounded-xs p-2 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingOverride}
                      className="px-4 py-1.5 bg-[#0077c8] hover:bg-[#005fa3] text-white font-bold rounded-xs transition cursor-pointer"
                    >
                      {savingOverride ? 'Saving...' : 'Apply Human Override'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
