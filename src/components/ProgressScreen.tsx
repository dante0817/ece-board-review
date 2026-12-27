import React from 'react';
import { useReview } from '../context/ReviewContext';
import { classifyEvidence } from '../domain/assessment/evidence';
import { Analytics } from './Analytics';
import { SubjectMasteryChart } from './SubjectMasteryChart';
import { SubjectMasteryMilestones } from './SubjectMasteryMilestones';
import { StudyIntensityHeatmap } from './StudyIntensityHeatmap';
import { FormulaMemorizationCard } from './algebra/FormulaMemorizationCard';
import { FeatureIcon } from './common/FeatureIcon';

export const ProgressScreen: React.FC = () => {
  const { allTopics, testRecords, setCurrentScreen } = useReview();
  const coveredTopics = allTopics.filter(topic => topic.initialCovered && topic.evidenceStatus !== 'legacy');
  const independentlyRated = allTopics.filter(topic => topic.evidenceStatus === 'verified' && (topic.mastery ?? 0) >= 4);
  const savedAttempts = testRecords.filter(record => record.provenance === 'automatic' && record.questions > 0);
  const latestAttempt = [...savedAttempts].sort((a, b) =>
    (b.startedAt ?? b.date).localeCompare(a.startedAt ?? a.date))[0];
  const latestCondition = latestAttempt && classifyEvidence(latestAttempt).replaceAll('-', ' ');

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 pb-16 sm:p-6 lg:p-8">
      <header className="border-b border-stone-200 pb-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900">
          <FeatureIcon name="progress" />
          Progress &amp; Readiness
        </h1>
      </header>

      <section className="rounded-xl border-2 border-stone-900 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="study-progress-title">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Study activity</p>
            <h2 id="study-progress-title" className="mt-0.5 text-2xl font-extrabold text-stone-900">
              {coveredTopics.length || latestAttempt ? 'Your recorded progress' : 'No study results yet'}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {latestAttempt
                ? 'Use your saved practice results to plan your next review.'
                : 'Study a topic or save a timed practice result to build your record.'}
            </p>
          </div>
          <button type="button" onClick={() => setCurrentScreen('readiness')}
            className="rounded-xl bg-stone-900 px-4 py-3 text-xs font-bold text-amber-400 hover:bg-stone-800">
            View board readiness criteria
          </button>
        </div>
        <dl className="grid gap-5 pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-semibold text-stone-700">Topics marked covered</dt>
            <dd className="mt-1">
              <span className="font-mono font-bold text-stone-900">{coveredTopics.length} of {allTopics.length}</span>
              <span className="mt-1 block text-xs text-stone-500">Coverage within the app library</span>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-700">Topics with independent evidence</dt>
            <dd className="mt-1">
              <span className="font-mono font-bold text-stone-900">{independentlyRated.length}</span>
              <span className="mt-1 block text-xs text-stone-500">Verified ratings at Level 4 or 5</span>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-700">Latest in-app test</dt>
            <dd className="mt-1">
              <span className="font-mono font-bold text-stone-900">
                {latestAttempt ? `${latestAttempt.scorePercent}% · ${latestAttempt.correct}/${latestAttempt.questions} correct` : 'No saved result'}
              </span>
              {latestAttempt && <span className="mt-1 block text-xs text-stone-500">{latestCondition} · {latestAttempt.date}</span>}
            </dd>
          </div>
        </dl>
      </section>

      <Analytics />
      <StudyIntensityHeatmap />
      <SubjectMasteryChart />
      <SubjectMasteryMilestones />
      <FormulaMemorizationCard />
    </div>
  );
};
