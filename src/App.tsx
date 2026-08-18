import React, { useState, useEffect, useRef } from 'react';
import {
  UserAuth,
  ExamConfig,
  ExamSession,
  Question,
  StudentAnswer,
  DifficultyLevel,
} from './types';
import { LoginModal } from './components/LoginModal';
import { StudentHome } from './components/StudentHome';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { Header } from './components/Header';
import { SATCalculatorModal } from './components/SATCalculatorModal';
import { SATFormulaModal } from './components/SATFormulaModal';
import { SATNotepadModal } from './components/SATNotepadModal';
import { ReadingWritingView } from './components/ReadingWritingView';
import { MathView } from './components/MathView';
import { EssayEditorView } from './components/EssayEditorView';
import { QuestionBottomNav } from './components/QuestionBottomNav';
import { ScoreReportModal } from './components/ScoreReportModal';
import { AntiCheatMonitor } from './components/AntiCheatMonitor';
import { AntiCheatLockModal } from './components/AntiCheatLockModal';
import { ExamInitializationLoader } from './components/ExamInitializationLoader';
import { QuestionTransitionLoader } from './components/QuestionTransitionLoader';
import { LiveProctorOverlay } from './components/LiveProctorOverlay';
import { SubmitExamModal } from './components/SubmitExamModal';
import { ExitExamModal } from './components/ExitExamModal';

export default function App() {
  // Authentication State
  const [userAuth, setUserAuth] = useState<UserAuth | null>(() => {
    const saved = localStorage.getItem('ptw_user_auth') || localStorage.getItem('sat_user_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Active Exam Session State
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [activeExamConfig, setActiveExamConfig] = useState<ExamConfig | null>(null);
  const [reportSession, setReportSession] = useState<ExamSession | null>(null);
  const [startingExamId, setStartingExamId] = useState<string | null>(null);

  // Testing Interface States
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(1);
  const [isEssaySection, setIsEssaySection] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [isInitializingBatch, setIsInitializingBatch] = useState(false);
  const [isGradingEssay, setIsGradingEssay] = useState(false);
  const [isFinishingExam, setIsFinishingExam] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  // Anti-Cheat Hard Lockout State
  const [isExamLocked, setIsExamLocked] = useState(false);
  const [lockReason, setLockReason] = useState('Proctoring violation detected');
  const [requiredUnlockCode, setRequiredUnlockCode] = useState('PTW-7782');

  // Tools & Modals
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isFormulaOpen, setIsFormulaOpen] = useState(false);
  const [isNotepadOpen, setIsNotepadOpen] = useState(false);
  const [highlighterActive, setHighlighterActive] = useState(false);

  // Per-question interactive state
  const [notesByQuestion, setNotesByQuestion] = useState<Record<number, string>>({});
  const [eliminatedByQuestion, setEliminatedByQuestion] = useState<Record<string, string[]>>({});
  const [essayDraft, setEssayDraft] = useState('');
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(2700);

  // Timer interval ref
  const timerRef = useRef<any>(null);

  const handleLoginSuccess = (auth: UserAuth) => {
    setUserAuth(auth);
    localStorage.setItem('ptw_user_auth', JSON.stringify(auth));
  };

  const handleLogout = () => {
    setUserAuth(null);
    setActiveSession(null);
    setReportSession(null);
    setIsExamLocked(false);
    localStorage.removeItem('ptw_user_auth');
    localStorage.removeItem('sat_user_auth');
  };

  // Trigger adaptive generation when candidate reaches Question 4/5 based on real performance
  const triggerAdaptiveGenerationFrom5 = async (session: ExamSession, exam: ExamConfig) => {
    try {
      console.log('[Adaptive Engine] Candidate at Question 4+. Triggering adaptive generation for Question 5 onwards...');
      const res = await fetch('/api/exam/adaptive-pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          examId: exam.id,
          fromIndex: 5,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.newQuestions && data.newQuestions.length > 0) {
          setActiveSession((prev) => {
            if (!prev) return null;
            const existingIds = new Set(prev.questions.map((q) => q.id));
            const merged = [
              ...prev.questions,
              ...data.newQuestions.filter((nq: Question) => !existingIds.has(nq.id)),
            ];
            return {
              ...prev,
              questions: merged,
            };
          });
        }
      }
    } catch (e) {
      console.warn('[Adaptive Engine] Background trigger warning:', e);
    }
  };

  // Helper to fetch or generate question for index
  const fetchOrGenerateQuestion = async (
    sessionId: string,
    exam: ExamConfig,
    targetIndex: number,
    recentAnswers: boolean[] = []
  ): Promise<Question | null> => {
    setLoadingNext(true);
    try {
      console.log(`[App] Requesting question #${targetIndex} generation from AI...`);
      const res = await fetch('/api/exam/generate-next-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          examId: exam.id,
          currentIndex: targetIndex,
          currentDifficulty: exam.initialDifficulty,
          allowedTypes: exam.allowedTypes,
          basePrompt: exam.basePrompt,
          stylePreset: exam.stylePreset,
          styleCustomConstraint: exam.styleCustomConstraint,
          recentAnswers,
          aiModel: exam.aiModel,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate question');
      }

      const newQ: Question = await res.json();
      return newQ;
    } catch (err: any) {
      console.error('Error generating adaptive question:', err);
      return null;
    } finally {
      setLoadingNext(false);
    }
  };

  // Start a new exam with Initial Batch Pre-generation
  const handleStartExam = async (exam: ExamConfig, proctorToken?: string) => {
    if (!userAuth) return;
    setActiveExamConfig(exam);
    setStartingExamId(exam.id);
    setIsInitializingBatch(true);
    setIsExamLocked(false);
    try {
      // 1. Create session
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: exam.id,
          studentId: userAuth.id,
          studentName: userAuth.name,
          studentUsername: userAuth.username,
          proctorToken: proctorToken || exam.proctorRoomCode || `BOOBK-AUTH-${Date.now().toString(36).toUpperCase()}`,
          biometricStatus: 'VERIFIED',
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to start exam');
      }

      const session: ExamSession = await res.json();

      // 2. Pre-generate initial 4 baseline questions in batch (Question 1 to 4)
      const batchRes = await fetch('/api/exam/batch-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          examId: exam.id,
          batchCount: Math.min(4, exam.totalQuestions || 4),
          difficulty: exam.initialDifficulty || 2,
        }),
      });

      if (batchRes.ok) {
        const batchData = await batchRes.json();
        if (batchData.questions && batchData.questions.length > 0) {
          session.questions = batchData.questions;
        }
      } else {
        const firstQ = await fetchOrGenerateQuestion(session.id, exam, 1);
        if (firstQ) {
          session.questions = [firstQ];
        }
      }

      // 3. If exam includes essay, pre-fetch prompt
      if (exam.includeEssay) {
        fetch('/api/exam/generate-essay-prompt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ examId: exam.id }),
        })
          .then((r) => r.json())
          .then((essayData) => {
            session.essaySubmission = {
              essayTopic: essayData.topic,
              readingMaterial: essayData.readingMaterial,
              studentEssay: '',
              wordCount: 0,
            };
            setActiveSession({ ...session });
          })
          .catch((e) => console.warn('Essay prompt prefetch warning:', e));
      }

      setActiveSession(session);
      setCurrentQuestionIndex(1);
      setIsEssaySection(false);
      setTimeRemainingSeconds(exam.durationMinutes > 0 ? exam.durationMinutes * 60 : 0);
      setReportSession(null);
      setNotesByQuestion({});
      setEliminatedByQuestion({});
      setEssayDraft('');
    } catch (err: any) {
      alert('Initialization error: ' + err.message);
    } finally {
      setIsInitializingBatch(false);
      setStartingExamId(null);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (
      activeSession &&
      activeSession.status === 'in_progress' &&
      !isExamLocked &&
      activeExamConfig &&
      activeExamConfig.durationMinutes > 0
    ) {
      timerRef.current = setInterval(() => {
        setTimeRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleFinishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [activeSession?.id, activeSession?.status, isExamLocked, activeExamConfig?.durationMinutes]);

  // Current Question accessor
  const currentQuestion = activeSession?.questions?.find((q) => q.index === currentQuestionIndex);

  // Student answer update
  const handleAnswerSelect = (answer: string | string[]) => {
    if (!activeSession || !currentQuestion || isExamLocked) return;

    const existing = activeSession.answers[currentQuestion.id] || {
      questionId: currentQuestion.id,
      studentAnswer: '',
      timeSpentSeconds: 0,
      flagged: false,
    };

    let isCorrect = false;
    if (Array.isArray(currentQuestion.correctAnswer) && Array.isArray(answer)) {
      isCorrect =
        currentQuestion.correctAnswer.length === answer.length &&
        currentQuestion.correctAnswer.every((a) => answer.includes(a));
    } else if (typeof currentQuestion.correctAnswer === 'string' && typeof answer === 'string') {
      isCorrect =
        currentQuestion.correctAnswer.trim().toLowerCase() === answer.trim().toLowerCase();
    }

    const updatedAnswer: StudentAnswer = {
      ...existing,
      studentAnswer: answer,
      isCorrect,
    };

    const updatedAnswers = {
      ...activeSession.answers,
      [currentQuestion.id]: updatedAnswer,
    };

    setActiveSession({
      ...activeSession,
      answers: updatedAnswers,
    });

    // Send answer update to server
    fetch('/api/exam/submit-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeSession.id,
        questionId: currentQuestion.id,
        studentAnswer: answer,
        isCorrect,
        timeSpentSeconds: existing.timeSpentSeconds,
        flagged: existing.flagged,
      }),
    }).catch((e) => console.warn('Answer sync error:', e));
  };

  // Toggle flag on current question
  const handleToggleFlag = () => {
    if (!activeSession || !currentQuestion || isExamLocked) return;

    const existing = activeSession.answers[currentQuestion.id] || {
      questionId: currentQuestion.id,
      studentAnswer: '',
      timeSpentSeconds: 0,
      flagged: false,
    };

    const nextFlag = !existing.flagged;
    const updatedAnswer: StudentAnswer = {
      ...existing,
      flagged: nextFlag,
    };

    setActiveSession({
      ...activeSession,
      answers: {
        ...activeSession.answers,
        [currentQuestion.id]: updatedAnswer,
      },
    });
  };

  // Toggle choice eliminate
  const handleToggleEliminate = (choiceLabel: string) => {
    if (!currentQuestion || isExamLocked) return;
    const qid = currentQuestion.id;
    const current = eliminatedByQuestion[qid] || [];
    const updated = current.includes(choiceLabel)
      ? current.filter((c) => c !== choiceLabel)
      : [...current, choiceLabel];

    setEliminatedByQuestion({
      ...eliminatedByQuestion,
      [qid]: updated,
    });
  };

  // Navigate to next question (or request AI adaptive generation if not generated yet)
  const handleNextQuestion = async () => {
    if (!activeSession || !activeExamConfig || loadingNext || isExamLocked) return;

    const nextIdx = currentQuestionIndex + 1;
    const totalObjective = activeExamConfig.totalQuestions || 8;

    // Check if candidate is at Question 4 or preparing Question 5 -> trigger adaptive pipeline in background
    if (nextIdx >= 4 || currentQuestionIndex >= 4) {
      triggerAdaptiveGenerationFrom5(activeSession, activeExamConfig);
    }

    if (nextIdx <= totalObjective) {
      const exists = activeSession.questions.find((q) => q.index === nextIdx);
      if (exists) {
        setCurrentQuestionIndex(nextIdx);
      } else {
        setLoadingNext(true);
        // Collect recent answer correctness for adaptive adjustment
        const recentAnswers = activeSession.questions.map(
          (q) => Boolean(activeSession.answers[q.id]?.isCorrect)
        );

        const newQ = await fetchOrGenerateQuestion(
          activeSession.id,
          activeExamConfig,
          nextIdx,
          recentAnswers
        );

        if (newQ) {
          setActiveSession((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              questions: [...prev.questions, newQ],
              currentIndex: nextIdx,
              currentDifficulty: newQ.difficulty,
            };
          });
          setCurrentQuestionIndex(nextIdx);
        }
        setLoadingNext(false);
      }
    } else {
      if (activeExamConfig.includeEssay) {
        setIsEssaySection(true);
      } else {
        handleFinishExam();
      }
    }
  };

  const handleBackQuestion = () => {
    if (loadingNext || isExamLocked) return;
    if (isEssaySection) {
      setIsEssaySection(false);
      setCurrentQuestionIndex(activeExamConfig?.totalQuestions || 8);
    } else if (currentQuestionIndex > 1) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNavigateToIndex = (idx: number) => {
    if (!activeSession || loadingNext || isExamLocked) return;
    const q = activeSession.questions.find((item) => item.index === idx);
    if (q) {
      setIsEssaySection(false);
      setCurrentQuestionIndex(idx);
    }
  };

  // Submit AI Essay
  const handleSubmitEssay = async () => {
    if (!activeSession || !activeExamConfig) return;
    setIsGradingEssay(true);
    setIsFinishingExam(true);

    try {
      const res = await fetch('/api/exam/grade-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSession.id,
          studentEssay: essayDraft,
          essayTopic: activeSession.essaySubmission?.essayTopic,
          readingMaterial: activeSession.essaySubmission?.readingMaterial,
          examId: activeExamConfig.id,
        }),
      });

      if (!res.ok) throw new Error('AI Grading submission failed');

      const rubricData = await res.json();
      await handleFinishExam({
        essayTopic: activeSession.essaySubmission?.essayTopic || 'PTW Analytical Essay',
        readingMaterial: activeSession.essaySubmission?.readingMaterial,
        studentEssay: essayDraft,
        wordCount: essayDraft.trim().split(/\s+/).filter(Boolean).length,
        rubric: rubricData,
      });
    } catch (err: any) {
      console.error('AI Essay grading error:', err);
      // Fallback: complete exam even if AI grading fails
      await handleFinishExam();
    } finally {
      setIsGradingEssay(false);
      setIsFinishingExam(false);
    }
  };

  // Complete exam session & compute final official score
  const handleFinishExam = async (essaySubmission?: any) => {
    if (!activeSession) return;
    setIsFinishingExam(true);

    try {
      const res = await fetch('/api/exam/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSession.id,
          answers: activeSession.answers,
          essaySubmission: essaySubmission || activeSession.essaySubmission,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsSubmitModalOpen(false);
        setActiveSession(null);
        setReportSession(data.session);
      } else {
        throw new Error('Server returned error upon submitting exam');
      }
    } catch (e) {
      console.error('Failed to finish exam:', e);
      // Client-side fallback computation to guarantee candidate never gets stuck
      const totalQ = activeSession.questions.length;
      let rawCorrect = 0;
      let rwCorrect = 0;
      let rwTotal = 0;
      let mathCorrect = 0;
      let mathTotal = 0;

      activeSession.questions.forEach((q) => {
        const ans = activeSession.answers[q.id];
        if (ans?.isCorrect) {
          rawCorrect++;
          if (q.domain === 'math' || q.type.startsWith('math')) mathCorrect++;
          else rwCorrect++;
        }
        if (q.domain === 'math' || q.type.startsWith('math')) mathTotal++;
        else rwTotal++;
      });

      const scaledScore = totalQ > 0 ? Math.round(400 + (rawCorrect / totalQ) * 1200) : 1000;
      const fallbackSession: ExamSession = {
        ...activeSession,
        status: 'completed',
        endTime: new Date().toISOString(),
        score: {
          totalObjective: totalQ,
          rawCorrect,
          scaledScore,
          readingWritingScore: rwTotal > 0 ? Math.round(200 + (rwCorrect / rwTotal) * 600) : 500,
          mathScore: mathTotal > 0 ? Math.round(200 + (mathCorrect / mathTotal) * 600) : 500,
          percentile: Math.min(99, Math.max(1, Math.round(100 / (1 + Math.exp(-(scaledScore - 1050) / 160))))),
          accuracyPct: totalQ > 0 ? Math.round((rawCorrect / totalQ) * 100) : 0,
          timeTakenMinutes: 20,
          difficultyTrajectory: activeSession.questions.map((q) => ({
            index: q.index,
            difficulty: q.difficulty,
            isCorrect: Boolean(activeSession.answers[q.id]?.isCorrect),
            questionType: q.type,
          })),
        },
      };
      setIsSubmitModalOpen(false);
      setActiveSession(null);
      setReportSession(fallbackSession);
    } finally {
      setIsFinishingExam(false);
    }
  };

  // 1. Not logged in -> Show LoginModal
  if (!userAuth) {
    return <LoginModal onLoginSuccess={handleLoginSuccess} />;
  }

  // 2. Administrator Logged In -> Show AdminDashboard
  if (userAuth.role === 'admin') {
    return <AdminDashboard user={userAuth} onLogout={handleLogout} />;
  }

  // 3. Initializing batch of 10 Medium questions
  if (isInitializingBatch && activeExamConfig) {
    return (
      <ExamInitializationLoader
        examTitle={activeExamConfig.title}
        examCode={activeExamConfig.code}
        totalBatchCount={Math.min(10, activeExamConfig.totalQuestions || 10)}
      />
    );
  }

  // 4. Candidate Score Report View
  if (reportSession) {
    return (
      <ScoreReportModal
        session={reportSession}
        onReturnHome={() => setReportSession(null)}
      />
    );
  }

  // 5. Candidate Home Dashboard (if no active session)
  if (!activeSession) {
    return (
      <StudentHome
        user={userAuth}
        onStartExam={handleStartExam}
        onViewReport={(sess) => setReportSession(sess)}
        onLogout={handleLogout}
        isStartingExam={isInitializingBatch}
        startingExamId={startingExamId}
      />
    );
  }

  // 6. Active Examination Interface (Official Digital PTW CBT layout)
  const isFlagged = Boolean(currentQuestion && activeSession.answers[currentQuestion.id]?.flagged);
  const selectedAnswer = currentQuestion
    ? activeSession.answers[currentQuestion.id]?.studentAnswer || ''
    : '';
  const currentEliminated = currentQuestion
    ? eliminatedByQuestion[currentQuestion.id] || []
    : [];
  const currentNotes = notesByQuestion[currentQuestionIndex] || '';

  // Determine section title
  let sectionTitle = 'Section 1: Reading and Writing';
  if (isEssaySection) {
    sectionTitle = 'Section 3: Analytical Essay Writing';
  } else if (
    currentQuestion &&
    (currentQuestion.type.startsWith('math') || currentQuestion.domain === 'math')
  ) {
    sectionTitle = 'Section 2: Mathematics';
  }

  const isMathQuestion =
    currentQuestion &&
    (currentQuestion.domain === 'math' || currentQuestion.type.startsWith('math'));

  const totalQuestions = activeExamConfig?.totalQuestions || 8;
  const isLastQuestion =
    isEssaySection || (currentQuestionIndex === totalQuestions && !activeExamConfig?.includeEssay);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans select-none relative">
      {/* Real-time Anti-Cheat Proctoring Sentinel */}
      <AntiCheatMonitor
        sessionId={activeSession.id}
        studentId={userAuth.username}
        isExamLocked={isExamLocked}
        onTriggerLock={(reason, code) => {
          setIsExamLocked(true);
          setLockReason(reason);
          setRequiredUnlockCode(code);
        }}
      />

      {/* Immediate Anti-Cheat Lockout Modal (Stops exam immediately upon 1st risk violation) */}
      <AntiCheatLockModal
        isOpen={isExamLocked}
        lockReason={lockReason}
        requiredUnlockCode={requiredUnlockCode}
        onUnlock={() => setIsExamLocked(false)}
        onForfeitExam={() => handleFinishExam()}
      />

      {/* Official Top Digital PTW Header */}
      <Header
        session={activeSession}
        exam={activeExamConfig || undefined}
        currentSectionTitle={sectionTitle}
        timeRemainingSeconds={timeRemainingSeconds}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
        onOpenFormula={() => setIsFormulaOpen(true)}
        onOpenNotepad={() => setIsNotepadOpen(true)}
        onToggleFlag={handleToggleFlag}
        isFlagged={isFlagged}
        highlighterActive={highlighterActive}
        onToggleHighlighter={() => setHighlighterActive(!highlighterActive)}
        onExitExam={() => setIsExitModalOpen(true)}
      />

      {/* Main Testing View */}
      <main className="flex-1 flex flex-col justify-center">
        {loadingNext ? (
          <QuestionTransitionLoader
            currentQuestionIndex={currentQuestionIndex}
            aiModel={activeExamConfig?.aiModel || '@cf/qwen/qwen3-30b-a3b-fp8'}
          />
        ) : isEssaySection ? (
          <EssayEditorView
            essayTopic={
              activeSession.essaySubmission?.essayTopic ||
              'Analyze how the author builds an argument to persuade the audience of their position.'
            }
            readingMaterial={activeSession.essaySubmission?.readingMaterial}
            essayDraft={essayDraft}
            onChangeDraft={setEssayDraft}
            onSubmitEssay={() => setIsSubmitModalOpen(true)}
            isGrading={isGradingEssay || isFinishingExam}
          />
        ) : isMathQuestion && currentQuestion ? (
          <MathView
            question={currentQuestion}
            selectedAnswer={Array.isArray(selectedAnswer) ? selectedAnswer : typeof selectedAnswer === 'string' ? selectedAnswer : ''}
            onSelectAnswer={handleAnswerSelect}
            eliminatedChoices={currentEliminated}
            onToggleEliminate={handleToggleEliminate}
            onOpenCalculator={() => setIsCalculatorOpen(true)}
            onOpenFormula={() => setIsFormulaOpen(true)}
          />
        ) : currentQuestion ? (
          <ReadingWritingView
            question={currentQuestion}
            selectedAnswer={typeof selectedAnswer === 'string' ? selectedAnswer : Array.isArray(selectedAnswer) ? selectedAnswer[0] || '' : ''}
            onSelectAnswer={handleAnswerSelect}
            eliminatedChoices={currentEliminated}
            onToggleEliminate={handleToggleEliminate}
            highlighterActive={highlighterActive}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white min-h-[calc(100vh-140px)]">
            <div className="w-8 h-8 border-3 border-[#0077c8] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs text-slate-500">Preparing PTW exam question...</p>
          </div>
        )}
      </main>

      {/* Bottom Question Navigation Bar */}
      <QuestionBottomNav
        currentIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        questions={activeSession.questions}
        answers={activeSession.answers}
        onNavigate={handleNavigateToIndex}
        onNext={handleNextQuestion}
        onBack={handleBackQuestion}
        onSubmitExam={() => setIsSubmitModalOpen(true)}
        isLastQuestion={isLastQuestion}
        isEssaySection={isEssaySection}
        loading={loadingNext || isFinishingExam}
        linearNavigation={activeExamConfig?.linearNavigation}
      />

      {/* Official In-App Exam Submission Confirmation Modal */}
      <SubmitExamModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirmSubmit={() => {
          if (isEssaySection) {
            handleSubmitEssay();
          } else {
            handleFinishExam();
          }
        }}
        isSubmitting={isFinishingExam || isGradingEssay}
        totalQuestions={totalQuestions}
        questions={activeSession.questions}
        answers={activeSession.answers}
        isEssaySection={isEssaySection}
        essayDraft={essayDraft}
        onNavigateToQuestion={handleNavigateToIndex}
      />

      {/* In-App Pause & Exit Exam Confirmation Modal */}
      <ExitExamModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onConfirmExit={() => {
          setIsExitModalOpen(false);
          setActiveSession(null);
        }}
      />

      {/* Calculator Modal */}
      <SATCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />

      {/* Formulas Reference Sheet Modal with Custom Reference Support */}
      <SATFormulaModal
        isOpen={isFormulaOpen}
        onClose={() => setIsFormulaOpen(false)}
        referenceContent={activeExamConfig?.referenceSheetContent || activeSession?.referenceSheetContent}
      />

      {/* Scratchpad Modal */}
      <SATNotepadModal
        isOpen={isNotepadOpen}
        onClose={() => setIsNotepadOpen(false)}
        currentNotes={currentNotes}
        onSaveNotes={(text) => {
          setNotesByQuestion({
            ...notesByQuestion,
            [currentQuestionIndex]: text,
          });
        }}
        questionIndex={currentQuestionIndex}
      />
    </div>
  );
}
