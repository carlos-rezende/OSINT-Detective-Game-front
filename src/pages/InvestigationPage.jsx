import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { SourceMenu } from '../components/SourceMenu';
import { CluePanel } from '../components/CluePanel';
import { AnswerPanel } from '../components/AnswerPanel';
import { HintPanel } from '../components/HintPanel';
import { GoogleSource } from '../components/sources/GoogleSource';
import { InstagramSource } from '../components/sources/InstagramSource';
import { GitHubSource } from '../components/sources/GitHubSource';
import { LeakDBSource } from '../components/sources/LeakDBSource';

const SOURCE_COMPONENTS = {
  google: GoogleSource,
  instagram: InstagramSource,
  github: GitHubSource,
  leakdb: LeakDBSource
};

export function InvestigationPage() {
  const currentCase = useGameStore((s) => s.currentCase);
  const unlockedSources = useGameStore((s) => s.unlockedSources);

  const firstUnlocked = currentCase?.sources?.find((s) =>
    unlockedSources.includes(s.id)
  );
  const [activeSource, setActiveSource] = useState(firstUnlocked?.id || 'google');

  if (!currentCase) return null;

  const SourceComponent = SOURCE_COMPONENTS[activeSource];
  const visitedCount = currentCase.sources?.filter((s) =>
    unlockedSources.includes(s.id)
  ).length;
  const totalCount = currentCase.sources?.length || 0;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-4 mb-4">
        <span className="text-gray-500 text-sm">
          Caso: <span className="text-gray-200">{currentCase.name}</span>
        </span>
        <div className="flex-1 max-w-xs">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Fontes desbloqueadas</span>
            <span>
              {visitedCount}/{totalCount}
            </span>
          </div>
          <div className="h-1.5 bg-hacker-bg rounded overflow-hidden">
            <div
              className="h-full bg-hacker-green transition-all duration-500"
              style={{
                width: `${(visitedCount / totalCount) * 100}%`
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        <aside className="col-span-3 flex flex-col gap-4">
          <SourceMenu activeSource={activeSource} onSelect={setActiveSource} />
        </aside>

        <main className="col-span-6">
          <div className="h-full bg-hacker-card border border-hacker-border rounded-lg overflow-hidden">
            {SourceComponent && (
              <SourceComponent caseData={currentCase} />
            )}
          </div>
        </main>

        <aside className="col-span-3 flex flex-col gap-4 overflow-auto">
          <CluePanel />
          <HintPanel />
          <AnswerPanel />
        </aside>
      </div>
    </div>
  );
}
