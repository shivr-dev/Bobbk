import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  FileText,
  LogOut,
  Settings,
  ChevronRight,
  CheckCircle2,
  ListOrdered,
  Globe,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { ExamConfig, ExamSession, UserAuth } from '../types';
import { useI18n } from '../i18n';
import { LanguageSettingsModal } from './LanguageSettingsModal';
import { SATExamCheckInView } from './SATExamCheckInView';
import { getSupabaseClient } from '../lib/supabase';

interface StudentHomeProps {
  user: UserAuth;
  onStartExam: (exam: ExamConfig, proctorToken?: string) => void;
  onViewReport: (session: ExamSession) => void;
  onLogout: () => void;
  isStartingExam?: boolean;
  startingExamId?: string | null;
}

export const StudentHome: React.FC<StudentHomeProps> = ({
  user,
  onStartExam,
  onViewReport,
  onLogout,
  isStartingExam = false,
  startingExamId = null,
}) => {
  const [activeTab, setActiveTab] = useState<'tests' | 'scores'>('tests');
  const [exams, setExams] = useState<ExamConfig[]>([]);
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [checkInExam, setCheckInExam] = useState<ExamConfig | null>(null);
  const [localStartingId, setLocalStartingId] = useState<string | null>(null);
  const { t, locale } = useI18n();

  const fetchData = async () => {
    try {
      setNetworkError(false);
      let fetchedExams: ExamConfig[] = [];
      let fetchedSessions: ExamSession[] = [];

      try {
        const [examsRes, sessionsRes] = await Promise.all([
          fetch('/api/exams'),
          fetch('/api/sessions'),
        ]);
        if (examsRes.ok && sessionsRes.ok) {
          const ex = await examsRes.json();
          fetchedExams = ex.filter((e: ExamConfig) => e.status === 'published');
          const sess = await sessionsRes.json();
          fetchedSessions = sess.filter(
            (s: ExamSession) =>
              s.studentId === user.id || s.studentUsername === user.username
          );
        }
      } catch (localErr) {
        console.warn('Local API unavailable, switching to direct Supabase cloud client:', localErr);
      }

      // If local API didn't return exams (e.g. running on GitHub Pages static deployment), fetch directly from Supabase!
      if (fetchedExams.length === 0) {
        try {
          const supabase = getSupabaseClient();
          const { data: remoteExams } = await supabase.from('exam_configs').select('*');
          if (remoteExams && remoteExams.length > 0) {
            fetchedExams = remoteExams.map((r: any) => ({
              id: r.id,
              title: r.title,
              code: r.code,
              description: r.description || '',
              durationMinutes: r.duration_minutes ?? 45,
              totalQuestions: r.total_questions ?? 8,
              includeEssay: r.include_essay ?? true,
              linearNavigation: r.linear_navigation ?? false,
              initialDifficulty: r.initial_difficulty ?? 2,
              aiFreedomLevel: r.ai_freedom_level ?? 3,
              proctorRoomCode: r.proctor_room_code || 'Aw2z',
              allowedTypes: r.allowed_types || [],
              basePrompt: r.base_prompt || '',
              stylePreset: r.style_preset || 'official_sat',
              styleCustomConstraint: r.style_custom_constraint || '',
              essayPromptInstruction: r.essay_prompt_instruction || '',
              essayGradingRubric: r.essay_grading_rubric || '',
              honorAgreementText: r.honor_agreement_text || '',
              aiModel: r.ai_model || '@cf/qwen/qwen3-30b-a3b-fp8',
              status: r.status || 'published',
              createdAt: r.created_at || new Date().toISOString(),
              updatedAt: r.updated_at || new Date().toISOString(),
            }));
          }

          const { data: remoteSessions } = await supabase
            .from('exam_sessions')
            .select('*')
            .or(`student_id.eq.${user.id},student_username.eq.${user.username}`);
          if (remoteSessions) {
            fetchedSessions = remoteSessions.map((s: any) => ({
              id: s.id,
              examId: s.exam_id,
              examCode: s.exam_code || 'S1',
              studentId: s.student_id,
              studentUsername: s.student_username,
              studentName: s.student_name,
              examTitle: s.exam_title,
              startTime: s.start_time,
              endTime: s.end_time,
              status: s.status,
              currentIndex: s.current_index || 0,
              currentDifficulty: s.current_difficulty || 2,
              timeRemainingSeconds: s.time_remaining_seconds || 0,
              questions: s.questions || [],
              answers: s.answers || {},
              finalScore: s.final_score,
              essaySubmission: s.essay_submission,
              antiCheatLogs: s.anti_cheat_logs || [],
            }));
          }
        } catch (sbErr) {
          console.warn('Direct Supabase cloud query error:', sbErr);
        }
      }

      // Default fallback standard mock if empty
      if (fetchedExams.length === 0) {
        fetchedExams = [
          {
            id: 'exam_s1',
            code: 'S1',
            title: 'Digital Boobk Official Adaptive Full Mock (S1)',
            description:
              'Authentic standardized CBT assessment suite featuring adaptive reading, multi-select, calculation, SPR, and academic essay assessment.',
            durationMinutes: 45,
            totalQuestions: 8,
            includeEssay: true,
            initialDifficulty: 2,
            aiFreedomLevel: 4,
            proctorRoomCode: 'Aw2z',
            allowedTypes: [
              'single_choice',
              'multiple_choice',
              'multiple_select',
              'fill_blank',
              'calculation',
              'reading_vocab',
              'reading_rhetoric',
              'essay',
            ],
            basePrompt: 'Generate standardized CBT assessment items according to blueprint.',
            stylePreset: 'official_ptw',
            styleCustomConstraint: '',
            essayPromptInstruction: 'Generate an analytical essay prompt.',
            essayGradingRubric: 'Score on Reading (1-8), Analysis (1-8), Writing (1-8).',
            honorAgreementText: '',
            aiModel: '@cf/qwen/qwen3-30b-a3b-fp8',
            status: 'published',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];
      }

      setExams(fetchedExams.filter((e) => e.status === 'published'));
      setSessions(fetchedSessions);
    } catch (err) {
      console.error('Error loading candidate dashboard:', err);
      setNetworkError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleStartExamClick = (exam: ExamConfig) => {
    if (isStartingExam || localStartingId) return;
    // Open the official multi-page SAT Check-in flow
    setCheckInExam(exam);
  };

  const handleProceedFromCheckIn = (proctorToken: string) => {
    if (!checkInExam) return;
    const examToStart = checkInExam;
    setCheckInExam(null);
    setLocalStartingId(examToStart.id);
    onStartExam(examToStart, proctorToken);
  };

  const isAnyStarting = isStartingExam || Boolean(localStartingId);

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-800 flex flex-col font-sans select-none">
      {/* Settings Modal */}
      <LanguageSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Official Multi-Step SAT / Bluebook Check-In Flow */}
      {checkInExam && (
        <SATExamCheckInView
          exam={checkInExam}
          user={user}
          onProceedToExam={handleProceedFromCheckIn}
          onCancel={() => setCheckInExam(null)}
        />
      )}

      {/* Slim Desktop Header Bar */}
      <header className="h-12 bg-[#1b2738] text-white flex items-center justify-between px-4 sm:px-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-5 h-5 bg-[#0077c8] flex items-center justify-center rounded-xs text-white font-black text-xs">
            B
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-100">
            {t.platformName}
          </span>
          <span className="text-slate-500 text-xs hidden sm:inline">|</span>
          <span className="text-slate-300 text-xs hidden sm:inline">
            {t.candidatePortal}
          </span>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          {/* Discreet Settings & Language button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xs border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white transition font-medium cursor-pointer"
            title={t.settings}
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">{t.settings}</span>
          </button>

          <span className="text-slate-300 font-medium hidden sm:inline">
            {t.welcomeCandidate}, {user.name || user.username}
          </span>

          <button
            onClick={onLogout}
            disabled={isAnyStarting}
            className="text-slate-300 hover:text-white px-2.5 py-1 rounded-xs hover:bg-slate-800 transition flex items-center space-x-1 cursor-pointer disabled:opacity-50"
            title={t.logoutBtn}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.logoutBtn}</span>
          </button>
        </div>
      </header>

      {/* Network Error Alert Banner if server unreachable */}
      {networkError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-xs text-red-800 flex items-center justify-between max-w-5xl w-full mx-auto mt-3 rounded-xs">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-semibold">{t.networkError}:</span>
            <span>{t.networkErrorDesc}</span>
          </div>
          <button
            onClick={fetchData}
            className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-900 font-bold rounded-xs cursor-pointer"
          >
            {locale === 'zh' ? '重试连接' : 'Retry'}
          </button>
        </div>
      )}

      {/* Secondary Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-300 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex space-x-6">
          <button
            onClick={() => setActiveTab('tests')}
            className={`py-3 text-xs font-semibold border-b-2 transition cursor-pointer ${
              activeTab === 'tests'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.availableExams}
          </button>

          <button
            onClick={() => setActiveTab('scores')}
            className={`py-3 text-xs font-semibold border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'scores'
                ? 'border-[#0077c8] text-[#0077c8]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{t.historyRecords}</span>
            {sessions.length > 0 && (
              <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.2 rounded-xs">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Desktop Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'tests' && (
          <div className="space-y-4">
            <div className="pb-1 border-b border-slate-300 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {t.availableExams}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {locale === 'zh'
                    ? '请选择对应场次进入考场。进入前需签署学术诚信协议并接受实时考场安全监考。'
                    : 'Select an assigned examination session. Complete the honor agreement prior to testing.'}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-xs text-slate-500 flex flex-col items-center justify-center space-y-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#0077c8]" />
                <span>{t.loading}</span>
              </div>
            ) : exams.length === 0 ? (
              <div className="p-8 bg-white border border-slate-300 rounded-xs text-center text-xs text-slate-500">
                {locale === 'zh' ? '暂无可参加的考试场次。' : 'No examination sessions currently assigned.'}
              </div>
            ) : (
              <div className="space-y-3">
                {exams.map((exam) => {
                  const pastSession = sessions.find((s) => s.examId === exam.id);
                  const isCompleted = pastSession?.status === 'completed';
                  const isThisStarting =
                    (isStartingExam && startingExamId === exam.id) ||
                    localStartingId === exam.id;

                  return (
                    <div
                      key={exam.id}
                      className="bg-white border border-slate-300 rounded-xs p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-slate-400 shadow-2xs"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-xs font-bold rounded-xs">
                            {exam.code}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {exam.title}
                          </h3>
                          {isCompleted && (
                            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-xs">
                              {locale === 'zh' ? '已完成' : 'Completed'}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 leading-normal">
                          {exam.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                          <span>{locale === 'zh' ? '阅读与语言规范 • 数学' : 'Reading & Writing • Math'}</span>
                          <span>•</span>
                          <span>{exam.durationMinutes} {t.durationMinutes}</span>
                          <span>•</span>
                          <span>{exam.totalQuestions} {t.questionsCount}</span>
                          {exam.includeEssay && (
                            <>
                              <span>•</span>
                              <span className="text-[#0077c8] font-semibold">{t.essaySection}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {isCompleted && pastSession ? (
                          <button
                            onClick={() => onViewReport(pastSession)}
                            disabled={isAnyStarting}
                            className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-xs transition cursor-pointer disabled:opacity-50 shadow-2xs"
                          >
                            {t.viewReportBtn}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleStartExamClick(exam)}
                          disabled={isAnyStarting}
                          className={`px-4 py-2 text-xs font-semibold rounded-xs transition flex items-center space-x-2 cursor-pointer ${
                            isThisStarting
                              ? 'bg-blue-400 text-white cursor-wait opacity-80'
                              : isAnyStarting
                              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                              : 'bg-[#0077c8] hover:bg-[#005fa3] text-white shadow-xs'
                          }`}
                        >
                          {isThisStarting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>{t.loading}</span>
                            </>
                          ) : (
                            <span>
                              {isCompleted
                                ? locale === 'zh'
                                ? '重新参加考试'
                                : 'Retake Exam'
                                : t.startExamBtn}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'scores' && (
          <div className="space-y-4">
            <div className="pb-1 border-b border-slate-300">
              <h2 className="text-base font-bold text-slate-900">
                {t.historyRecords}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {locale === 'zh'
                  ? '回顾您的正式总分、单项分量表、逐题解析以及可用于大学申请的防伪官方成绩单。'
                  : 'Review scaled scores, step-by-step rationales, and verified admissions transcripts.'}
              </p>
            </div>

            {sessions.length === 0 ? (
              <div className="p-8 bg-white border border-slate-300 rounded-xs text-center text-xs text-slate-500">
                {locale === 'zh'
                  ? '暂无已完成的考试记录。'
                  : "You haven't completed any exams yet."}
              </div>
            ) : (
              <div className="bg-white border border-slate-300 rounded-xs divide-y divide-slate-200 shadow-2xs">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-800 font-mono text-xs font-bold rounded-xs border border-slate-300">
                          {sess.examCode}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {sess.examTitle}
                        </span>
                        <span
                          className={`text-[11px] px-1.5 py-0.2 rounded-xs font-medium ${
                            sess.status === 'completed'
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {sess.status === 'completed'
                            ? locale === 'zh'
                            ? '成绩已生成'
                            : 'Score Available'
                            : locale === 'zh'
                            ? '作答中'
                            : 'In Progress'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {locale === 'zh' ? '完成时间' : 'Date Taken'}:{' '}
                        {new Date(sess.startTime).toLocaleDateString()} {new Date(sess.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <div className="flex items-center space-x-5">
                      {sess.finalScore && (
                        <div className="text-right">
                          <div className="text-base font-bold font-mono text-slate-900">
                            {sess.finalScore.scaledScore}
                            <span className="text-xs text-slate-500 font-normal"> / 1600</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            RW {sess.finalScore.readingWritingScore} • Math {sess.finalScore.mathScore}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => onViewReport(sess)}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-xs transition cursor-pointer shadow-2xs"
                      >
                        {t.viewReportBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Clean Official Footer */}
      <footer className="py-3 px-6 text-center text-[11px] text-slate-500 border-t border-slate-300 bg-white">
        <span>Standardized Examination Delivery System • Official Candidate Testing Portal</span>
      </footer>
    </div>
  );
};
