import React, { useMemo, useState } from 'react';
import { ArrowRight, Atom, BookOpenText, Calculator, Cpu, Search, Radio, X } from 'lucide-react';
import { useReview, type ScreenType } from '../../context/ReviewContext';

type SubjectEntry = {
  id: ScreenType;
  title: string;
  subtitle: string;
  shortName: string;
  Icon: typeof Calculator;
  tone: string;
};

const boardSubjects: ReadonlyArray<SubjectEntry> = [
  { id: 'mathematics', title: 'Mathematics', shortName: 'Mathematics', subtitle: 'Core math, calculus, geometry and statistics', Icon: Calculator, tone: 'math' },
  { id: 'geas', title: 'General Engineering & Applied Sciences', shortName: 'GEAS', subtitle: 'Engineering and applied sciences', Icon: Atom, tone: 'geas' },
  { id: 'electronics', title: 'Electronics Engineering', shortName: 'Electronics', subtitle: 'Devices, circuits and related topics', Icon: Cpu, tone: 'electronics' },
  { id: 'est', title: 'Electronics Systems & Technologies', shortName: 'EST', subtitle: 'Communications, signals and systems', Icon: Radio, tone: 'est' },
];

// These are existing subject screens, not promises of content or independent certification.
const mathShortcuts: ReadonlyArray<{ id: ScreenType; title: string; subtitle: string }> = [
  { id: 'algebra', title: 'Algebra', subtitle: 'Foundations & equations' },
  { id: 'trigonometry', title: 'Trigonometry', subtitle: 'Identities & triangles' },
  { id: 'geometry', title: 'Geometry', subtitle: 'Plane, analytic & solids' },
  { id: 'differential-calculus', title: 'Differential Calculus', subtitle: '45 draft lessons · derivatives and applications' },
  { id: 'integral-calculus', title: 'Integral Calculus', subtitle: '45 draft lessons · integration and applications' },
  { id: 'differential-equations', title: 'Differential Equations', subtitle: '54 draft lessons · ODEs and Laplace methods' },
  { id: 'advanced-engineering-math', title: 'Advanced Engineering Mathematics', subtitle: '49 draft lessons · numerical and Fourier methods' },
  { id: 'probability-statistics', title: 'Probability & Statistics', subtitle: 'Lessons and developmental practice' },
  { id: 'electromagnetic-math', title: 'Electromagnetic Mathematics', subtitle: 'Vectors, field derivatives and integral theorems' },
  { id: 'signal-processing-math', title: 'Signal Processing Mathematics', subtitle: 'Z-transforms, convolution and correlation' },
  { id: 'control-systems-math', title: 'Control Systems Mathematics', subtitle: 'Poles and zeros, transient response and feedback' },
];

export const MobileSubjectsScreen: React.FC<{ onSearchLessons: (query: string) => void }> = ({ onSearchLessons }) => {
  const { setCurrentScreen, setSelectedMathModuleId } = useReview();
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLocaleLowerCase();
  const filteredSubjects = useMemo(() => boardSubjects.filter((subject) =>
    `${subject.title} ${subject.shortName} ${subject.subtitle}`.toLocaleLowerCase().includes(normalized)
  ), [normalized]);
  const filteredMath = useMemo(() => mathShortcuts.filter((topic) =>
    `${topic.title} ${topic.subtitle}`.toLocaleLowerCase().includes(normalized)
  ), [normalized]);

  const openSubject = (screen: ScreenType) => {
    if (screen === 'mathematics') setSelectedMathModuleId('foundation');
    setCurrentScreen(screen); // All navigation uses the existing assessment/focus gate.
  };

  return (
    <section className="mobile-subjects mx-auto w-full max-w-5xl px-4 pb-8 pt-5 sm:px-6 sm:py-8" aria-labelledby="mobile-subject-title">
      <header className="mobile-subjects-heading">
        <div className="mobile-subjects-eyebrow"><BookOpenText size={14} aria-hidden="true" /> Study library</div>
        <h1 id="mobile-subject-title" className="text-[1.65rem] font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">Find your next topic</h1>
        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Choose a board subject or jump straight to a mathematics module.</p>
      </header>

      <div className="mobile-subject-search mt-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <label className="sr-only" htmlFor="mobile-subject-search-input">Filter subjects and modules</label>
        <input id="mobile-subject-search-input" type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Filter subjects and modules" className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base text-slate-950 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-blue-900" />
        {query && <button type="button" aria-label="Clear subject search" onClick={() => setQuery('')} className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={18}/></button>}
      </div>
      <button type="button" onClick={() => onSearchLessons(query.trim())}
        className="mt-1 min-h-11 rounded-lg px-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-blue-300 dark:hover:bg-slate-800">
        Search topics and lessons
      </button>

      {filteredSubjects.length > 0 && <section className="mt-6" aria-labelledby="board-subjects-label">
        <div className="mb-3 flex items-center justify-between gap-2"><h2 id="board-subjects-label" className="text-sm font-extrabold text-slate-900 dark:text-white">Board subjects</h2><span className="text-xs font-medium text-slate-500 dark:text-slate-400">4 main areas</span></div>
        <div className="mobile-subject-grid grid grid-cols-2 gap-3 sm:grid-cols-2">
          {filteredSubjects.map(({id,title,shortName,subtitle,Icon,tone}) => (
            <button key={id} type="button" onClick={() => openSubject(id)} aria-label={`Open ${title}`}
              className={`mobile-subject-card mobile-subject-card--${tone} group flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900`}>
              <span className="mobile-subject-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"><Icon aria-hidden="true" className="h-6 w-6" /></span>
              <span className="flex w-full min-w-0 flex-1 flex-col"><strong className="text-[15px] font-extrabold leading-5 text-slate-950 dark:text-slate-100">{shortName}</strong><span className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{subtitle}</span></span>
              <span className="mt-auto flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>}

      {filteredMath.length > 0 && <section className="mt-7" aria-labelledby="math-shortcuts-label">
        <div className="mb-3 flex items-center justify-between gap-2"><h2 id="math-shortcuts-label" className="text-sm font-extrabold text-slate-900 dark:text-white">Mathematics quick access</h2><span className="text-xs text-slate-500 dark:text-slate-400">Existing modules</span></div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {filteredMath.map(({id,title,subtitle},index) => (
            <button key={id} type="button" onClick={() => openSubject(id)}
              className={`mobile-subject-shortcut flex w-full min-h-16 items-center gap-3 px-4 py-3 text-left hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 ${index ? 'border-t border-slate-100 dark:border-slate-800' : ''}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-700 dark:bg-blue-950 dark:text-blue-200">{index + 1}</span>
              <span className="min-w-0 flex-1"><strong className="block text-sm font-bold text-slate-900 dark:text-white">{title}</strong><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{subtitle}</span></span>
              <ArrowRight size={18} className="shrink-0 text-slate-400" aria-hidden="true"/>
            </button>
          ))}
        </div>
      </section>}
      {!filteredSubjects.length && !filteredMath.length && <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900"><p role="status" className="font-bold text-slate-900 dark:text-slate-100">No matching subjects or modules</p><button type="button" onClick={() => setQuery('')} className="mt-3 min-h-12 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white">Clear search</button></div>}
      <p className="mt-6 text-xs leading-5 text-slate-500 dark:text-slate-400">Developmental material is for study only. Scored assessment eligibility remains controlled by the existing editorial and integrity rules.</p>
    </section>
  );
};
