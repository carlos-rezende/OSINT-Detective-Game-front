import { useGameStore } from '../store/gameStore';
import { usePlayerStore } from '../store/playerStore';
import { STORY_CHAPTERS } from '../data/storyChapters';

const STORY_BONUS_XP = { ch1: 25, ch2: 35, ch3: 40, ch4: 45, ch5: 50, ch6: 75, ch7: 100 };

export function StoryModePage() {
  const setScreen = useGameStore((s) => s.setScreen);
  const setCurrentCase = useGameStore((s) => s.setCurrentCase);
  const fetchCases = useGameStore((s) => s.fetchCases);
  const cases = useGameStore((s) => s.cases);
  const startCase = useGameStore((s) => s.startCase);
  const addToast = useGameStore((s) => s.addToast);

  const storyProgress = usePlayerStore((s) => s.storyProgress) || {};
  const getStoryChapterStatus = usePlayerStore((s) => s.getStoryChapterStatus);
  const completeStoryChapter = usePlayerStore((s) => s.completeStoryChapter);
  const claimStoryBonus = usePlayerStore((s) => s.claimStoryBonus);
  const canStartChapter = usePlayerStore((s) => s.canStartChapter);
  const addXP = usePlayerStore((s) => s.addXP);

  const handleStartChapter = async (chapter) => {
    if (!canStartChapter(chapter.id, STORY_CHAPTERS)) return;
    const caseId = chapter.cases[0];
    let caseData = cases.find((c) => c.id === caseId);
    if (!caseData) {
      await fetchCases();
      caseData = useGameStore.getState().cases.find((c) => c.id === caseId);
    }
    if (caseData) {
      startCase({ ...caseData, _storyChapterId: chapter.id });
      setScreen('briefing');
    } else {
      addToast('Caso não encontrado. Carregue os casos primeiro.', 'error');
    }
  };

  const handleClaimBonus = (chapterId) => {
    const bonus = STORY_BONUS_XP[chapterId];
    if (!bonus || getStoryChapterStatus(chapterId).bonusClaimed) return;
    claimStoryBonus(chapterId);
    addXP(bonus);
    addToast(`📜 +${bonus} XP — Bônus do capítulo!`, 'success');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => { setScreen('home'); useGameStore.getState().setModule(null); }}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar
        </button>
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          📜 Modo História
        </h1>
        <p className="text-gray-500">
          Siga a narrativa completa. Complete os capítulos em ordem e ganhe bônus de XP.
        </p>
      </div>

      <div className="space-y-6">
        {STORY_CHAPTERS.map((chapter, i) => {
          const status = getStoryChapterStatus(chapter.id);
          const unlocked = canStartChapter(chapter.id, STORY_CHAPTERS);
          const bonusAvailable = status.completed && !status.bonusClaimed;

          return (
            <div
              key={chapter.id}
              className={`p-6 rounded-xl border-2 transition ${
                unlocked
                  ? 'border-hacker-border bg-hacker-card hover:border-hacker-green/50'
                  : 'border-hacker-border/50 bg-hacker-bg/50 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-hacker-cyan/20 text-hacker-cyan">
                      Cap. {i + 1}
                    </span>
                    {status.completed && (
                      <span className="text-xs px-2 py-0.5 rounded bg-hacker-green/20 text-hacker-green">
                        ✓ Completo
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-gray-200 mb-2">{chapter.title}</h2>
                  <p className="text-gray-500 text-sm mb-4">{chapter.narrative}</p>
                  <p className="text-xs text-amber-400 mb-3">{chapter.reward}</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleStartChapter(chapter)}
                      disabled={!unlocked}
                      className={`px-4 py-2 rounded font-semibold transition ${
                        unlocked
                          ? 'bg-hacker-green text-hacker-bg hover:bg-hacker-green/90'
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {status.completed ? 'Rejogar' : 'Iniciar'}
                    </button>
                    {bonusAvailable && (
                      <button
                        onClick={() => handleClaimBonus(chapter.id)}
                        className="px-4 py-2 rounded font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/50 hover:bg-amber-500/30 transition"
                      >
                        Reivindicar bônus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
