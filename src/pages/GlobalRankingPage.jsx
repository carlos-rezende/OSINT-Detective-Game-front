import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function GlobalRankingPage() {
  const cases = useGameStore((s) => s.cases);
  const localLeaderboard = useGameStore((s) => s.localLeaderboard);
  const dailyLeaderboard = useGameStore((s) => s.dailyLeaderboard);
  const globalLeaderboard = useGameStore((s) => s.globalLeaderboard);
  const fetchCases = useGameStore((s) => s.fetchCases);
  const fetchGlobalRanking = useGameStore((s) => s.fetchGlobalRanking);
  const fetchedGlobalRanking = useGameStore((s) => s.fetchedGlobalRanking);
  const fetchedGlobalRankingError = useGameStore((s) => s.fetchedGlobalRankingError);

  useEffect(() => {
    fetchCases();
    fetchGlobalRanking();
  }, [fetchCases, fetchGlobalRanking]);

  const today = new Date().toISOString().slice(0, 10);
  const dailyScores = dailyLeaderboard[today] || [];

  const RankingTable = ({ entries, emptyMsg }) => (
    <>
      {entries.length === 0 ? (
        <p className="text-gray-500 text-sm py-4">{emptyMsg}</p>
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
            {entries.slice(0, 10).map((entry, i) => (
              <tr key={i} className="border-b border-hacker-border">
                <td className="py-3 text-hacker-cyan font-semibold">{i + 1}</td>
                <td className="py-3 text-gray-300">{entry.playerName}</td>
                <td className="py-3 text-hacker-green font-mono">{entry.score}</td>
                <td className="py-3 text-gray-500">
                  {Math.floor(entry.time / 60)}m {entry.time % 60}s
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-hacker-green mb-6">
        🏆 Ranking Global
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Top Global (API) */}
        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-green mb-4 flex items-center gap-2">
            🌐 Top 50 Global
          </h2>
          <RankingTable
            entries={fetchedGlobalRanking || []}
            emptyMsg={fetchedGlobalRankingError ? 'Erro ao carregar. Verifique se a API está rodando (porta 3001).' : 'Conecte ao servidor para ver o ranking global.'}
          />
        </div>

        {/* Ranking do Dia */}
        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-amber-400 mb-4 flex items-center gap-2">
            🔥 Caso do Dia
          </h2>
          <RankingTable
            entries={dailyScores}
            emptyMsg="Complete o caso do dia para aparecer aqui!"
          />
        </div>

        {/* Ranking por Caso */}
        <div className="md:col-span-3 bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">
            Por Caso
          </h2>
          {cases.length === 0 && <p className="text-gray-500 text-sm">Carregando casos...</p>}
          <div className="space-y-4">
            {cases.map((c) => {
              const scores = localLeaderboard[c.id] || globalLeaderboard[c.id] || [];
              return (
                <div key={c.id} className="border-b border-hacker-border last:border-0 pb-4 last:pb-0">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">{c.name}</h3>
                  <RankingTable
                    entries={scores}
                    emptyMsg="Nenhum score"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
