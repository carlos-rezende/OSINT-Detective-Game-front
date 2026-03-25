import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function RankingPage() {
  const cases = useGameStore((s) => s.cases);
  const localLeaderboard = useGameStore((s) => s.localLeaderboard);

  useEffect(() => {
    useGameStore.getState().fetchCases();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-hacker-green mb-6">
        🏆 Ranking Local
      </h1>
      <p className="text-gray-500 mb-8">
        Top scores por caso (armazenado localmente no navegador).
      </p>

      <div className="space-y-6">
        {cases.map((c) => {
          const scores = localLeaderboard[c.id] || [];
          return (
            <div
              key={c.id}
              className="bg-hacker-card border border-hacker-border rounded-lg p-6"
            >
              <h2 className="text-lg font-semibold text-gray-200 mb-4">
                {c.name}
              </h2>
              {scores.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  Nenhum score registrado. Complete o caso para aparecer aqui!
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b border-hacker-border">
                      <th className="py-3">#</th>
                      <th className="py-3">Jogador</th>
                      <th className="py-3">Score</th>
                      <th className="py-3">Tempo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scores.slice(0, 10).map((entry, i) => (
                      <tr
                        key={i}
                        className="border-b border-hacker-border last:border-0"
                      >
                        <td className="py-3 text-hacker-cyan font-semibold">
                          {i + 1}
                        </td>
                        <td className="py-3 text-gray-300">
                          {entry.playerName}
                        </td>
                        <td className="py-3 text-hacker-green font-mono">
                          {entry.score}
                        </td>
                        <td className="py-3 text-gray-500">
                          {Math.floor(entry.time / 60)}m {entry.time % 60}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
