import { BOARD_CALCULATOR_POLICY } from '../data/boardCalculatorPolicy';
import { buildOptionOrders, orderedChoices, hasPositionSensitiveLanguage } from '../domain/assessment/optionOrder';
import { gradeResponses } from '../domain/assessment/grading';
import { makeAttemptId } from '../domain/assessment/attemptId';
import { AppArtwork } from './common/AppArtwork';
import { FormattedMathText } from './MathFormula';
import { CalculatorTechniqueCard } from './CalculatorTechniqueCard';
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { useReview } from '../context/ReviewContext';
import { MockExamQuestion, MockExamConfig } from '../types';
import { generateMockExamQuestions, getAvailableMockQuestionCount, MOCK_EXAM_QUESTIONS, ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS } from '../data/mockExamQuestions';
import { ECE_BOARD_BLUEPRINT, inspectBoardPreview, assembleBoardPreview, calculateBoardAreaResults, getBoardAreaId, type BoardPreviewPlan } from '../domain/exam/boardBlueprint';
import { OFFICIAL_TOS_SOURCE, OFFICIAL_TOS_COURSES } from '../data/officialTos';
import { CONTENT_REVIEW_FINDINGS_V1030 } from '../data/contentReviewV1030';
import { countQuestionQuality } from '../domain/exam/questionQuality';
import { inspectTosPreview, assembleTosPreview, tosToBoardPlan, shuffleTosQuestions, type TosPreviewPlan } from '../domain/exam/tosCoverage';
import { getHeldOutRevision, isHeldOutMathMockId, MATH_MOCK_REVISIONS, MATH_TOS_HELD_OUT_MOCK_ID, MATH_TOS_HELD_OUT_FORM_2_ID, MATH_TOS_PRACTICE_ID, canSaveTimedPractice, isMathTosDraftId, isSessionOnlyTosPractice } from '../domain/exam/mathTosPracticePolicy';
import { MathMockItemTimer } from '../domain/exam/mathMockItemTiming';
import { clearMathMockInProgress, readMathMockInProgress, storeMathMockInProgress, type MathMockInProgress } from '../domain/exam/mathMockInProgress';
import { buildMathTosPracticeForm, buildMixedTosStudyPool, MATH_TOS_PRACTICE_COURSES, MATH_TOS_PRACTICE_MINUTES, MATH_TOS_PRACTICE_SIZE, MATH_TOS_PRACTICE_TITLE, type MathTosPracticeQuestion } from '../features/mathematics/coreMathPractice';
import { loadMathMockRevision } from '../features/mathematics/mathMockRevisionLoader';
import { Play, Pause, CheckCircle2, AlertTriangle, Flag, ChevronLeft, ChevronRight, Save, Check, AlertCircle } from 'lucide-react';
import { ModalDialog } from './common/ModalDialog';
import { mathTimedExamLengths, mathTimedExamScopes } from '../features/mathematics/mathExamCenterLaunch';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from '../features/mathematics/mathStudyTracks';
import { standaloneMathPracticePool, standaloneMathPracticeSets } from '../features/mathematics/mathStandalonePractice';
import { getLocalDateKey } from '../utils/date';

interface TimedMockExamProps {
  onBackToHistory?: () => void;
  initialSubjectId?: string;
}

type ExamPhase = 'setup' | 'active' | 'review';
const STRICT_INTERRUPTION_NOTICE_KEY = 'ece_strict_interruption_notice_v1029';
const MATH_TOS_PRESET = {
  name: MATH_TOS_PRACTICE_TITLE,
  questions: MATH_TOS_PRACTICE_SIZE,
  duration: MATH_TOS_PRACTICE_MINUTES,
};
const HELD_OUT_MATH_PRESET = {
  name: 'PRC Mathematics Timed Mock · Unseen Form',
  questions: MATH_TOS_PRACTICE_SIZE,
  duration: MATH_TOS_PRACTICE_MINUTES,
};
const HELD_OUT_MATH_FORM_2_PRESET = {
  ...HELD_OUT_MATH_PRESET,
  name: 'PRC Mathematics Timed Mock · Unseen Form 2',
};
const EMPTY_MATH_FORM: readonly MathTosPracticeQuestion[] = [];
const standaloneScopes = Object.entries(mathTimedExamScopes) as [MathPracticeTrack, string][];

function standaloneConfig(subjectId: string, passingScorePercent = 70): MockExamConfig {
  const firstSet = standaloneMathPracticeSets(subjectId)[0];
  const questionCount = mathTimedExamLengths(firstSet?.questions.length ?? standaloneMathPracticePool(subjectId).length).at(-1) ?? 0;
  return { presetName: 'Subject Timed Practice', subjectId, questionCount,
    durationMinutes: questionCount >= 10 ? 15 : 5, passingScorePercent };
}

const practiceQuestionText = (question: MockExamQuestion, text: string) =>
  isMathTosDraftId(question.id) || isHeldOutMathMockId(question.id) ? <FormattedMathText text={text} /> : text;

export const TimedMockExam: React.FC<TimedMockExamProps> = ({ onBackToHistory, initialSubjectId }) => {
  const {
    subjects,
    currentSubject,
    testRecords,
    addTestRecord,
    addReviewError,
    currentDateStr,
    startWeakSpotQuiz,
    learningPath,beginAssessment,finalizeAssessment,interruptAssessment,
  } = useReview();

  // Configuration state
  const [restoringDraft, setRestoringDraft] = useState(readMathMockInProgress);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [attemptRevision, setAttemptRevision] = useState(restoringDraft?.revision);
  const [startingMath, setStartingMath] = useState(false);
  const [submittingMath, setSubmittingMath] = useState(false);
  const [mockSubmitError, setMockSubmitError] = useState(false);
  const [draftStatus, setDraftStatus] = useState<'saved' | 'saving' | 'failed'>('saved');
  const [config, setConfig] = useState<MockExamConfig>(() => {
    if (!restoringDraft) {
      if (initialSubjectId) {
        return standaloneConfig(initialSubjectId);
      }
      return { presetName: 'Mixed Practice Mock', subjectId: 'all', questionCount: 30, durationMinutes: 60, passingScorePercent: 70 };
    }
    const preset = restoringDraft.scope === MATH_TOS_HELD_OUT_MOCK_ID ? HELD_OUT_MATH_PRESET : HELD_OUT_MATH_FORM_2_PRESET;
    return { presetName: preset.name, subjectId: restoringDraft.scope, questionCount: preset.questions, durationMinutes: preset.duration, passingScorePercent: 70 };
  });

  const blueprintPool = useMemo(() => [...MOCK_EXAM_QUESTIONS,...ALGEBRA_REFERENCE_ASSESSMENT_QUESTIONS], []);
  const mathTosForm = useMemo(buildMathTosPracticeForm, []);
  const mixedTos = useMemo(() => buildMixedTosStudyPool(blueprintPool, mathTosForm), [blueprintPool, mathTosForm]);
  const holdoutRevision = attemptRevision ?? getHeldOutRevision(config.subjectId);
  const holdoutLabel = MATH_MOCK_REVISIONS.find(form => form.revision === holdoutRevision)?.label;
  const heldOutMock = !!holdoutRevision;
  const fullMathTos = heldOutMock || config.subjectId === MATH_TOS_PRACTICE_ID;
  const [heldOutForms, setHeldOutForms] = useState<Record<string, readonly MathTosPracticeQuestion<true>[]>>({});
  const heldOutForm = holdoutRevision ? heldOutForms[holdoutRevision] ?? null : null;
  const selectedMathForm: readonly MathTosPracticeQuestion<boolean>[] = heldOutMock
    ? heldOutForm ?? EMPTY_MATH_FORM
    : mathTosForm;
  useEffect(() => {
    if (!holdoutRevision || heldOutForm !== null) return;
    let active = true;
    const saveLoadedForm = (form: readonly MathTosPracticeQuestion<true>[]) => {
      if (active) setHeldOutForms(previous => ({ ...previous, [holdoutRevision]: form }));
    };
    void loadMathMockRevision(holdoutRevision).then(saveLoadedForm).catch(() => saveLoadedForm([]));
    return () => { active = false; };
  }, [holdoutRevision, heldOutForm]);

  const sessionOnly = isSessionOnlyTosPractice(config.subjectId);
  const qualityCounts = useMemo(() => countQuestionQuality(blueprintPool), [blueprintPool]);
  const previewPlan = useMemo(() => inspectBoardPreview(config.questionCount, blueprintPool), [config.questionCount, blueprintPool]);
  const tosPreviewPlan = useMemo(() => inspectTosPreview(config.questionCount, mixedTos.questions, mixedTos.courseFor), [config.questionCount, mixedTos]);
  const standaloneTrack = standaloneScopes.find(([, id]) => id === config.subjectId)?.[0];
  const standaloneScope = standaloneTrack !== undefined;
  const [standaloneSetId, setStandaloneSetId] = useState('set-1');
  const standaloneSets = useMemo(() => standaloneMathPracticeSets(config.subjectId), [config.subjectId]);
  const standaloneSet = standaloneSets.find(set => set.id === standaloneSetId) ?? standaloneSets[0];
  const standalonePool = useMemo(() => standaloneSet?.questions ??
    (standaloneScope ? standaloneMathPracticePool(config.subjectId) : undefined), [config.subjectId, standaloneScope, standaloneSet]);
  const availableUniqueQuestions = standalonePool ? standalonePool.length : fullMathTos ? selectedMathForm.length : config.subjectId === 'tos-preview' ? tosPreviewPlan.selectedQuestions
    : config.subjectId === 'board-preview' ? previewPlan.selectedQuestions : getAvailableMockQuestionCount(config.subjectId);
  const effectiveQuestionCount = Math.min(config.questionCount, availableUniqueQuestions);
  const standaloneLengths = standaloneScope ? mathTimedExamLengths(availableUniqueQuestions) : [];

  // Exam phase
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [wasStrictInterrupted, setWasStrictInterrupted] = useState(() => {
    try {
      const interrupted = sessionStorage.getItem(STRICT_INTERRUPTION_NOTICE_KEY) === '1';
      sessionStorage.removeItem(STRICT_INTERRUPTION_NOTICE_KEY);
      return interrupted;
    } catch { return false; }
  });

  // Active exam state
  const [questions, setQuestions] = useState<MockExamQuestion[]>([]);
  const [activeBlueprintPlan, setActiveBlueprintPlan] = useState<BoardPreviewPlan | null>(null);
  const [activeTosPlan, setActiveTosPlan] = useState<TosPreviewPlan | null>(null);
  const [preferredCondition, setAssessmentCondition] = useState<'study'|'strict'>(() => learningPath === 'board' ? 'strict' : 'study');
  const assessmentCondition = heldOutMock ? 'strict' : sessionOnly ? 'study' : preferredCondition;
  const canUseStudyControls = assessmentCondition === 'study' && !heldOutMock;
  const activeAssessmentRef = useRef(false);
  const [optionOrders, setOptionOrders] = useState<Record<string,string[]>>({});
  const [attemptId, setAttemptId] = useState<string>('');
  const [attemptStartedAt, setAttemptStartedAt] = useState<string>('');
  const [pausedSeconds, setPausedSeconds] = useState(0);
  const [assistanceUsed, setAssistanceUsed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({}); // questionId -> optionId ('A'|'B'|'C'|'D')
  const [flaggedQuestionIds, setFlaggedQuestionIds] = useState<string[]>([]);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(60 * 60);
  const [totalExamSeconds, setTotalExamSeconds] = useState<number>(60 * 60);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const [showScratchpad, setShowScratchpad] = useState<boolean>(false);
  const [scratchpadNotes, setScratchpadNotes] = useState<string>('');

  // Results & Review state
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'flagged' | 'correct'>('all');
  const savedToRecords = !!attemptId && testRecords.some(record => record.attemptId === attemptId);
  const [scoreStatus, setScoreStatus] = useState<'idle' | 'saving' | 'failed'>('idle');
  const [addedErrorQuestionIds, setAddedErrorQuestionIds] = useState<string[]>([]);

  useLayoutEffect(() => {
    if (phase !== 'active') return;
    const question = questionRef.current;
    const main = question?.closest('main');
    if (!question || !main) return;
    main.scrollTo({ top: 0, behavior: 'instant' });
    const viewport = main.getBoundingClientRect();
    const prompt = question.getBoundingClientRect();
    if (prompt.bottom > viewport.bottom) {
      main.scrollTo({ top: Math.max(0, prompt.top - viewport.top - 12), behavior: 'instant' });
    }
    question.focus({ preventScroll: true });
  }, [phase]);

  // Path determines the initial setup, never alters an exam once started.
  useEffect(() => { if (phase === 'setup') setAssessmentCondition(learningPath === 'board' ? 'strict' : 'study'); }, [learningPath]);

  // Timer interval ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const mathItemTimer = useRef<MathMockItemTimer | null>(null);
  const mathDraftRef = useRef<MathMockInProgress | null>(null);
  const mounted = useRef(false);
  const draftWriteVersion = useRef(0);
  const submittingMathRef = useRef(false);
  const visibleItemId = phase === 'active' && !showSubmitConfirm
    ? questions[currentIndex]?.id ?? null
    : null;

  useLayoutEffect(() => {
    const timer = mathItemTimer.current;
    if (!timer) return;
    const update = () => timer.show(document.hidden ? null : visibleItemId, Date.now());
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, [phase, visibleItemId]);

  useLayoutEffect(() => {
    const draft = restoringDraft;
    if (!draft || heldOutForm === null || heldOutForm.length === 0) return;
    const byId = new Map(heldOutForm.map(question => [question.id, question]));
    const restoredQuestions = draft.questionIds.flatMap(id => {
      const question = byId.get(id);
      return question ? [question] : [];
    });
    const valid = draft.revision === holdoutRevision &&
      draft.deadline - draft.startedAt === config.durationMinutes * 60_000 &&
      restoredQuestions.length === config.questionCount &&
      canSaveTimedPractice(draft.scope, restoredQuestions, draft.revision) &&
      restoredQuestions.every(question => {
        const order = draft.optionOrders[question.id];
        return order?.length === question.options.length && new Set(order).size === order.length &&
          question.options.every(option => order.includes(option.id));
      }) &&
      Object.entries(draft.answers).every(([id, answer]) => byId.get(id)?.options.some(option => option.id === answer)) &&
      [...draft.flaggedIds, ...Object.keys(draft.viewedTimeMs)].every(id => byId.has(id));
    if (!valid) {
      setRestoreFailed(true);
      return;
    }
    setRestoringDraft(null);
    const now = Date.now();
    deadlineRef.current = draft.deadline;
    mathDraftRef.current = draft;
    mathItemTimer.current = new MathMockItemTimer(now, draft.deadline, draft.viewedTimeMs);
    setQuestions(restoredQuestions);
    setOptionOrders(draft.optionOrders);
    setAttemptId(draft.attemptId);
    setAttemptStartedAt(new Date(draft.startedAt).toISOString());
    setUserAnswers(draft.answers);
    setFlaggedQuestionIds(draft.flaggedIds);
    setCurrentIndex(draft.currentIndex);
    setTotalExamSeconds(config.durationMinutes * 60);
    setSecondsRemaining(Math.max(0, Math.ceil((draft.deadline - (draft.submittedAt ?? now)) / 1000)));
    if (draft.submittedAt !== undefined) {
      setPhase('review');
    } else {
      beginAssessment(draft.attemptId, 'strict');
      activeAssessmentRef.current = true;
      setPhase('active');
    }
  }, [restoringDraft, heldOutForm, holdoutRevision, config.durationMinutes, config.questionCount, beginAssessment]);

  useLayoutEffect(() => {
    const draft = mathDraftRef.current;
    if (phase !== 'active' || !draft || !activeAssessmentRef.current) return;
    const checkpoint = () => {
      if (!activeAssessmentRef.current || submittingMathRef.current) return;
      const next = {
        ...draft, answers: userAnswers, flaggedIds: flaggedQuestionIds, currentIndex,
        viewedTimeMs: mathItemTimer.current?.snapshot(Date.now()) ?? {},
      };
      mathDraftRef.current = next;
      saveMathDraft(next);
    };
    checkpoint();
    document.addEventListener('visibilitychange', checkpoint);
    window.addEventListener('pagehide', checkpoint);
    return () => {
      document.removeEventListener('visibilitychange', checkpoint);
      window.removeEventListener('pagehide', checkpoint);
    };
  }, [phase, userAnswers, flaggedQuestionIds, currentIndex]);

  const saveMathDraft = (draft: MathMockInProgress) => {
    const version = ++draftWriteVersion.current;
    setDraftStatus('saving');
    void storeMathMockInProgress(draft).then(saved => {
      if (version === draftWriteVersion.current) setDraftStatus(saved ? 'saved' : 'failed');
    });
  };

  const discardMathDraft = async () => {
    const draft = mathDraftRef.current;
    if (!draft) return true;
    ++draftWriteVersion.current;
    if (!await clearMathMockInProgress(draft.attemptId)) {
      window.alert('The saved Math mock could not be cleared.');
      return false;
    }
    mathDraftRef.current = null;
    return true;
  };

  const submitExam = async (timedOut = false) => {
    if (!activeAssessmentRef.current || submittingMathRef.current) return;
    const now = Date.now();
    mathItemTimer.current?.show(null, now);
    const draft = mathDraftRef.current;
    if (draft) {
      const submittedAt = Math.min(now, draft.deadline);
      const submitted = { ...draft, submittedAt, viewedTimeMs: mathItemTimer.current?.snapshot(submittedAt) ?? {} };
      submittingMathRef.current = true;
      setSubmittingMath(true);
      setMockSubmitError(false);
      const saved = await storeMathMockInProgress(submitted);
      submittingMathRef.current = false;
      if (!mounted.current) return;
      setSubmittingMath(false);
      if (!saved) {
        setMockSubmitError(true);
        setShowSubmitConfirm(true);
        return;
      }
      mathDraftRef.current = submitted;
      setSecondsRemaining(Math.ceil((draft.deadline - submittedAt) / 1000));
    }
    activeAssessmentRef.current = false;
    setShowSubmitConfirm(false);
    finalizeAssessment(timedOut || (draft !== null && now >= draft.deadline) ? 'timeout' : 'submitted');
    setPhase('review');
  };

  // Strict practice outside the scored Math mocks still abandons an interrupted attempt.
  useEffect(() => {
    if (phase !== 'active' || assessmentCondition !== 'strict' || heldOutMock) return;
    const markInterruption = () => {
      if (!activeAssessmentRef.current) return;
      try { sessionStorage.setItem(STRICT_INTERRUPTION_NOTICE_KEY, '1'); } catch {}
    };
    window.addEventListener('pagehide', markInterruption);
    return () => window.removeEventListener('pagehide', markInterruption);
  }, [phase, assessmentCondition, heldOutMock]);

  // A route/tab unmount can never retain uninterrupted strict status.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (activeAssessmentRef.current) interruptAssessment();
    };
  }, [interruptAssessment]);
  useEffect(()=>{
    if(phase!=='active'||assessmentCondition!=='strict'||heldOutMock)return;
    const confirmLeave=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',confirmLeave);
    return ()=>window.removeEventListener('beforeunload',confirmLeave);
  },[phase,assessmentCondition,heldOutMock]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Wall-clock countdown: hidden or background tabs cannot lengthen strict attempts.
  useEffect(() => {
    if (phase !== 'active' || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    const tick = () => {
      if (deadlineRef.current === null) return;
      const remaining = Math.max(0, Math.min(totalExamSeconds, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
      setSecondsRemaining(remaining);
      if (remaining === 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        void submitExam(true);
      }
    };
    timerRef.current = setInterval(tick, 1000);
    tick();
    document.addEventListener('visibilitychange',tick);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange',tick);
    };
  }, [phase,isPaused,totalExamSeconds]);

  const toggleStudyPause = () => {
    if (!canUseStudyControls || phase !== 'active') return;
    if (isPaused) {
      deadlineRef.current = Date.now() + secondsRemaining*1000;
      setIsPaused(false);
    } else {
      const remaining=Math.max(0,Math.ceil(((deadlineRef.current??Date.now())-Date.now())/1000));
      setSecondsRemaining(remaining);
      deadlineRef.current=null;
      setIsPaused(true);
    }
  };

  useEffect(() => {
    if (phase !== 'active' || !isPaused) return;
    const id = setInterval(() => setPausedSeconds(value => value + 1), 1000);
    return () => clearInterval(id);
  }, [phase, isPaused]);

  // Start exam
  const handleStartExam = async () => {
    if (startingMath) return;
    const boardPreview = config.subjectId === 'board-preview' ? assembleBoardPreview(config.questionCount, blueprintPool) : null;
    const tosPreview = config.subjectId === 'tos-preview' ? assembleTosPreview(config.questionCount, mixedTos.questions, undefined, mixedTos.courseFor) : null;
    const examQuestions = standalonePool ? shuffleTosQuestions(standalonePool).slice(0, config.questionCount)
      : fullMathTos ? shuffleTosQuestions<MockExamQuestion>(selectedMathForm) :
      tosPreview?.questions ?? boardPreview?.questions ?? generateMockExamQuestions(config.questionCount, config.subjectId);
    if (!examQuestions.length) return;
    if (!sessionOnly && !canSaveTimedPractice(config.subjectId, examQuestions)) return;
    const durationSec = config.durationMinutes * 60;
    const orders = buildOptionOrders(examQuestions.map(q=>({...q,preserveOptionOrder:hasPositionSensitiveLanguage(q.question,q.explanation,q.boardTip,...q.options.map(option=>option.text))})));
    const startedId=makeAttemptId();
    const startedAt = Date.now();
    const deadline = startedAt + durationSec * 1000;
    if (holdoutRevision) {
      const draft: MathMockInProgress = {
        scope: config.subjectId, revision: holdoutRevision, attemptId: startedId, startedAt, deadline,
        questionIds: examQuestions.map(question => question.id), optionOrders: orders, answers: {},
        flaggedIds: [], currentIndex: 0, viewedTimeMs: {},
      };
      setStartingMath(true);
      const saved = await storeMathMockInProgress(draft, true);
      if (!mounted.current) return;
      setStartingMath(false);
      setDraftStatus(saved ? 'saved' : 'failed');
      if (!saved) return;
      mathDraftRef.current = draft;
      setAttemptRevision(holdoutRevision);
    }
    setActiveTosPlan(tosPreview?.plan ?? null);
    setActiveBlueprintPlan(boardPreview?.plan ?? (tosPreview ? tosToBoardPlan(tosPreview.plan,mixedTos.questions) : null));
    setQuestions(examQuestions);
    setOptionOrders(orders);
    setWasStrictInterrupted(false);
    beginAssessment(startedId,assessmentCondition);
    activeAssessmentRef.current=true;
    setAttemptId(startedId);
    setPausedSeconds(0);
    setAssistanceUsed(false);
    setShowScratchpad(false);
    setAttemptStartedAt(new Date(startedAt).toISOString());
    deadlineRef.current = deadline;
    mathItemTimer.current = heldOutMock ? new MathMockItemTimer(startedAt, deadline) : null;
    setTotalExamSeconds(durationSec);
    setSecondsRemaining(durationSec);
    setUserAnswers({});
    setFlaggedQuestionIds([]);
    setCurrentIndex(0);
    setIsPaused(false);
    setShowSubmitConfirm(false);
    setScoreStatus('idle');
    setMockSubmitError(false);
    setAddedErrorQuestionIds([]);
    setPhase('active');
  };

  const handleExitAttempt=async()=>{
    if(!window.confirm('End this attempt and discard its answers?'))return;
    if (!await discardMathDraft()) return;
    mathItemTimer.current = null;
    activeAssessmentRef.current=false;
    interruptAssessment();
    setAttemptRevision(undefined);
    setPhase('setup');
    setShowSubmitConfirm(false);
    setUserAnswers({});
  };

  // Answer selection
  const handleSelectAnswer = (optionId: string) => {
    if (phase !== 'active' || isPaused) return;
    // Background tabs may delay timer callbacks; the deadline still locks responses.
    if (deadlineRef.current !== null && Date.now() >= deadlineRef.current) {
      setSecondsRemaining(0);
      void submitExam(true);
      return;
    }
    const currentQ = questions[currentIndex];
    if (!currentQ) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
  };

  // Toggle flag
  const handleToggleFlag = () => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;
    setFlaggedQuestionIds((prev) =>
      prev.includes(currentQ.id)
        ? prev.filter((id) => id !== currentQ.id)
        : [...prev, currentQ.id]
    );
  };

  // Stats calculation
  const stats = useMemo(() => {
    if (questions.length === 0) {
      return {
        total: 0,
        answered: 0,
        unanswered: 0,
        flagged: 0,
        correct: 0,
        incorrect: 0,
        scorePercent: 0,
        timeSpentSeconds: 0,
        timeSpentMinutes: 0,
      };
    }

    let correctCount = 0;
    let answeredCount = 0;

    questions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (ans !== undefined) {
        answeredCount++;
        if (ans === q.correctOptionId) {
          correctCount++;
        }
      }
    });

    const unansweredCount = questions.length - answeredCount;
    const incorrectCount = answeredCount - correctCount;
    const score = Math.round((correctCount / questions.length) * 100);
    const timeSpent = totalExamSeconds - secondsRemaining;

    return {
      total: questions.length,
      answered: answeredCount,
      unanswered: unansweredCount,
      flagged: flaggedQuestionIds.length,
      correct: correctCount,
      incorrect: incorrectCount,
      scorePercent: score,
      timeSpentSeconds: timeSpent,
      timeSpentMinutes: Math.max(1, Math.round(timeSpent / 60)),
    };
  }, [questions, userAnswers, flaggedQuestionIds, totalExamSeconds, secondsRemaining]);

  // Topic breakdown
  const topicBreakdown = useMemo(() => {
    if (questions.length === 0) return [];
    const map: Record<
      string,
      { topicName: string; subjectName: string; total: number; correct: number }
    > = {};

    questions.forEach((q) => {
      if (!map[q.topicId]) {
        map[q.topicId] = {
          topicName: q.topicName,
          subjectName: q.subjectName,
          total: 0,
          correct: 0,
        };
      }
      map[q.topicId].total += 1;
      if (userAnswers[q.id] === q.correctOptionId) {
        map[q.topicId].correct += 1;
      }
    });

    return Object.entries(map).map(([topicId, val]) => ({
      topicId,
      topicName: val.topicName,
      subjectName: val.subjectName,
      total: val.total,
      correct: val.correct,
      percent: Math.round((val.correct / val.total) * 100),
    }));
  }, [questions, userAnswers]);

  // All four official areas are shown, including 'Not assessed' when the bank has no items.
  const examAreaResults = useMemo(() => calculateBoardAreaResults(questions,userAnswers,activeBlueprintPlan??undefined), [questions,userAnswers,activeBlueprintPlan]);
  const mathCourseByQuestion = useMemo(() => new Map(selectedMathForm.map(question => [question.id, question.tosCourseId])), [selectedMathForm]);
  const tosCourseResults = useMemo(() => (fullMathTos
    ? MATH_TOS_PRACTICE_COURSES.map(course => ({ ...course, requested: course.officialItems }))
    : activeTosPlan?.courses)?.map(course => {
    const subset=questions.filter(q=>(fullMathTos ? mathCourseByQuestion.get(q.id) : mixedTos.courseFor(q))===course.id);
    const correct=subset.filter(q=>userAnswers[q.id]===q.correctOptionId).length;
    return {courseId:course.id,areaId:course.areaId,name:course.name,requested:course.requested,
      questions:subset.length,correct,scorePercent:subset.length?Math.round(100*correct/subset.length):null};
  }),[activeTosPlan,fullMathTos,mathCourseByQuestion,mixedTos,questions,userAnswers]);

  const canRecord = useMemo(() => canSaveTimedPractice(config.subjectId, questions, holdoutRevision), [config.subjectId, questions, holdoutRevision]);

  // Save to test records
  const handleSaveToRecords = async () => {
    if (savedToRecords || scoreStatus === 'saving' || !canRecord) return;

    const uniqueTopicIds = Array.from(new Set(questions.map((q) => q.topicId)));
    const targetSubjectId = (config.subjectId === 'all' || config.subjectId === 'board-preview') ? 'mixed' : config.subjectId;
    const graded = gradeResponses(questions.map(q => ({
      questionId:q.id,topicId:q.topicId,subjectId:q.subjectId,
      correctOptionId:q.correctOptionId,options:q.options,
      questionFamilyId:q.questionFamilyId??q.id,examAreaId:getBoardAreaId(q.subjectId)??undefined,
    })), userAnswers, optionOrders);
    setScoreStatus('saving');
    const saved = await addTestRecord({
      provenance:'automatic',assessmentMode:assessmentCondition,
      attemptId, startedAt:attemptStartedAt, assistanceUsed, pausedSeconds,
      selfAttested: assessmentCondition==='strict' && !assistanceUsed && pausedSeconds===0,
      curriculumVersion:holdoutRevision ?? 'v10.16',
      scope:targetSubjectId==='mixed'?'mixed':'subject',itemResults:heldOutMock
        ? graded.results.map(item => ({
          ...item,
          tosCourseId: mathCourseByQuestion.get(item.questionId),
          viewedTimeMs: mathItemTimer.current?.viewedTime(item.questionId),
        }))
        : graded.results,
      // The history validator expects one row per PRC course, including unassessed areas.
      tosCourseResults: heldOutMock ? OFFICIAL_TOS_COURSES.map(course =>
        tosCourseResults?.find(result => result.courseId === course.id) ??
        { courseId: course.id, areaId: course.areaId, name: course.name, requested: 0, questions: 0, correct: 0, scorePercent: null }
      ) : undefined,
      examBlueprint:activeBlueprintPlan ? {id:activeBlueprintPlan.blueprintId,requestedQuestions:activeBlueprintPlan.requestedQuestions,
        deliveredQuestions:activeBlueprintPlan.selectedQuestions,missingQuestions:activeBlueprintPlan.missingQuestions,
        quotaComplete:activeBlueprintPlan.quotaComplete,boardRepresentative:false} : undefined,
      examAreaResults,
      subjectId: targetSubjectId,
      testType: heldOutMock ? config.presetName : `Timed Practice: ${standaloneTrack ? MATH_PRACTICE_TRACKS[standaloneTrack] : activeBlueprintPlan ? 'Board-Weight Practice Preview' : config.presetName}${standaloneSet ? ' · ' + standaloneSet.title : ''} (${stats.scorePercent}%)`,
      date: mathDraftRef.current?.submittedAt !== undefined ?
        getLocalDateKey(new Date(mathDraftRef.current.submittedAt)) : currentDateStr,
      questions: graded.grade.questions,
      correct: graded.grade.correct,
      incorrect: graded.grade.incorrect,
      unanswered: graded.grade.unanswered,
      timeMinutes: stats.timeSpentMinutes,
      topicIds: uniqueTopicIds,
      notes: heldOutMock ? `PRC Mathematics · ${holdoutLabel} · ${stats.answered}/100 answered.` : `${assessmentCondition==='strict'?'Self-attested strict practice':'Guided/study practice'}; ${standaloneTrack ? MATH_PRACTICE_TRACKS[standaloneTrack] + ' timed practice;' : activeBlueprintPlan ? `PRC subject-weight practice with ${activeBlueprintPlan.missingQuestions} missing questions;` : 'timed mixed practice;'} NOT a complete board simulation. Answered: ${stats.answered}/${stats.total}, Time used: ${Math.floor(
        stats.timeSpentSeconds / 60
      )}m ${stats.timeSpentSeconds % 60}s.`,
    });

    setScoreStatus(saved ? 'idle' : 'failed');
    if (saved) await discardMathDraft();
  };

  // Add individual question to error log
  const handleAddQuestionToErrorLog = (q: MockExamQuestion) => {
    if (!canRecord || !questions.includes(q) || userAnswers[q.id] === q.correctOptionId || addedErrorQuestionIds.includes(q.id)) return;

    addReviewError({
      topicId: q.topicId,
      topicName: q.topicName,
      subjectId: q.subjectId,
      category: 'Wrong method',
      description: heldOutMock
        ? `PRC Mathematics · ${q.question} Your answer: ${q.options.find(o => o.id === userAnswers[q.id])?.text ?? 'Unanswered'}. Correct answer: ${q.options.find(o => o.id === q.correctOptionId)?.text}`
        : `Missed in Timed Mock Exam: "${q.question.slice(0, 100)}..." User selected: ${
        userAnswers[q.id] || 'Unanswered'
      }, Correct: ${q.correctOptionId}.`,
      solutionOrKeyFormula: q.keyFormula || q.explanation,
    });

    setAddedErrorQuestionIds((prev) => [...prev, q.id]);
  };

  // Format seconds as HH:MM:SS
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
        .toString()
        .padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Presets
  const presets = [
    HELD_OUT_MATH_PRESET,
    HELD_OUT_MATH_FORM_2_PRESET,
    MATH_TOS_PRESET,
    {
      name: 'Mixed Practice Mock',
      questions: 50,
      duration: 120,
    },
    {
      name: 'Comprehensive Mid-Term Mock',
      questions: 30,
      duration: 60,
    },
    {
      name: 'Rapid Speed & Accuracy Drill',
      questions: 15,
      duration: 25,
    },
  ];

  // --------------------------------------------------------------------------
  // RENDER: SETUP PHASE
  // --------------------------------------------------------------------------
  if (restoringDraft) {
    if (!restoreFailed && heldOutForm?.length !== 0) return <p role="status" className="text-sm font-semibold">Restoring your Math mock…</p>;
    return (
      <div className="space-y-3 text-sm">
        <p role="alert">The Math mock could not be restored. Your saved answers are still on this device.</p>
        <button type="button" className="mr-4 font-semibold underline" onClick={() => {
          setRestoreFailed(false);
          setHeldOutForms({});
        }}>Try again</button>
        <button type="button" className="font-semibold underline" onClick={async () => {
          if (!window.confirm('Discard the saved Math mock and its answers?')) return;
          if (!await clearMathMockInProgress(restoringDraft.attemptId)) {
            window.alert('The saved Math mock could not be cleared.');
            return;
          }
          setRestoreFailed(false);
          setAttemptRevision(undefined);
          setRestoringDraft(null);
        }}>Discard attempt</button>
      </div>
    );
  }
  if (phase === 'setup') {
    if (startingMath) return <p role="status" className="text-sm font-semibold">Saving your new Math mock…</p>;
    return (
      <div className="bg-white border-2 border-stone-900 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
        {draftStatus === 'failed' && heldOutMock && <p role="alert">Could not save a new Math mock. Check browser storage or reopen any existing attempt before trying again.</p>}
        {wasStrictInterrupted && (
          <div role="alert" className="rounded-xl bg-amber-50 border border-amber-400 p-4 text-sm text-amber-950">
            <strong>Previous strict attempt interrupted.</strong> Refreshing or closing the page discarded its unanswered and unsaved responses. No examination result was recorded.
            <button type="button" className="ml-3 underline font-semibold" onClick={() => setWasStrictInterrupted(false)}>Dismiss</button>
          </div>
        )}
        <h2 className="text-lg font-black text-stone-900 tracking-tight sm:text-xl">Set up timed practice</h2>

        <div>
          <label htmlFor="exam-preset" className="mb-1 block text-xs font-bold text-stone-700">Exam preset</label>
          <select id="exam-preset" className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold"
            value={presets.find(preset => preset.name === config.presetName &&
              preset.questions === config.questionCount && preset.duration === config.durationMinutes)?.name ?? ''}
            onChange={event => {
              const preset = presets.find(item => item.name === event.target.value);
              if (!preset) return;
              const mathPreset = preset === HELD_OUT_MATH_PRESET || preset === HELD_OUT_MATH_FORM_2_PRESET || preset === MATH_TOS_PRESET;
              setConfig(previous => ({
                ...previous,
                presetName: preset.name,
                subjectId: preset === HELD_OUT_MATH_PRESET ? MATH_TOS_HELD_OUT_MOCK_ID
                  : preset === HELD_OUT_MATH_FORM_2_PRESET ? MATH_TOS_HELD_OUT_FORM_2_ID
                  : preset === MATH_TOS_PRESET ? MATH_TOS_PRACTICE_ID : fullMathTos ? 'all' : previous.subjectId,
                questionCount: standaloneScope && !mathPreset ? Math.min(preset.questions, availableUniqueQuestions) : preset.questions,
                durationMinutes: preset.duration,
              }));
            }}>
            <option value="" disabled>Custom setup</option>
            {presets.map(preset => <option key={preset.name} value={preset.name}>
              {preset.name}
            </option>)}
          </select>
        </div>

        {/* Custom Controls */}
        {!fullMathTos && <details className="rounded-xl border border-stone-200 bg-stone-50">
          <summary className="cursor-pointer px-3 py-2.5 text-xs font-bold text-stone-700">
            Customize subject, question count and time
          </summary>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 pt-0">
            <div className="col-span-2 min-w-0 sm:col-span-1">
              <label htmlFor="exam-subjectId" className="text-xs font-bold text-stone-700 block mb-1">
                Subject Scope
              </label>
              <select
                id="exam-subjectId"
                value={config.subjectId}
                onChange={event => {
                  const subjectId = event.target.value;
                  const standalone = standaloneScopes.some(([, id]) => id === subjectId);
                  setStandaloneSetId('set-1');
                  if (standalone) {
                    setConfig(prev => standaloneConfig(subjectId, prev.passingScorePercent));
                    return;
                  }
                  setConfig(prev => ({ ...prev, subjectId,
                    questionCount: standaloneScope ? 30 : prev.subjectId === 'tos-preview' && prev.questionCount === 100 ? 50 : prev.questionCount,
                    durationMinutes: standaloneScope ? 60 : prev.durationMinutes,
                    presetName: subjectId === 'tos-preview' ? 'TOS Course-Quota Practice' : subjectId === 'board-preview' ? 'Board-Weight Coverage Preview' :
                      standaloneScope || ['Board-Weight Coverage Preview', 'TOS Course-Quota Practice'].includes(prev.presetName) ? 'Mixed Practice Mock' : prev.presetName }));
                }}
                className="w-full text-xs p-2.5 rounded-lg border border-stone-300 bg-white font-medium"
              >
                <option value="all">All Subjects — Unweighted Mixed Practice</option>
                <option value="board-preview">ECE Board Subject-Weight Practice — TOS Unverified (course level)</option>
                <option value="tos-preview">PRC TOS Course-Quota Practice — Mixed Subjects</option>
                {standaloneScopes.map(([track, id]) => (
                  <option key={id} value={id}>{MATH_PRACTICE_TRACKS[track]} (Mathematics)</option>
                ))}
                {subjects.filter(subject => !standaloneScopes.some(([, id]) => id === subject.id)).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id === 'subj-math-calc' ? 'legacy combined practice' : s.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="exam-questionCount" className="text-xs font-bold text-stone-700 block mb-1">
                Number of Questions
              </label>
              <select
                id="exam-questionCount"
                value={config.questionCount}
                disabled={standaloneScope && !standaloneLengths.length}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom Mock',
                    questionCount: Number(e.target.value),
                  }))
                }
                className="w-full text-xs p-2.5 rounded-lg border border-stone-300 bg-white font-medium font-mono"
              >
                {standaloneScope ? standaloneLengths.length
                  ? standaloneLengths.map(length => <option key={length} value={length}>{length} {length === 1 ? 'question' : 'questions'}</option>)
                  : <option value={0}>No eligible questions</option> : <>
                <option value={10}>10 Questions (Quick Diagnostic)</option>
                <option value={15}>15 Questions (Speed Drill)</option>
                <option value={20}>20 Questions (Standard Quiz)</option>
                <option value={30}>30 Questions (Mid-Length)</option>
                <option value={50}>50 Questions (Mixed Practice Block)</option>
                {config.subjectId==='tos-preview' && <option value={100}>100 Questions (Mixed TOS Preview)</option>}
                </>}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="exam-durationMinutes" className="text-xs font-bold text-stone-700 block mb-1">
                Duration (Minutes)
              </label>
              <select
                id="exam-durationMinutes"
                value={config.durationMinutes}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom Mock',
                    durationMinutes: Number(e.target.value),
                  }))
                }
                className="w-full text-xs p-2.5 rounded-lg border border-stone-300 bg-white font-medium font-mono"
              >
                {standaloneScope && <><option value={2}>2 Minutes</option><option value={5}>5 Minutes</option></>}
                <option value={15}>15 Minutes</option>
                <option value={25}>25 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes (1 Hour)</option>
                <option value={90}>90 Minutes (1.5 Hours)</option>
                <option value={120}>120 Minutes (2 Hours)</option>
              </select>
            </div>
          </div>
        </details>}

        {fullMathTos && <section className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm space-y-2" aria-label="Mathematics blueprint coverage">
          {holdoutLabel && <p className="text-xs font-semibold">{holdoutLabel}</p>}
          {heldOutMock && heldOutForm === null
            ? <p role="status" className="font-semibold">Loading the unseen form…</p>
            : <p className="font-semibold">{availableUniqueQuestions} of {MATH_TOS_PRACTICE_SIZE} questions · 4 hours</p>}
          {heldOutMock && heldOutForm?.length === 0 && <button type="button" onClick={() => setHeldOutForms(previous => {
            const next = { ...previous };
            delete next[config.subjectId];
            return next;
          })} className="font-semibold text-indigo-700 underline">Unable to verify the reviewed form. Try again</button>}
          <p className="text-xs text-stone-700">All eight Mathematics courses follow the PRC subtopic and difficulty allocations. Cognitive classifications are provisional. {heldOutMock ? 'These questions are reserved for this mock. Retakes use the same items.' : 'Study-bank items may be familiar if you have already practiced them.'}</p>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            {MATH_TOS_PRACTICE_COURSES.map(course => <li key={course.id}>{course.name} · {course.officialItems}</li>)}
          </ul>
          <a className="inline-block text-xs font-medium underline" href={OFFICIAL_TOS_SOURCE.url} target="_blank" rel="noreferrer">PRC Mathematics Table of Specifications</a>
        </section>}

        {config.subjectId==='tos-preview' && <p className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm">
          Mathematics coverage {tosPreviewPlan.areas.find(area=>area.areaId==='math')?.selected ?? 0}/{tosPreviewPlan.areas.find(area=>area.areaId==='math')?.requested ?? 0} course slots.
          {' '}Overall coverage {tosPreviewPlan.selectedQuestions}/{config.questionCount} slots. Non-Mathematics courses use the available legacy practice bank.
        </p>}

        {standaloneSet && <label className="grid gap-1 text-sm font-semibold">Timed practice set
          <select className="min-h-11 rounded-lg border border-stone-300 bg-white px-3" value={standaloneSet.id}
            onChange={event => {
              const set = standaloneSets.find(entry => entry.id === event.target.value);
              if (!set) return;
              setStandaloneSetId(set.id);
              setConfig(previous => ({ ...previous, questionCount: Math.min(previous.questionCount, set.questions.length) }));
            }}>
            {standaloneSets.map(set => <option key={set.id} value={set.id}>{set.title} · {set.questions.length} questions</option>)}
          </select>
        </label>}
        {standaloneScope && <p className="text-sm text-stone-600">
          {availableUniqueQuestions ? `${availableUniqueQuestions} eligible ${availableUniqueQuestions === 1 ? 'question' : 'questions'} for this subject’s timed practice.` : 'This subject has no eligible timed practice questions. The five-question challenge is available from the subject’s study tools.'}
          {availableUniqueQuestions > 0 && availableUniqueQuestions < 10 && ' The bank is too small for a 10-question diagnostic.'}
        </p>}
        {config.questionCount > availableUniqueQuestions && (
          <div className="flex items-start gap-1.5 text-[11px] text-amber-800">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              Requested {config.questionCount}, but this scope can deliver only {effectiveQuestionCount}. The remaining {config.questionCount-effectiveQuestionCount} will not be fabricated or filled from unrelated areas.
            </span>
          </div>
        )}

        {(sessionOnly || heldOutMock) ? <p className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
          {heldOutMock ? 'Scored mock · Strict assessment. Answers are saved on this device, and the timer keeps running when you close the app. After submission, you can save your score to Test History and add missed questions to the Error Log.' : 'Session-only study practice. Review your answers after submitting. Draft results stay outside Test History, readiness, and mastery records.'}
        </p> : <section className="bg-white rounded-xl border border-stone-200 p-4 space-y-2">
          <div className="text-xs font-bold text-stone-800">Assessment conditions <span className="font-normal text-stone-500">(suggested for {learningPath === 'board' ? 'ECE Board Preparation' : 'Guided Learning'}; either is available)</span></div>
          <div className="flex gap-2">
            <button type="button" aria-pressed={assessmentCondition==='study'} onClick={()=>setAssessmentCondition('study')} className={`min-h-11 flex-1 p-2 rounded border text-xs font-semibold ${assessmentCondition==='study'?'bg-amber-50 border-amber-400':'border-stone-200'}`}>Study Mode</button>
            <button type="button" aria-pressed={assessmentCondition==='strict'} onClick={()=>setAssessmentCondition('strict')} className={`min-h-11 flex-1 p-2 rounded border text-xs font-semibold ${assessmentCondition==='strict'?'bg-amber-50 border-amber-400':'border-stone-200'}`}>Strict Assessment</button>
          </div>
          <p className="text-xs text-stone-600">{assessmentCondition==='strict'?'No pause or in-app formula sheet; completion is self-attested and cannot prove off-screen independence.':'Pause and reference sheet are permitted; results count as study evidence only.'}</p>
        </section>}
        {/* Start Button */}
        <button
          type="button"
          onClick={handleStartExam}
          disabled={effectiveQuestionCount === 0}
          className="w-full py-4 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed text-amber-400 font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer border border-stone-900 hover:border-amber-400/40"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>START {heldOutMock?'UNSEEN PRC MATHEMATICS MOCK':fullMathTos?'PRC MATHEMATICS PRACTICE':config.subjectId==='tos-preview'?'TOS COURSE-QUOTA PRACTICE':config.subjectId==='board-preview'?'BOARD-WEIGHT PRACTICE':'TIMED PRACTICE'} ({effectiveQuestionCount} UNIQUE QUESTIONS • {config.durationMinutes} MINS)</span>
        </button>

        <details className="rounded-xl border border-stone-200 bg-stone-50 text-stone-800">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Question bank and practice guidelines</summary>
          <div className="space-y-3 px-3 pb-3">
            {/* Question-bank integrity */}
            <div className="p-4 rounded-xl border border-stone-200 bg-white text-xs text-stone-700 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-stone-900">
                <AppArtwork name="shield" inline className="w-4 h-4 text-emerald-700" />
                <span>Question-bank integrity</span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-600">
                Ordinary mixed practice does not clone or cycle questions and is unweighted. Subject-weight practice allocates only the four board areas. TOS course-quota practice additionally reserves the official within-subject course targets, using only explicitly editorially mapped questions. Missing course questions are never filled from unrelated courses. Mapping and numerical keys are not formally peer-reviewed; neither practice mode certifies full TOS subtopics/difficulty or board readiness.
              </p>
              <div className="text-[11px] font-mono text-stone-700">
                {config.subjectId==='tos-preview'?'Questions mapped within course quotas':config.subjectId==='board-preview'?'Questions available within area quotas':'Unique question slots available for this scope'}: <strong>{availableUniqueQuestions}</strong>
              </div>
              {config.subjectId === 'board-preview' && (
                <div className="mt-3 space-y-2">
                  <p className="font-semibold">{ECE_BOARD_BLUEPRINT.name}: target {config.questionCount}, selectable {previewPlan.selectedQuestions}, shortage {previewPlan.missingQuestions}. Subject quotas can now be filled for supported lengths; within-subject TOS coverage is not verified. This remains practice, not a board simulation.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {previewPlan.areas.map(area=><div key={area.areaId} className={`rounded-lg border p-2 ${area.shortage?'border-amber-300 bg-amber-50':'border-emerald-200 bg-emerald-50'}`}>
                      <strong>{area.name} ({area.weightPercent}%)</strong>
                      <div>Target {area.requested} · Available {area.available} · Selected {area.selected} · Missing {area.shortage}<div className="text-[10px] text-stone-600">{area.distinctTopicCount} topic labels · {area.newFamilyCount} original question families ({area.newVariants} numerical variants) — not certified TOS coverage</div></div>
                    </div>)}
                  </div>
                  <p className="text-[11px]">Official subject weights only. Within-subject Table of Specifications, question validation, and exam conditions are not yet established. <a href={ECE_BOARD_BLUEPRINT.url} target="_blank" rel="noopener noreferrer" className="underline">PRC October 2026 program</a></p>
                </div>
              )}
              {config.subjectId === 'tos-preview' && (
                <div className="mt-3 space-y-2 border-t border-stone-200 pt-3">
                  <p className="font-semibold text-amber-900">Official enhanced TOS (Resolution No. 10 s. 2022, Annex A): requested {config.questionCount}, course-mapped selectable {tosPreviewPlan.selectedQuestions}, missing {tosPreviewPlan.missingQuestions}. {tosPreviewPlan.unmappedQuestionCount} source questions lack a defensible course assignment.</p>
                  <p className="text-[11px]">Legacy bank review counts: {qualityCounts['numeric-fixture-checked']} numerical fixture checks, {qualityCounts['generator-checked']} generator checks, and {qualityCounts['manual-review-required']} awaiting manual review.</p>
                  <p className="text-[11px]">The mixed preview matches course quotas where content is available. The full Mathematics preset also matches the Mathematics subtopic and difficulty cells. Unresolved mapping flags are excluded from this course-quota selection. <a className="underline font-bold" href={OFFICIAL_TOS_SOURCE.url} target="_blank" rel="noopener noreferrer">Read official Annex A</a>.</p>
                  <details className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">
                    <summary className="cursor-pointer font-semibold">Editorial subtopic review flags ({CONTENT_REVIEW_FINDINGS_V1030.length} families, 10 numerical variants)</summary>
                    <p className="mt-1">Flags do not establish incorrect arithmetic. They identify course/subtopic mapping that is not yet defensible under Annex A. No flagged item is approved as PRC TOS coverage.</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1">
                      {CONTENT_REVIEW_FINDINGS_V1030.map(flag=><li key={flag.familyId}><strong>{flag.familyId}</strong> ({flag.severity}): {flag.finding}</li>)}
                    </ul>
                  </details>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ECE_BOARD_BLUEPRINT.areas.map(area=>{
                      const courses=tosPreviewPlan.courses.filter(course=>course.areaId===area.id);
                      const group=tosPreviewPlan.areas.find(a=>a.areaId===area.id)!;
                      return <div key={area.id} className="rounded-lg border border-stone-200 bg-stone-50 p-2 space-y-1">
                        <p className="font-bold">{area.name} · {group.selected}/{group.requested} mapped slots</p>
                        {courses.map(course=><div key={course.id} className="flex justify-between gap-2 text-[10px]">
                          <span>{course.name} ({course.officialItems}/100)</span>
                          <span className={course.shortage?'font-semibold text-amber-800':'text-stone-600'}>{course.selected}/{course.requested} · {course.knownFamilies} families</span>
                        </div>)}
                      </div>;
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* Board Exam Rules Reminder */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 text-xs text-amber-900 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-700" />
                <span>App Timed-Practice Guidelines (not official PRC examination rules):</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-amber-900/90 text-[11px]">
                <li>1 point per question, no penalty for wrong answers (attempt all questions).</li>
                <li>This is an app practice target, not an official board passing determination; official subject-specific requirements apply.</li>
                <li>The countdown follows elapsed clock time, including in a background tab. On timeout, the app opens the results screen. {sessionOnly ? 'Results are available for this session.' : 'Use Test History to retain your result.'}</li>
                <li>You can flag challenging questions and jump to any item using the Question Palette.</li>
              </ul>
            </div>

          </div>
        </details>

        {/* WEAK SPOT DIAGNOSTIC BANNER */}
        <div className="bg-rose-50/70 border border-rose-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-2xs app-artwork-tile">
              <AppArtwork name="target" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-stone-900">
                  Targeted Weak Spot Diagnostic Quiz
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                  Error Log Driven
                </span>
              </div>
              <p className="text-xs text-stone-600 mt-0.5">
                Automatically analyzes your error logs to isolate the subjects with the highest error frequency and launches a focused test.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => startWeakSpotQuiz()}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition-colors shadow-xs cursor-pointer"
          >
            <span>Launch Weak Spot Quiz</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    );
  }

  // --------------------------------------------------------------------------
  // RENDER: ACTIVE EXAM SIMULATION WITH COUNTDOWN
  // --------------------------------------------------------------------------
  if (phase === 'active') {
    const currentQ = questions[currentIndex];
    const isFlagged = currentQ ? flaggedQuestionIds.includes(currentQ.id) : false;
    const currentAnswer = currentQ ? userAnswers[currentQ.id] : undefined;

    // Timer urgency styling
    const isUnderTenMins = secondsRemaining <= 600;
    const isUnderTwoMins = secondsRemaining <= 120;
    const timerBg = isUnderTwoMins
      ? 'bg-rose-600 text-white animate-pulse'
      : isUnderTenMins
      ? 'bg-amber-500 text-stone-950 font-black'
      : 'bg-stone-900 text-amber-400';

    const percentTimeRemaining = Math.max(
      0,
      Math.min(100, (secondsRemaining / totalExamSeconds) * 100)
    );

    return (
      <div key="active-exam" className="space-y-4 [@media(max-height:500px)]:space-y-2">
        {heldOutMock && draftStatus === 'saving' && <p role="status" className="text-xs text-stone-600">Saving Math mock…</p>}
        {heldOutMock && draftStatus === 'failed' && <p role="alert">Your latest answers could not be saved. Keep the app open to finish this attempt.</p>}
        <div className="flex items-center justify-between bg-amber-50 text-amber-950 border border-amber-200 rounded-xl px-3 py-2 text-xs">
          <span>{heldOutMock?'Scored Mathematics mock · Strict assessment':sessionOnly?'Session-only TOS practice':assessmentCondition==='strict'?'Strict practice · In-app study aids are locked.':'Study mode · Use of study aids is recorded.'}</span>
          <button type="button" onClick={handleExitAttempt} className="shrink-0 ml-3 border border-amber-700 rounded-lg px-3 py-1.5 font-bold hover:bg-amber-100">End &amp; Exit</button>
        </div>
        {/* Sticky Control & Countdown Bar */}
        <div className="bg-stone-900 text-stone-100 rounded-2xl p-3 sm:p-4 shadow-md border border-stone-800 lg:sticky lg:top-4 lg:z-20">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`px-3.5 py-1.5 rounded-xl font-mono text-base sm:text-lg font-black tracking-wider flex items-center gap-2 transition-all shadow-xs ${timerBg}`}
              >
                <AppArtwork name="timer" inline className="w-4 h-4" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>

              <button
                type="button"
                onClick={toggleStudyPause}
                hidden={!canUseStudyControls}
                disabled={!canUseStudyControls}
                className="text-xs px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold items-center gap-1.5 transition-colors cursor-pointer"
                title={isPaused ? 'Resume Timer' : 'Pause Timer'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-stone-400">Answered:</span>
              <span className="font-bold text-amber-400">
                {stats.answered} / {stats.total}
              </span>
              <span className="text-stone-600">•</span>
              <span className="text-stone-400">Flagged:</span>
              <span className="font-bold text-amber-300">{stats.flagged}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { if (canUseStudyControls) { setShowScratchpad((prev) => !prev); setAssistanceUsed(true); } }}
                hidden={!canUseStudyControls}
                disabled={!canUseStudyControls}
                aria-label="Formula sheet"
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold items-center gap-1.5 transition-colors cursor-pointer ${
                  showScratchpad
                    ? 'bg-amber-400 text-stone-950 font-bold'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <AppArtwork name="matrix" inline className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Formula Sheet</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Finish & Submit</span>
              </button>
            </div>
          </div>

          {/* Time Progress Bar */}
          <div className="w-full bg-stone-800 h-1.5 rounded-full overflow-hidden mt-3">
            <div
              className={`h-full transition-all duration-1000 ${
                isUnderTwoMins
                  ? 'bg-rose-500'
                  : isUnderTenMins
                  ? 'bg-amber-500'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${percentTimeRemaining}%` }}
            />
          </div>
        </div>

        {/* Paused Overlay Modal */}
        {isPaused && (
          <div className="bg-stone-900/90 backdrop-blur-xs border-2 border-amber-400 text-stone-100 rounded-2xl p-8 text-center space-y-4 animate-in fade-in">
            <Pause className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-xl font-black">Examination Paused</h3>
            <p className="text-xs text-stone-400 max-w-md mx-auto">
              The countdown timer is currently paused. Questions are hidden during pause to maintain board exam integrity.
            </p>
            <button
              type="button"
              onClick={toggleStudyPause}
              className="px-6 py-2.5 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs hover:bg-amber-300 transition-all cursor-pointer"
            >
              Resume Examination
            </button>
          </div>
        )}

        {/* Exam Body (When not paused) */}
        {!isPaused && currentQ && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Question Area (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white border-2 border-stone-900 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black text-stone-900 font-mono">
                      QUESTION {currentIndex + 1} OF {questions.length}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                      {currentQ.subjectName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      {currentQ.topicName}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleFlag}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isFlagged
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'text-stone-500 hover:bg-stone-100 border border-transparent'
                    }`}
                  >
                    <Flag
                      className={`w-3.5 h-3.5 ${
                        isFlagged ? 'fill-amber-600 text-amber-600' : 'text-stone-400'
                      }`}
                    />
                    <span>{isFlagged ? 'Flagged for Review' : 'Mark for Review'}</span>
                  </button>
                </div>

                {/* Question Text */}
                <h2 ref={questionRef} tabIndex={-1} className="scroll-mt-3 text-sm sm:text-base font-semibold text-stone-900 leading-relaxed whitespace-pre-line">
                  {practiceQuestionText(currentQ, currentQ.question)}
                </h2>

                {/* Multiple Choice Options */}
                <div className="space-y-2.5 pt-2">
                  {orderedChoices(currentQ.options,optionOrders[currentQ.id] ?? currentQ.options.map(o=>o.id)).map((opt,displayIndex) => {
                    const isSelected = currentAnswer === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAnswer(opt.id)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? 'border-stone-900 bg-amber-50/50 shadow-xs'
                            : 'border-stone-200 hover:border-stone-400 bg-white'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-stone-900 text-amber-400'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {String.fromCharCode(65+displayIndex)}
                        </div>
                        <span
                          className={`text-xs sm:text-sm ${
                            isSelected ? 'font-bold text-stone-950' : 'text-stone-800'
                          }`}
                        >
                          {practiceQuestionText(currentQ, opt.text)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Navigation Controls */}
                <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-5">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs flex items-center gap-1.5 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setUserAnswers((prev) => {
                        const copy = { ...prev };
                        delete copy[currentQ.id];
                        return copy;
                      });
                    }}
                    className="text-xs text-stone-500 hover:text-rose-600 font-medium transition-colors"
                  >
                    Clear Response
                  </button>

                  <button
                    type="button"
                    disabled={currentIndex === questions.length - 1}
                    onClick={() =>
                      setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
                    }
                    className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Optional Formula Sheet / Scratchpad */}
              {showScratchpad && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                      <AppArtwork name="book" inline className="w-4 h-4 text-amber-700" />
                      <span>Exam Formula Reference Sheet</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowScratchpad(false)}
                      className="text-amber-800 hover:text-amber-950 text-xs font-bold"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono text-stone-800">
                    <div className="bg-white p-3 rounded-lg border border-amber-200/80">
                      <div className="font-bold text-stone-900 mb-0.5">Arithmetic Progression:</div>
                      <div>a_n = a₁ + (n-1)d</div>
                      <div>S_n = (n/2)[2a₁ + (n-1)d]</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-amber-200/80">
                      <div className="font-bold text-stone-900 mb-0.5">Geometric Progression:</div>
                      <div>a_n = a₁ · r^(n-1)</div>
                      <div>S_∞ = a₁ / (1 - r) for |r| &lt; 1</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-amber-200/80">
                      <div className="font-bold text-stone-900 mb-0.5">Electronics / Op-Amp:</div>
                      <div>A_v(inv) = -R_f / R_in</div>
                      <div>A_v(non-inv) = 1 + R_f / R_in</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-amber-200/80">
                      <div className="font-bold text-stone-900 mb-0.5">Communications:</div>
                      <div>P_total = P_c · [1 + m²/2]</div>
                      <div>BW(Carson) = 2(Δf + f_m)</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Question Palette & Navigator (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    Question Palette
                  </h3>
                  <span className="text-[11px] text-stone-500 font-mono">
                    {stats.answered} answered / {questions.length}
                  </span>
                </div>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-2 text-[10px] text-stone-600 font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-stone-900 text-amber-400 font-mono text-[9px] flex items-center justify-center font-bold">
                      ✓
                    </span>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-400 text-amber-900 font-mono text-[9px] flex items-center justify-center font-bold">
                      ⚑
                    </span>
                    <span>Flagged</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-white border border-stone-300 text-stone-400 font-mono text-[9px] flex items-center justify-center">
                      —
                    </span>
                    <span>Unanswered</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded ring-2 ring-amber-500 bg-amber-50"></span>
                    <span>Current</span>
                  </div>
                </div>

                {/* Grid Buttons */}
                <div className="grid grid-cols-5 gap-1.5 max-h-72 overflow-y-auto p-1">
                  {questions.map((q, idx) => {
                    const isAns = userAnswers[q.id] !== undefined;
                    const isFlg = flaggedQuestionIds.includes(q.id);
                    const isCurr = idx === currentIndex;

                    let btnClass = 'bg-white border border-stone-200 text-stone-700 hover:border-stone-400';
                    if (isAns) {
                      btnClass = 'bg-stone-900 text-stone-50 font-bold border-stone-900';
                    }
                    if (isFlg) {
                      btnClass = 'bg-amber-100 border-2 border-amber-500 text-amber-950 font-black';
                    }
                    if (isCurr) {
                      btnClass += ' ring-2 ring-amber-500 ring-offset-1';
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-9 rounded-lg font-mono text-xs font-bold transition-all relative flex items-center justify-center cursor-pointer ${btnClass}`}
                      >
                        <span>{idx + 1}</span>
                        {isFlg && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border border-white" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Finish Button */}
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Review & Submit Exam
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showSubmitConfirm && (
          <ModalDialog labelledBy="exam-submit-title" onClose={() => {
            if (!submittingMath && secondsRemaining > 0) setShowSubmitConfirm(false);
          }}
            className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-2xl backdrop:bg-stone-950/60 backdrop:backdrop-blur-xs sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="exam-submit-title" className="text-base font-bold text-stone-900">Confirm Exam Submission</h3>
                  <p className="text-xs text-stone-500">
                    Are you sure you want to finish your timed examination now?
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-stone-600">Total Questions:</span>
                  <span className="font-bold text-stone-900">{stats.total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Answered:</span>
                  <span className="font-bold text-emerald-700">{stats.answered}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Unanswered (Blank):</span>
                  <span className="font-bold text-rose-700">{stats.unanswered}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Flagged for Review:</span>
                  <span className="font-bold text-amber-600">{stats.flagged}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-stone-200">
                  <span className="text-stone-600">Time Remaining:</span>
                  <span className="font-bold text-stone-900">{formatTime(secondsRemaining)}</span>
                </div>
              </div>

              {stats.unanswered > 0 && (
                <p className="text-xs text-rose-600 font-semibold italic">
                  Note: You have {stats.unanswered} unanswered question{stats.unanswered === 1 ? '' : 's'}. Unanswered questions will receive 0 points.
                </p>
              )}

              {mockSubmitError && <p role="alert" className="text-sm text-red-800">Could not save your submission. Your answers are still here. Restore browser storage and submit again.</p>}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={submittingMath || secondsRemaining === 0}
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 transition-colors"
                >
                  Return to Exam
                </button>
                <button
                  type="button"
                  disabled={submittingMath}
                  onClick={() => void submitExam()}
                  className="flex-1 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs transition-colors shadow-sm"
                >
                  {submittingMath ? 'Saving submission…' : 'Submit & View Results'}
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // RENDER: REVIEW & RESULTS SCORECARD PHASE
  // --------------------------------------------------------------------------
  const isPassing = stats.scorePercent >= config.passingScorePercent;
  const isDistinction = stats.scorePercent >= 90;

  const filteredQuestions = questions.filter((q) => {
    const isAns = userAnswers[q.id] !== undefined;
    const isCorr = userAnswers[q.id] === q.correctOptionId;
    const isFlg = flaggedQuestionIds.includes(q.id);

    if (reviewFilter === 'incorrect') return !isCorr;
    if (reviewFilter === 'correct') return isCorr;
    if (reviewFilter === 'flagged') return isFlg;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Scorecard Hero Banner */}
      <div className="bg-stone-900 text-stone-50 rounded-2xl p-6 sm:p-8 border-2 border-stone-900 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  sessionOnly ? 'bg-indigo-200 text-indigo-950' : isDistinction
                    ? 'bg-emerald-400 text-stone-950 font-black'
                    : isPassing
                    ? 'bg-amber-400 text-stone-950 font-bold'
                    : 'bg-rose-500 text-white font-bold'
                }`}
              >
                {sessionOnly ? 'Session Practice Accuracy' : isDistinction
                  ? 'High Practice Accuracy'
                  : isPassing
                  ? 'Practice Target Met (Not Board Readiness)'
                  : 'Below Practice Target (Review Suggested)'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {config.presetName} Results
            </h2>
            <p className="text-xs text-stone-400">
              Completed in {Math.floor(stats.timeSpentSeconds / 60)}m {stats.timeSpentSeconds % 60}s · {sessionOnly ? 'Session-only review' : `Practice target ${config.passingScorePercent}%`}
            </p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 bg-stone-800/80 p-4 rounded-xl border border-stone-700/60 self-start lg:self-auto">
            <div className="text-right">
              <div
                className={`text-4xl sm:text-5xl font-mono font-black ${
                  sessionOnly ? 'text-indigo-200' : isDistinction
                    ? 'text-emerald-400'
                    : isPassing
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {stats.scorePercent}%
              </div>
              <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                {stats.correct} / {stats.total} points
              </div>
            </div>

            <div className="border-l border-stone-700 pl-4 space-y-1 text-xs font-mono">
              <div className="text-emerald-400 font-semibold">✓ {stats.correct} Correct</div>
              <div className="text-rose-400 font-semibold">✕ {stats.incorrect} Incorrect</div>
              <div className="text-stone-400 font-semibold">○ {stats.unanswered} Blank</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {scoreStatus === 'failed' && <p role="alert" className="mt-4 text-sm text-amber-200">Could not save to Test History. Restore browser storage and select Save again.</p>}
        <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-stone-800">
          {canRecord && <button
            type="button"
            onClick={handleSaveToRecords}
            disabled={savedToRecords || scoreStatus === 'saving'}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-emerald-600 disabled:text-white text-stone-950 font-bold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            {savedToRecords ? (
              <>
                <Check className="w-4 h-4" />
                <span>{heldOutMock ? 'Saved to Test History' : 'Saved to Test Records!'}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{scoreStatus === 'saving' ? 'Saving to Test History…' : heldOutMock ? 'Save Score to Test History' : 'Save Practice Result to Test History'}</span>
              </>
            )}
          </button>}

          <button
            type="button"
            disabled={scoreStatus === 'saving'}
            onClick={async () => {
              if (heldOutMock && !savedToRecords && !window.confirm('Discard this completed mock without saving it to Test History?')) return;
              if (!await discardMathDraft()) return;
              setAttemptRevision(undefined);
              setPhase('setup');
            }}
            className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <AppArtwork name="cycle" inline className="w-3.5 h-3.5" />
            <span>Retake or Configure New Mock</span>
          </button>

          {onBackToHistory && (
            <button
              type="button"
              disabled={scoreStatus === 'saving'}
              onClick={onBackToHistory}
              className="px-4 py-2.5 rounded-xl border border-stone-700 text-stone-300 hover:bg-stone-800 font-bold text-xs transition-colors cursor-pointer ml-auto"
            >
              Back to Recorded Tests
            </button>
          )}
        </div>
      </div>

      {/* Subject-area diagnostics, including missing evidence. */}
      {!fullMathTos && <section className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider">ECE Subject-Area Diagnostics</h3>
        <p className="text-xs text-stone-600">Practice accuracy only; a zero-question area is Not assessed, not 0%. No licensure pass/fail is calculated. {activeBlueprintPlan && `Preview target ${activeBlueprintPlan.requestedQuestions}, delivered ${activeBlueprintPlan.selectedQuestions}, missing ${activeBlueprintPlan.missingQuestions}.`}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {examAreaResults.map(area=><div key={area.areaId} className="border border-stone-200 rounded-xl bg-stone-50 p-3 text-xs space-y-1">
            <div className="font-bold text-stone-900">{area.name} · {area.weightPercent}% board area</div>
            <div className="font-mono">{area.questions ? `${area.correct}/${area.questions} (${area.scorePercent}%)` : 'Not assessed — no questions'}</div>
            {activeBlueprintPlan && <div className="text-amber-800">Target {area.requestedQuestions} · Available {area.availableQuestions} · Missing {Math.max(0,area.requestedQuestions-area.questions)}</div>}
            {area.questions>0 && <div className="text-stone-500">{area.incorrect} incorrect · {area.unanswered} unanswered</div>}
          </div>)}
        </div>
      </section>}

      {(activeTosPlan || fullMathTos) && <section className="bg-white border border-amber-200 rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider">PRC Course Coverage and Practice Accuracy</h3>
        <p className="text-xs text-stone-600">{activeTosPlan
          ? `${activeTosPlan.selectedQuestions}/${activeTosPlan.requestedQuestions} course slots filled · ${activeTosPlan.missingQuestions} unavailable.`
          : 'All Mathematics subtopic and cognitive-level targets filled. Cognitive classifications await independent editorial review.'}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{tosCourseResults?.filter(course=>course.requested>0).map(course=><div className="border rounded-lg p-2 text-xs" key={course.courseId}>
          <div className="font-semibold">{course.name}</div>
          <div>Target {course.requested} · Delivered {course.questions} · {course.questions?`${course.correct}/${course.questions} (${course.scorePercent}%)`:'Not assessed'}</div>
        </div>)}</div>
      </section>}

      {/* Topic Diagnostics Breakdown */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
          <AppArtwork name="graph" inline className="w-4 h-4 text-amber-600" />
          <span>Topic Diagnostic Performance Breakdown</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {topicBreakdown.map((item) => (
            <div
              key={item.topicId}
              className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-900 truncate max-w-[200px]" title={item.topicName}>
                  {item.topicName}
                </span>
                <span className="font-mono font-bold text-stone-700">
                  {item.correct} / {item.total} ({item.percent}%)
                </span>
              </div>
              <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    item.percent >= 90
                      ? 'bg-emerald-600'
                      : item.percent >= 70
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Question-by-Question Review */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Question-by-Question Diagnostic Review ({questions.length})
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Review full step-by-step derivations, key formulas, and board trap warnings.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: `All (${questions.length})` },
                { id: 'incorrect', label: `Incorrect (${stats.incorrect + stats.unanswered})` },
                { id: 'flagged', label: `Flagged (${stats.flagged})` },
                { id: 'correct', label: `Correct (${stats.correct})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  reviewFilter === f.id
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* List of reviewed questions */}
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => {
            const userAns = userAnswers[q.id];
            const isCorrect = userAns === q.correctOptionId;
            const isAddedToErrors = addedErrorQuestionIds.includes(q.id);

            return (
              <div
                key={q.id}
                className={`p-5 rounded-2xl border-2 transition-all space-y-4 ${
                  isCorrect
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2 flex-wrap border-b border-stone-200/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-md font-mono font-bold text-xs flex items-center justify-center ${
                        isCorrect
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {isCorrect ? '✓' : '✕'}
                    </span>
                    <span className="font-bold text-stone-900 text-xs font-mono">
                      Question #{questions.findIndex((orig) => orig.id === q.id) + 1}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                      {q.topicName}
                    </span>
                  </div>

                  {!isCorrect && canRecord && (
                    <button
                      type="button"
                      onClick={() => handleAddQuestionToErrorLog(q)}
                      disabled={isAddedToErrors}
                      className="text-xs px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-rose-100 hover:bg-rose-200 text-rose-900 disabled:bg-stone-100 disabled:text-stone-500"
                    >
                      {isAddedToErrors ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Logged in Error Tracker</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Add to Error Log</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Question statement */}
                <div className="text-sm font-semibold text-stone-900 whitespace-pre-line">
                  {practiceQuestionText(q, q.question)}
                </div>

                {/* Options with highlighting */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {orderedChoices(q.options, optionOrders[q.id] ?? q.options.map(option => option.id)).map((opt, displayIndex) => {
                    const isUserChoice = userAns === opt.id;
                    const isTargetCorrect = q.correctOptionId === opt.id;

                    let optClass = 'border-stone-200 bg-white text-stone-700';
                    if (isTargetCorrect) {
                      optClass = 'border-emerald-600 bg-emerald-100/70 text-emerald-950 font-bold';
                    } else if (isUserChoice && !isTargetCorrect) {
                      optClass = 'border-rose-500 bg-rose-100/70 text-rose-950 font-bold';
                    }

                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border-2 flex items-start gap-2 ${optClass}`}
                      >
                        <span className="font-mono font-bold w-5 h-5 rounded bg-black/5 flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + displayIndex)}
                        </span>
                        <span>{practiceQuestionText(q, opt.text)}</span>
                        {isTargetCorrect && (
                          <span className="ml-auto text-[10px] font-extrabold text-emerald-800 uppercase">
                            Correct
                          </span>
                        )}
                        {isUserChoice && !isTargetCorrect && (
                          <span className="ml-auto text-[10px] font-extrabold text-rose-800 uppercase">
                            Your Choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <CalculatorTechniqueCard key={q.id} questionId={q.id} question={q} disclosure="after-answer" />

                {/* Step by step derivation & Key formula */}
                <div className="p-4 rounded-xl bg-white border border-stone-200 space-y-2 text-xs">
                  <div className="font-bold text-stone-900 flex items-center gap-1.5">
                    <AppArtwork name="book" inline className="w-4 h-4 text-amber-600" />
                    <span>Step-by-Step Solution & Derivation:</span>
                  </div>
                  <p className="text-stone-700 leading-relaxed font-sans whitespace-pre-line pl-5 border-l-2 border-amber-400">
                    {practiceQuestionText(q, q.explanation)}
                  </p>

                  {q.keyFormula && (
                    <div className="mt-2 text-[11px] font-mono font-bold text-stone-800 bg-stone-50 p-2.5 rounded-lg border border-stone-200">
                      Key Formula: {q.keyFormula}
                    </div>
                  )}

                  {q.boardTip && (
                    <div className="text-[11px] text-amber-900 bg-amber-50/80 p-2.5 rounded-lg border border-amber-200 flex items-start gap-2">
                      <span className="font-bold shrink-0">PRC Board Tip:</span>
                      <span>{q.boardTip}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
