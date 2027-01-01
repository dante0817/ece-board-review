import { DATA_MODE_KEY } from './utils/learnerMigration';
import { BOARD_CALCULATOR_POLICY } from './data/boardCalculatorPolicy';
import { registerNativeBackHandler, type NativeBackDecision } from './mobile/nativeBoundary';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ReviewProvider, useReview } from './context/ReviewContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MobileTabBar } from './components/mobile/MobileTabBar';
import { MobileSubjectsScreen } from './components/mobile/MobileSubjectsScreen';
import { ConnectionStatus } from './components/mobile/ConnectionStatus';
import { StorageHealthBanner } from './components/mobile/StorageHealthBanner';
import { isSharedMathTrack } from './features/shared-math/sharedMathBlueprint';
// MOB-07: original GM11 educational modules; lazy-loaded to avoid penalizing the mobile home bundle.
const CalculusScreen = React.lazy(() => import('./features/calculus/CalculusScreen').then(m => ({ default: m.CalculusScreen })));
const DifferentialEquationsScreen = React.lazy(() => import('./features/differential-equations/DifferentialEquationsScreen').then(m => ({ default: m.DifferentialEquationsScreen })));
const AdvancedEngineeringMathScreen = React.lazy(() => import('./features/advanced-engineering-math/AdvancedEngineeringMathScreen').then(m => ({ default: m.AdvancedEngineeringMathScreen })));
const SharedMathScreen = React.lazy(() => import('./features/shared-math/SharedMathScreen').then(m => ({ default: m.SharedMathScreen })));
import { TodayScreen } from './components/TodayScreen';
import { PomodoroFocusTimer } from './components/PomodoroFocusTimer';
import { VoiceCommandHUD } from './components/voice/VoiceCommandHUD';
import { VoiceCommandGuideModal } from './components/voice/VoiceCommandGuideModal';
import { VoiceCommandProvider } from './context/VoiceCommandContext';
import { BlockedNavigationAlert } from './components/focus/BlockedNavigationAlert';

const MathematicsScreen = React.lazy(() => import('./components/MathematicsScreen').then(module => ({ default: module.MathematicsScreen })));
const AlgebraScreen = React.lazy(() => import('./components/AlgebraScreen').then(module => ({ default: module.AlgebraScreen })));
const TrigonometryScreen = React.lazy(() => import('./features/trigonometry/TrigonometryScreen').then(module => ({ default: module.TrigonometryScreen })));
const SolidMensurationScreen = React.lazy(() => import('./features/solid-mensuration/SolidMensurationScreen').then(module => ({ default: module.SolidMensurationScreen })));
const PlaneGeometryScreen = React.lazy(() => import('./features/plane-geometry/PlaneGeometryScreen').then(module => ({ default: module.PlaneGeometryScreen })));
const AnalyticGeometryScreen = React.lazy(() => import('./features/analytic-geometry/AnalyticGeometryScreen').then(module => ({ default: module.AnalyticGeometryScreen })));
const ProbabilityStatisticsScreen = React.lazy(() => import('./features/probability-statistics/ProbabilityStatisticsScreen').then(module => ({ default: module.ProbabilityStatisticsScreen })));
const OverviewDashboard = React.lazy(() => import('./components/OverviewDashboard').then(module => ({ default: module.OverviewDashboard })));
const TestsScreen = React.lazy(() => import('./components/TestsScreen').then(module => ({ default: module.TestsScreen })));
const CalculatorSkillsScreen = React.lazy(() => import('./components/CalculatorSkillsScreen').then(module => ({ default: module.CalculatorSkillsScreen })));
const ProgressScreen = React.lazy(() => import('./components/ProgressScreen').then(module => ({ default: module.ProgressScreen })));
const PracticeScreen = React.lazy(() => import('./components/PracticeScreen').then(module => ({ default: module.PracticeScreen })));
const GeometryScreen = React.lazy(() => import('./features/geometry/GeometryScreen').then(module => ({ default: module.GeometryScreen })));
const RealNumbersScreen = React.lazy(() => import('./components/RealNumbersScreen').then(module => ({ default: module.RealNumbersScreen })));
const SignedNumbersScreen = React.lazy(() => import('./components/RealNumbersScreen').then(module => ({ default: module.SignedNumbersScreen })));
const RationalExpressionsScreen = React.lazy(() => import('./components/RationalExpressionsScreen').then(module => ({ default: module.RationalExpressionsScreen })));
const LinearEquationsScreen = React.lazy(() => import('./components/LinearEquationsScreen').then(module => ({ default: module.LinearEquationsScreen })));
const QuadraticEquationsScreen = React.lazy(() => import('./components/QuadraticEquationsScreen').then(module => ({ default: module.QuadraticEquationsScreen })));
const FunctionsScreen = React.lazy(() => import('./components/FunctionsScreen').then(module => ({ default: module.FunctionsScreen })));
const OrderOfOperationsScreen = React.lazy(() => import('./components/OrderOfOperationsScreen').then(module => ({ default: module.OrderOfOperationsScreen })));
const AlgebraicTermsScreen = React.lazy(() => import('./components/AlgebraicTermsScreen').then(module => ({ default: module.AlgebraicTermsScreen })));
const RatiosProportionsScreen = React.lazy(() => import('./components/RatiosProportionsScreen').then(module => ({ default: module.RatiosProportionsScreen })));
const ScientificNotationScreen = React.lazy(() => import('./components/ScientificNotationScreen').then(module => ({ default: module.ScientificNotationScreen })));
const SubjectsScreen = React.lazy(() => import('./components/SubjectsScreen').then(module => ({ default: module.SubjectsScreen })));
const ErrorLogScreen = React.lazy(() => import('./components/ErrorLogScreen').then(module => ({ default: module.ErrorLogScreen })));
const BoardSubjectScreen = React.lazy(() => import('./components/BoardSubjectScreen').then(module => ({ default: module.BoardSubjectScreen })));
const ReviewQueueScreen = React.lazy(() => import('./components/ReviewQueueScreen').then(module => ({ default: module.ReviewQueueScreen })));
const BoardReadinessScreen = React.lazy(() => import('./components/BoardReadinessScreen').then(module => ({ default: module.BoardReadinessScreen })));
const TopicDrawer = React.lazy(() => import('./components/TopicDrawer').then(module => ({ default: module.TopicDrawer })));
const ActiveSessionView = React.lazy(() => import('./components/ActiveSessionView').then(module => ({ default: module.ActiveSessionView })));
const ReviewModal = React.lazy(() => import('./components/ReviewModal').then(module => ({ default: module.ReviewModal })));
const ReviewCompletionModal = React.lazy(() => import('./components/ReviewCompletionModal').then(module => ({ default: module.ReviewCompletionModal })));
const SettingsModal = React.lazy(() => import('./components/SettingsModal').then(module => ({ default: module.SettingsModal })));
const VoiceConversationModal = React.lazy(() => import('./components/VoiceConversationModal').then(module => ({ default: module.VoiceConversationModal })));
const ChatbotScreen = React.lazy(() => import('./components/chat/ChatbotScreen').then(module => ({ default: module.ChatbotScreen })));
const ChatDrawerModal = React.lazy(() => import('./components/chat/ChatDrawerModal').then(module => ({ default: module.ChatDrawerModal })));
const WeakSpotQuizModal = React.lazy(() => import('./components/WeakSpotQuizModal').then(module => ({ default: module.WeakSpotQuizModal })));
const AddErrorModal = React.lazy(() => import('./components/AddErrorModal').then(module => ({ default: module.AddErrorModal })));
const FormulaQuickSheetModal = React.lazy(() => import('./components/FormulaQuickSheetModal').then(module => ({ default: module.FormulaQuickSheetModal })));
const FormulaFlashcardMode = React.lazy(() => import('./components/formula/FormulaFlashcardMode').then(module => ({ default: module.FormulaFlashcardMode })));
const DeepFocusModal = React.lazy(() => import('./components/focus/DeepFocusModal').then(module => ({ default: module.DeepFocusModal })));

const loadReferenceTopics = () => import('./components/ReferenceAlgebraTopicScreens');
const lazyReferenceTopic = (name: keyof Awaited<ReturnType<typeof loadReferenceTopics>>) =>
  React.lazy(() => loadReferenceTopics().then(module => ({ default: module[name] })));
const AbsoluteValueScreen = lazyReferenceTopic('AbsoluteValueScreen');
const ArithmeticProgressionsScreen = lazyReferenceTopic('ArithmeticProgressionsScreen');
const BinomialTheoremScreen = lazyReferenceTopic('BinomialTheoremScreen');
const ComplexNumbersScreen = lazyReferenceTopic('ComplexNumbersScreen');
const ExponentialLogarithmicScreen = lazyReferenceTopic('ExponentialLogarithmicScreen');
const ExponentsRadicalsScreen = lazyReferenceTopic('ExponentsRadicalsScreen');
const FactoringScreen = lazyReferenceTopic('FactoringScreen');
const GeometricProgressionsScreen = lazyReferenceTopic('GeometricProgressionsScreen');
const HarmonicProgressionsScreen = lazyReferenceTopic('HarmonicProgressionsScreen');
const InequalitiesScreen = lazyReferenceTopic('InequalitiesScreen');
const InverseFunctionsScreen = lazyReferenceTopic('InverseFunctionsScreen');
const MatricesScreen = lazyReferenceTopic('MatricesScreen');
const PartialFractionsScreen = lazyReferenceTopic('PartialFractionsScreen');
const PolynomialFunctionsScreen = lazyReferenceTopic('PolynomialFunctionsScreen');
const PolynomialsScreen = lazyReferenceTopic('PolynomialsScreen');
const RationalFunctionsScreen = lazyReferenceTopic('RationalFunctionsScreen');
const RationalRadicalEquationsScreen = lazyReferenceTopic('RationalRadicalEquationsScreen');
const SystemsEquationsScreen = lazyReferenceTopic('SystemsEquationsScreen');
const WordProblemsScreen = lazyReferenceTopic('WordProblemsScreen');

// Delay fetching an overlay until it is first used, then retain its existing
// close/reopen state while the overlay is permitted by the assessment lock.
function DeferredOverlay({ open, children }: { open: boolean; children: React.ReactNode }) {
  const [hasOpened, setHasOpened] = useState(open);
  useEffect(() => {
    if (open) setHasOpened(true);
  }, [open]);
  if (!open && !hasOpened) return null;
  return <React.Suspense fallback={<span role="status" className="sr-only">Loading dialog…</span>}>{children}</React.Suspense>;
}

const MainContent: React.FC<{ onSearchLessons: (query: string) => void }> = ({ onSearchLessons }) => {
  const { currentScreen } = useReview();
  const [compactSubjects, setCompactSubjects] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
  );
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setCompactSubjects(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => { mainRef.current?.scrollTo({ top: 0, behavior: 'instant' }); }, [currentScreen]);

  // Screens across all hierarchy levels (higher, mid, lower) that feature a dedicated fixed tree menu header outside the scrollbar
  const isDedicatedScrollScreen = isSharedMathTrack(currentScreen) || [
    'mathematics',
    'algebra',
    'trigonometry',
    'geometry',
    'plane-geometry',
    'analytic-geometry',
    'probability-statistics',
    'differential-calculus',
    'integral-calculus',
    'differential-equations',
    'advanced-engineering-math',
    'solid-mensuration',
    'real-numbers',
    'signed-numbers',
    'rational-expressions',
    'linear-equations',
    'quadratic-equations',
    'functions',
    'factoring',
    'polynomials',
    'exponents-radicals',
    'inequalities',
    'absolute-value',
    'rational-radical-equations',
    'exponential-logarithmic',
    'systems-equations',
    'complex-numbers',
    'arithmetic-progressions',
    'geometric-progressions',
    'binomial-theorem',
    'matrices',
    'partial-fractions',
    'word-problems',
    'inverse-functions',
    'polynomial-functions',
    'rational-functions',
    'harmonic-progressions',
    'order-of-operations',
    'algebraic-terms',
    'ratios-proportions',
    'scientific-notation',
    'geas',
    'electronics',
    'est',
  ].includes(currentScreen);

  return (
    <main
      ref={mainRef}
      id="reviewer-main-content"
      className={`flex-1 bg-[#f4f7fb] ${
        isDedicatedScrollScreen ? 'min-h-0 flex flex-col overflow-hidden' : 'overflow-y-auto'
      }`}
    >
      <React.Suspense fallback={<p role="status" className="p-5 text-slate-600">Loading screen…</p>}>
      {currentScreen === 'chat' && <ChatbotScreen />}
      {currentScreen === 'mathematics' && <MathematicsScreen />}
      {currentScreen === 'algebra' && <AlgebraScreen />}
      {currentScreen === 'trigonometry' && <TrigonometryScreen />}
      {currentScreen === 'geometry' && <GeometryScreen />}
      {currentScreen === 'plane-geometry' && <PlaneGeometryScreen />}
      {currentScreen === 'analytic-geometry' && <AnalyticGeometryScreen />}
      {currentScreen === 'probability-statistics' && <ProbabilityStatisticsScreen />}
      {currentScreen === 'differential-calculus' && <React.Suspense fallback={<p role="status" className="p-5 text-slate-600">Loading Differential Calculus…</p>}><CalculusScreen track="differential-calculus" /></React.Suspense>}
      {currentScreen === 'integral-calculus' && <React.Suspense fallback={<p role="status" className="p-5 text-slate-600">Loading Integral Calculus…</p>}><CalculusScreen track="integral-calculus" /></React.Suspense>}
      {currentScreen === 'differential-equations' && <React.Suspense fallback={<p role="status" className="p-5 text-slate-600">Loading Differential Equations…</p>}><DifferentialEquationsScreen /></React.Suspense>}
      {currentScreen === 'advanced-engineering-math' && <React.Suspense fallback={<p role="status" className="p-5 text-slate-600">Loading Advanced Engineering Mathematics…</p>}><AdvancedEngineeringMathScreen /></React.Suspense>}
      {isSharedMathTrack(currentScreen) && <SharedMathScreen key={currentScreen} track={currentScreen} />}
      {currentScreen === 'solid-mensuration' && <SolidMensurationScreen />}
      {currentScreen === 'real-numbers' && <RealNumbersScreen />}
      {currentScreen === 'signed-numbers' && <SignedNumbersScreen />}
      {currentScreen === 'rational-expressions' && <RationalExpressionsScreen />}
      {currentScreen === 'linear-equations' && <LinearEquationsScreen />}
      {currentScreen === 'quadratic-equations' && <QuadraticEquationsScreen />}
      {currentScreen === 'functions' && <FunctionsScreen />}
      {currentScreen === 'factoring' && <FactoringScreen />}
      {currentScreen === 'polynomials' && <PolynomialsScreen />}
      {currentScreen === 'exponents-radicals' && <ExponentsRadicalsScreen />}
      {currentScreen === 'inequalities' && <InequalitiesScreen />}
      {currentScreen === 'absolute-value' && <AbsoluteValueScreen />}
      {currentScreen === 'rational-radical-equations' && <RationalRadicalEquationsScreen />}
      {currentScreen === 'exponential-logarithmic' && <ExponentialLogarithmicScreen />}
      {currentScreen === 'systems-equations' && <SystemsEquationsScreen />}
      {currentScreen === 'complex-numbers' && <ComplexNumbersScreen />}
      {currentScreen === 'arithmetic-progressions' && <ArithmeticProgressionsScreen />}
      {currentScreen === 'geometric-progressions' && <GeometricProgressionsScreen />}
      {currentScreen === 'binomial-theorem' && <BinomialTheoremScreen />}
      {currentScreen === 'matrices' && <MatricesScreen />}
      {currentScreen === 'partial-fractions' && <PartialFractionsScreen />}
      {currentScreen === 'word-problems' && <WordProblemsScreen />}
      {currentScreen === 'inverse-functions' && <InverseFunctionsScreen />}
      {currentScreen === 'polynomial-functions' && <PolynomialFunctionsScreen />}
      {currentScreen === 'rational-functions' && <RationalFunctionsScreen />}
      {currentScreen === 'harmonic-progressions' && <HarmonicProgressionsScreen />}
      {currentScreen === 'order-of-operations' && <OrderOfOperationsScreen />}
      {currentScreen === 'algebraic-terms' && <AlgebraicTermsScreen />}
      {currentScreen === 'ratios-proportions' && <RatiosProportionsScreen />}
      {currentScreen === 'scientific-notation' && <ScientificNotationScreen />}
      {currentScreen === 'formula-flashcard' && <FormulaFlashcardMode />}
      {currentScreen === 'today' && <TodayScreen />}
      {currentScreen === 'overview' && <OverviewDashboard />}
      {(currentScreen === 'subjects' || currentScreen === 'mobile-subjects') && (compactSubjects ? <MobileSubjectsScreen onSearchLessons={onSearchLessons} /> : <SubjectsScreen />)}
      {(currentScreen === 'tests' || currentScreen === 'mock-exams') && <TestsScreen />}
      {currentScreen === 'errors' && <ErrorLogScreen />}
      {currentScreen === 'progress' && <ProgressScreen />}
      {currentScreen === 'queue' && <ReviewQueueScreen />}
      {currentScreen === 'practice' && <PracticeScreen />}
      {currentScreen === 'calculator-skills' && <CalculatorSkillsScreen />}
      {currentScreen === 'readiness' && <BoardReadinessScreen />}
      {currentScreen === 'geas' && <BoardSubjectScreen category="geas" />}
      {currentScreen === 'electronics' && <BoardSubjectScreen category="electronics" />}
      {currentScreen === 'est' && <BoardSubjectScreen category="est" />}
      </React.Suspense>
    </main>
  );
};

const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [nativeBackNotice, setNativeBackNotice] = useState('');
  const [lessonSearchRequest, setLessonSearchRequest] = useState(0);
  const {
    currentScreen,
    setCurrentScreen,
    setSearchQuery,
    isFocusMode,
    isDeepFocusActive,
    activeSession,
    isEndModalOpen,
    reviewCompletionSummary,
    weakSpotQuizRequest,
    isAddErrorModalOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isDrawerOpen,
    closeTopicDrawer,
    isDeepFocusModalOpen,
    closeDeepFocusModal,
    isLearnReaderActive,
    isVoiceModalOpen,
    closeVoiceConversation,
    voiceModalInitialTopic,
    isChatDrawerOpen,
    closeChatDrawer,
    chatInitialPrompt,
    chatInitialRole,
    isFormulaQuickSheetOpen,
    closeFormulaQuickSheet,assessmentSession,reviewLaunchError,
  } = useReview();

  // Android Back is an explicit guarded action, never window.history.back() or App.exitApp().
  // Current examination/Deep Focus/reader work must not be destroyed by an OS gesture.
  useEffect(() => registerNativeBackHandler((): NativeBackDecision => {
    if (['study-active', 'strict-active', 'finalizing'].includes(assessmentSession.status)) {
      setNativeBackNotice('An assessment is active. Use the examination controls to finish or leave safely.');
      return 'blocked';
    }
    if (isFocusMode || isDeepFocusActive || isLearnReaderActive || activeSession) {
      setNativeBackNotice('Study session is active. Use its in-app Back or End control.');
      return 'blocked';
    }
    if (isSettingsOpen) {setIsSettingsOpen(false); return 'handled';}
    if (isVoiceModalOpen) {closeVoiceConversation(); return 'handled';}
    if (isChatDrawerOpen) {closeChatDrawer(); return 'handled';}
    if (isFormulaQuickSheetOpen) {closeFormulaQuickSheet(); return 'handled';}
    if (isDrawerOpen) {closeTopicDrawer(); return 'handled';}
    if (isDeepFocusModalOpen) {closeDeepFocusModal(); return 'handled';}
    if (mobileMenuOpen) {setMobileMenuOpen(false); return 'handled';}
    if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
      setNativeBackNotice('Close the open dialog using its controls before navigating.');
      return 'blocked';
    }
    if (currentScreen !== 'today') {setCurrentScreen('today'); return 'handled';}
    return 'minimize';
  }), [assessmentSession.status, isFocusMode, isDeepFocusActive, isLearnReaderActive,
    activeSession, isSettingsOpen, setIsSettingsOpen, isVoiceModalOpen,
    closeVoiceConversation, isChatDrawerOpen, closeChatDrawer, isFormulaQuickSheetOpen,
    closeFormulaQuickSheet, isDrawerOpen, closeTopicDrawer, isDeepFocusModalOpen,
    closeDeepFocusModal, mobileMenuOpen, currentScreen, setCurrentScreen]);
  useEffect(() => {
    if (!nativeBackNotice) return;
    const id=window.setTimeout(() => setNativeBackNotice(''),3500);
    return () => window.clearTimeout(id);
  }, [nativeBackNotice]);

  const strictLocked=assessmentSession.status==='strict-active'||assessmentSession.status==='finalizing';
  // Close the mobile drawer on navigation and whenever the reader or an exam takes over.
  useEffect(() => { setMobileMenuOpen(false); }, [currentScreen, strictLocked, isLearnReaderActive, isFocusMode]);
  const showMobileTabs = !strictLocked && !isFocusMode && !isLearnReaderActive;

  return (
    <div className="app-shell w-screen overflow-hidden flex bg-[#f4f7fb] text-slate-900 font-sans antialiased selection:bg-blue-200 relative">
      {/* Dark Navy Sidebar - Hidden when Focus Mode is active for distraction-free review */}
      {!isFocusMode && !strictLocked && !isLearnReaderActive && (
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      )}

      {/* Main Content Area - Expands to full-width when sidebar is hidden */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
        <Header onOpenMobileMenu={isLearnReaderActive ? undefined : () => setMobileMenuOpen(true)} lessonSearchRequest={lessonSearchRequest} />
        {typeof window !== 'undefined' && ['legacy','demo'].includes(window.localStorage.getItem(DATA_MODE_KEY)||'') && (
          <div className="px-3 py-1.5 text-xs bg-amber-50 border-b border-amber-200 text-amber-950">
            {window.localStorage.getItem(DATA_MODE_KEY)==='demo'
              ? 'DEMO PROFILE — displayed activity, quiz scores and mistakes are simulated, not genuine learner history.'
              : 'LEGACY PROFILE — saved progress may contain demonstration values from older releases. Earlier scores are retained as unverified. Export your original backup in Settings.'}
          </div>
        )}
        {!strictLocked && <details className="mobile-calculator-policy shrink-0 border-b border-amber-200 bg-amber-50/90 text-amber-950 lg:hidden">
          <summary className="min-h-8 cursor-pointer px-3 py-1.5 text-[11px] font-semibold">PRC calculator reminder · fx-991ES / Plus prohibited</summary>
          <p className="px-3 pb-3 text-xs leading-5">October 2026 PRC ECE: fx-991ES and fx-991ES Plus are prohibited. Verify exact calculator permissions in the official program.</p>
        </details>}
        {!strictLocked && <div className="hidden shrink-0 border-b border-slate-200 bg-slate-100 px-3 py-1 text-[11px] text-slate-700 lg:block" title={BOARD_CALCULATOR_POLICY.notice}>
          October 2026 PRC ECE: fx-991ES and fx-991ES Plus are prohibited. Verify exact calculator permissions in the official program.
        </div>}
        {nativeBackNotice && <div role="status" className="px-3 py-2 bg-amber-50 text-amber-950 border-b border-amber-200 text-xs">{nativeBackNotice}</div>}
        <ConnectionStatus />
        <StorageHealthBanner />
        {reviewLaunchError && <p role="alert" className="shrink-0 border-b border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{reviewLaunchError}</p>}
        <MainContent onSearchLessons={query => {
          setSearchQuery(query);
          setLessonSearchRequest(request => request + 1);
        }} />
        {showMobileTabs && <MobileTabBar onOpenMenu={() => setMobileMenuOpen(true)} menuOpen={mobileMenuOpen} />}
      </div>


      {/* Global Drawers & Modals */}
      {!strictLocked && <DeferredOverlay open={isDrawerOpen}><TopicDrawer /></DeferredOverlay>}
      {!strictLocked && <DeferredOverlay open={Boolean(activeSession) && !isEndModalOpen}><ActiveSessionView /></DeferredOverlay>}
      {!strictLocked && <DeferredOverlay open={Boolean(activeSession) && isEndModalOpen}><ReviewModal /></DeferredOverlay>}
      {!strictLocked && <DeferredOverlay open={Boolean(reviewCompletionSummary)}><ReviewCompletionModal /></DeferredOverlay>}
      {!strictLocked && <DeferredOverlay open={isSettingsOpen}><SettingsModal /></DeferredOverlay>}
      {!strictLocked && <PomodoroFocusTimer />}
      {!strictLocked && <DeferredOverlay open={isDeepFocusModalOpen}><DeepFocusModal /></DeferredOverlay>}
      {!strictLocked && <BlockedNavigationAlert />}
      {!strictLocked && <DeferredOverlay open={isVoiceModalOpen}>
        <VoiceConversationModal isOpen={isVoiceModalOpen} onClose={closeVoiceConversation} initialTopic={voiceModalInitialTopic} />
      </DeferredOverlay>}
      {!strictLocked && !isFocusMode && (
        <DeferredOverlay open={isChatDrawerOpen}>
          <ChatDrawerModal isOpen={isChatDrawerOpen} onClose={closeChatDrawer} initialPrompt={chatInitialPrompt} initialRole={chatInitialRole} />
        </DeferredOverlay>
      )}
      {!strictLocked && <DeferredOverlay open={Boolean(weakSpotQuizRequest)}><WeakSpotQuizModal /></DeferredOverlay>}
      {!strictLocked && <DeferredOverlay open={isAddErrorModalOpen}><AddErrorModal /></DeferredOverlay>}
      {!strictLocked && <VoiceCommandHUD />}
      {!strictLocked && <VoiceCommandGuideModal />}
      {!strictLocked && <DeferredOverlay open={isFormulaQuickSheetOpen}>
        <FormulaQuickSheetModal isOpen={isFormulaQuickSheetOpen} onClose={closeFormulaQuickSheet} />
      </DeferredOverlay>}
    </div>
  );
};

export default function App() {
  return (
    <ReviewProvider>
      <VoiceCommandProvider>
        <AppLayout />
      </VoiceCommandProvider>
    </ReviewProvider>
  );
}
