import { useState } from 'react';
import { usePlayerStore } from '../store/playerStore';

export function WelcomeModal() {
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState('🕵️');
  const setUsernameStore = usePlayerStore((s) => s.setUsername);
  const setAvatarStore = usePlayerStore((s) => s.setAvatar);
  const avatars = usePlayerStore((s) => s.AVATARS);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setUsernameStore(username.trim());
    setAvatarStore(avatar);
    localStorage.setItem('osint_player', username.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[110] flex items-center justify-center p-6">
      <div className="bg-hacker-card border-2 border-hacker-cyan rounded-lg p-8 max-w-md w-full">
        <h2 className="text-xl font-bold text-hacker-green mb-2">Bem-vindo ao OSINT Detective</h2>
        <p className="text-gray-500 text-sm mb-6">Escolha seu nome e avatar para começar.</p>
        <form onSubmit={handleSubmit}>
          <label className="block text-sm text-gray-400 mb-2">Nome do agente</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ex: AgenteSmith"
            maxLength={20}
            className="w-full px-4 py-3 bg-hacker-bg border border-hacker-border rounded text-gray-200 mb-4 focus:border-hacker-cyan outline-none"
            autoFocus
          />
          <label className="block text-sm text-gray-400 mb-2">Avatar</label>
          <div className="flex flex-wrap gap-2 mb-6">
            {avatars.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAvatar(a)}
                className={`w-10 h-10 rounded text-xl flex items-center justify-center transition ${
                  avatar === a ? 'ring-2 ring-hacker-cyan bg-hacker-cyan/20' : 'bg-hacker-bg border border-hacker-border hover:border-hacker-cyan/50'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={!username.trim()}
            className="w-full py-3 bg-hacker-green text-hacker-bg font-bold rounded hover:bg-hacker-green/90 transition disabled:opacity-50"
          >
            Começar
          </button>
        </form>
      </div>
    </div>
  );
}
