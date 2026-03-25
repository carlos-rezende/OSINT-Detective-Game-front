import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function GitHubSource({ caseData }) {
  const [selectedRepo, setSelectedRepo] = useState(null);
  const addClue = useGameStore((s) => s.addClue);
  const addToast = useGameStore((s) => s.addToast);
  const setDiscoveredClue = useGameStore((s) => s.setDiscoveredClue);
  const checkUnlocks = useGameStore((s) => s.checkUnlocks);

  const source = caseData.sources?.find((s) => s.id === 'github');
  if (!source?.data) return null;

  const { username, repos, commitDiff, alternativeEmail } = source.data;

  const handleRepoClick = (repo) => {
    setSelectedRepo(repo);
    const emailMatch = commitDiff?.changes?.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      setDiscoveredClue('email', emailMatch[0]);
      addClue({
        id: `email-${caseData.id}-gh`,
        type: 'email',
        source: 'GitHub',
        value: emailMatch[0],
        snippet: `Commit em ${repo.name}: ${commitDiff.file}`
      });
      addToast('✔ Email no código', 'clue');
    }
    const apikeyMatch = commitDiff?.changes?.match(/(?:ends?|key)\s+(\w{8})/i);
    if (apikeyMatch) {
      setDiscoveredClue('apikey', apikeyMatch[1]);
      addClue({
        id: `apikey-${caseData.id}`,
        type: 'apikey',
        source: 'GitHub',
        value: apikeyMatch[1],
        snippet: `API key exposta em ${repo.name}`
      });
      addToast('✔ API key descoberta', 'clue');
    }
    checkUnlocks(caseData);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 bg-hacker-bg border-b border-hacker-border text-gray-500 text-xs font-mono">
        github.com
      </div>
      <div className="p-6 flex-1 overflow-auto">
        <div className="text-hacker-cyan mb-4">@{username}</div>
        {!selectedRepo ? (
          <div className="space-y-3">
            {repos.map((r) => (
              <div
                key={r.name}
                onClick={() => handleRepoClick(r)}
                className="p-4 bg-hacker-card border border-hacker-border rounded cursor-pointer hover:border-hacker-cyan transition"
              >
                <div className="text-hacker-green font-semibold">{r.name}</div>
                <div className="text-gray-500 text-sm">{r.desc}</div>
                <div className="text-hacker-cyan text-xs mt-2">
                  Último commit: {r.lastCommit}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center py-2 px-4 bg-hacker-bg rounded mb-4 text-sm">
              <span>{selectedRepo.name}</span>
              <span className="text-hacker-green">{commitDiff?.file}</span>
            </div>
            <pre className="p-4 bg-hacker-bg rounded text-sm overflow-auto font-mono text-gray-300 whitespace-pre-wrap">
              {commitDiff?.changes}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
