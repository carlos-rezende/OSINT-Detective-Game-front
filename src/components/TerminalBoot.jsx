import { useState, useEffect } from 'react';

const LINES = [
  '[BOOT] OSINT LAB v2.0',
  '[SYS] Inicializando módulos...',
  '[SYS] Carregando fontes abertas...',
  '[SYS] Conectando ao Phishing Simulator...',
  '[SYS] ✓ Módulos prontos',
  '[SYS] Bem-vindo, agente.'
];

export function TerminalBoot({ onComplete }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (lineIndex >= LINES.length) {
      const t = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 400);
      return () => clearTimeout(t);
    }
    const delay = lineIndex === 0 ? 300 : lineIndex < LINES.length - 1 ? 180 + Math.random() * 100 : 250;
    const t = setTimeout(() => setLineIndex((i) => i + 1), delay);
    return () => clearTimeout(t);
  }, [lineIndex, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-hacker-bg flex items-center justify-center">
      <div className="font-mono text-sm text-hacker-green w-full max-w-md px-6">
        <div className="mb-2 text-hacker-cyan/80">OSINT LAB TERMINAL</div>
        <div className="space-y-1">
          {LINES.slice(0, lineIndex + 1).map((line, i) => (
            <div key={i} className="animate-[fadeIn_0.2s_ease]">
              {line}
              {i === lineIndex && lineIndex < LINES.length - 1 && (
                <span className="animate-pulse">_</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
