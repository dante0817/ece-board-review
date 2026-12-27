import React from 'react';
import { BookOpen, ChartNoAxesColumn, House, Menu, NotebookPen } from 'lucide-react';
import { useReview, type ScreenType } from '../../context/ReviewContext';

const tabs: ReadonlyArray<{ screen: ScreenType; label: string; Icon: typeof House }> = [
  { screen: 'today', label: 'Today', Icon: House },
  { screen: 'mobile-subjects', label: 'Subjects', Icon: BookOpen },
  { screen: 'practice', label: 'Practice', Icon: NotebookPen },
  { screen: 'progress', label: 'Progress', Icon: ChartNoAxesColumn },
];

// Child screens belong to Subjects. Never substitute routes or bypass the
// existing ReviewContext assessment/focus navigation gate.
const subjectScreens: ReadonlySet<ScreenType> = new Set<ScreenType>([
  'subjects', 'mobile-subjects', 'mathematics', 'algebra', 'trigonometry', 'geometry',
  'plane-geometry', 'analytic-geometry', 'solid-mensuration', 'probability-statistics',
  'differential-calculus', 'integral-calculus', 'differential-equations', 'advanced-engineering-math',
  'electromagnetic-math', 'signal-processing-math', 'control-systems-math',
  'real-numbers', 'rational-expressions', 'linear-equations', 'quadratic-equations',
  'functions', 'factoring', 'polynomials', 'exponents-radicals', 'inequalities',
  'absolute-value', 'rational-radical-equations', 'exponential-logarithmic',
  'systems-equations', 'complex-numbers', 'arithmetic-progressions',
  'geometric-progressions', 'binomial-theorem', 'matrices', 'partial-fractions',
  'word-problems', 'inverse-functions', 'polynomial-functions', 'rational-functions',
  'harmonic-progressions', 'order-of-operations', 'algebraic-terms',
  'ratios-proportions', 'scientific-notation', 'geas', 'electronics', 'est',
]);

interface Props { onOpenMenu: () => void; menuOpen: boolean }
export const MobileTabBar: React.FC<Props> = ({ onOpenMenu, menuOpen }) => {
  const { currentScreen, setCurrentScreen } = useReview();
  const tabActive = (screen: ScreenType) => screen === 'mobile-subjects'
    ? subjectScreens.has(currentScreen)
    : currentScreen === screen;
  const moreActive = menuOpen || (!subjectScreens.has(currentScreen) && !tabs.some(tab => tab.screen === currentScreen));
  return <nav className="mobile-tab-bar lg:hidden" aria-label="Primary mobile navigation">
    {tabs.map(({screen,label,Icon}) => <button type="button" key={screen}
      onClick={() => setCurrentScreen(screen)} aria-current={tabActive(screen) ? 'page' : undefined}
      className={`mobile-tab ${tabActive(screen) ? 'mobile-tab--active' : ''}`}>
      <Icon aria-hidden="true" className="mobile-tab-icon h-[21px] w-[21px]" strokeWidth={tabActive(screen) ? 2.5 : 2}/>
      <span>{label}</span>
    </button>)}
    <button type="button" onClick={onOpenMenu} aria-controls="app-sidebar" aria-expanded={menuOpen}
      aria-label="More navigation options"
      className={`mobile-tab ${moreActive ? 'mobile-tab--active' : ''}`}>
      <Menu aria-hidden="true" className="mobile-tab-icon h-[21px] w-[21px]" strokeWidth={moreActive ? 2.5 : 2}/><span>More</span>
    </button>
  </nav>;
};
