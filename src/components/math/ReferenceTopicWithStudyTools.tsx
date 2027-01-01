import React, { useEffect, useState } from 'react';
import { useReview, type ScreenType } from '../../context/ReviewContext';
import type { AlgebraReferenceTopicContent } from '../../data/algebraReferenceContent';
import { ReferenceInformedTopicScreen } from './ReferenceInformedTopicScreen';

interface CatalogModule {
  id: string;
  name: string;
}

export interface StudyToolsProps {
  catalogModule: CatalogModule | null;
  onReturnToLessons: () => void;
}

interface Props {
  content: AlgebraReferenceTopicContent;
  iconLabel: string;
  screen: ScreenType;
  Tools: React.ComponentType<StudyToolsProps>;
}

export function ReferenceTopicWithStudyTools({ content, iconLabel, screen, Tools }: Props) {
  const [showTools, setShowTools] = useState(false);
  const [catalogModule, setCatalogModule] = useState<CatalogModule | null>(null);
  const { topicLaunchIntent, navigateToReferenceTopic } = useReview();
  const topicId = content.canonicalTopicId;
  const launch = topicLaunchIntent?.topicId === topicId ? topicLaunchIntent : null;
  useEffect(() => {
    if (!launch) return;
    const { source, catalogModuleId, catalogModuleName } = launch;
    setCatalogModule(source === 'catalog' && catalogModuleId && catalogModuleName
      ? { id: catalogModuleId, name: catalogModuleName }
      : null);
    setShowTools(false);
  }, [launch]);

  const returnToLessons = () => {
    setShowTools(false);
    if (catalogModule) {
      navigateToReferenceTopic(screen, {
        topicId, view: 'learn', source: 'catalog',
        catalogModuleId: catalogModule.id, catalogModuleName: catalogModule.name,
      });
    }
  };

  return showTools && !launch
    ? <Tools catalogModule={catalogModule} onReturnToLessons={returnToLessons} />
    : <ReferenceInformedTopicScreen
      content={content}
      iconLabel={iconLabel}
      topicAction={
        <button type="button" onClick={() => setShowTools(true)}
          className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Study tools
        </button>
      }
    />;
}

