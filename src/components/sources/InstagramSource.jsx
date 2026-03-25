import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';

export function InstagramSource({ caseData }) {
  const addToast = useGameStore((s) => s.addToast);
  const addClue = useGameStore((s) => s.addClue);
  const setDiscoveredClue = useGameStore((s) => s.setDiscoveredClue);
  const checkUnlocks = useGameStore((s) => s.checkUnlocks);

  const source = caseData.sources?.find((s) => s.id === 'instagram');
  if (!source?.data) return null;

  const { username, bio, avatar, posts } = source.data;

  useEffect(() => {
    const emailMatch = bio?.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      setDiscoveredClue('email', emailMatch[0]);
      addClue({
        id: `email-${caseData.id}-ig`,
        type: 'email',
        source: 'Instagram',
        value: emailMatch[0],
        snippet: bio
      });
      addToast('✔ Email encontrado na bio', 'clue');
      checkUnlocks(caseData);
    }
  }, []);

  // Location hints from posts
  const locationHints = posts
    .filter((p) => p.caption?.match(/#\w+|Rio|SP|Campinas|Florianópolis|RJ/gi))
    .map((p) => p.caption);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 bg-hacker-bg border-b border-hacker-border text-gray-500 text-xs font-mono">
        instagram.com
      </div>
      <div className="p-6 flex-1">
        <div className="flex gap-5 mb-6">
          <div className="w-20 h-20 rounded-full bg-hacker-card border border-hacker-border flex items-center justify-center text-4xl shrink-0">
            {avatar || '👤'}
          </div>
          <div>
            <div className="text-xl font-semibold text-gray-200">{username}</div>
            <div className="text-hacker-cyan mt-1">{bio}</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {posts.map((p) => (
            <div
              key={p.id}
              className="bg-hacker-card rounded overflow-hidden border border-hacker-border"
            >
              <div className="aspect-square bg-hacker-bg flex items-center justify-center text-3xl">
                📷
              </div>
              <div className="p-2 text-xs text-gray-500">{p.caption}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
