import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function LeakDBSource({ caseData }) {
  const [search, setSearch] = useState('');
  const addClue = useGameStore((s) => s.addClue);
  const addToast = useGameStore((s) => s.addToast);

  const source = caseData.sources?.find((s) => s.id === 'leakdb');
  if (!source?.data) return null;

  const entries = source.data.entries || [];
  const filtered = search.trim()
    ? entries.filter((e) =>
        e.email?.toLowerCase().includes(search.toLowerCase())
      )
    : entries;

  const handleView = (entry) => {
    addClue({
      id: `leak-${caseData.id}-${entry.email}`,
      type: 'leak',
      source: 'LeakDB',
      value: `${entry.email} / ${entry.password || ''} / ${entry.phone || ''}`,
      valid: entry.valid,
      snippet: `Fonte: ${entry.source}`
    });
    addToast('📌 Dados vazados catalogados', 'info');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 bg-hacker-bg border-b border-hacker-border text-gray-500 text-xs font-mono">
        leakdb.dark.web
      </div>
      <div className="p-6 flex-1 overflow-auto">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por email..."
          className="w-full px-4 py-3 bg-hacker-bg border border-hacker-border rounded text-gray-200 mb-4 focus:border-hacker-cyan outline-none"
        />
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 text-xs border-b border-hacker-border">
              <th className="py-3">Email</th>
              <th className="py-3">Senha/Telefone</th>
              <th className="py-3">Fonte</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, i) => (
              <tr
                key={i}
                onClick={() => handleView(e)}
                className="border-b border-hacker-border hover:bg-hacker-card cursor-pointer"
              >
                <td className="py-3 text-gray-300">{e.email}</td>
                <td className="py-3 text-hacker-green font-mono">
                  {e.password || e.phone}
                </td>
                <td className="py-3 text-gray-500">{e.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center text-gray-500 py-8">Nenhum resultado</div>
        )}
      </div>
    </div>
  );
}
