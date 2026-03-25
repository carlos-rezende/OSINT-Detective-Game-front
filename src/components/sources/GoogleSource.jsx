import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function GoogleSource({ caseData }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const addClue = useGameStore((s) => s.addClue);
  const addToast = useGameStore((s) => s.addToast);
  const setDiscoveredClue = useGameStore((s) => s.setDiscoveredClue);
  const checkUnlocks = useGameStore((s) => s.checkUnlocks);

  const searchConfig = caseData.sources?.find((s) => s.id === 'google')
    ?.searchConfig;
  if (!searchConfig) return null;

  const handleSearch = () => {
    const q = query.trim().toLowerCase();
    const triggered = searchConfig.triggerTerms.some((t) => q.includes(t));
    if (!triggered) {
      setResults([]);
      return;
    }

    const filtered = searchConfig.results.filter((r) => r);
    setResults(filtered);

    // Discover username from relevant results (Instagram or GitHub)
    const instagramResult = filtered.find((r) => r.relevant && r.url?.includes('instagram'));
    const githubResult = filtered.find((r) => r.relevant && r.url?.includes('github'));
    const usernameSource = instagramResult || githubResult;
    if (usernameSource) {
      const usernameMatch = usernameSource.url?.match(
        /(?:instagram\.com\/|github\.com\/)([^\/\?]+)/
      );
      if (usernameMatch) {
        setDiscoveredClue('username', usernameMatch[1]);
        addClue({
          id: `username-${caseData.id}`,
          type: 'username',
          source: 'Google',
          value: usernameMatch[1],
          snippet: usernameSource.snippet
        });
        addToast('✔ Username identificado', 'clue');
      }
    }

    const emailResult = filtered.find(
      (r) => r.relevant && (r.snippet?.match(/[\w.-]+@[\w.-]+\.\w+/) || r.url?.includes('techcorp'))
    );
    if (emailResult) {
      const emailMatch = emailResult.snippet?.match(/[\w.-]+@[\w.-]+\.\w+/);
      if (emailMatch) {
        setDiscoveredClue('email', emailMatch[0]);
        addClue({
          id: `email-${caseData.id}-g`,
          type: 'email',
          source: 'Google',
          value: emailMatch[0],
          snippet: emailResult.snippet
        });
        addToast('✔ Email encontrado', 'clue');
      }
    }

    checkUnlocks(caseData);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 bg-hacker-bg border-b border-hacker-border text-gray-500 text-xs font-mono">
        google.com
      </div>
      <div className="p-6 flex-1">
        <div className="text-2xl font-bold text-hacker-cyan mb-6">Google</div>
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Digite sua busca..."
            className="flex-1 px-4 py-3 bg-hacker-bg border border-hacker-border rounded text-gray-200 placeholder-gray-500 font-mono focus:border-hacker-cyan outline-none"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-hacker-green/20 border border-hacker-green text-hacker-green rounded hover:bg-hacker-green/30 transition font-semibold"
          >
            Buscar
          </button>
        </div>

        {results.length > 0 && (
          <div className="space-y-4">
            {results.map((r, i) => (
              <div
                key={i}
                className="p-4 border-b border-hacker-border hover:bg-hacker-card/50 transition"
              >
                <div className="text-xs text-hacker-green mb-1">{r.url}</div>
                <div className="text-hacker-cyan font-medium mb-1">{r.title}</div>
                <div className="text-gray-500 text-sm">{r.snippet}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
