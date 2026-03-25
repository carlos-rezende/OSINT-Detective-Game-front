import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { usePhishingStore } from "../../store/phishingStore";
import { useSessionStore } from "../../store/sessionStore";
import { usePlayerStore } from "../../store/playerStore";
import { processPhishingAttempt } from "./phishingSimulationEngine";
import { createInitialProfile } from "./targetProfileEngine";

export function PhishingMessagePage() {
  const discoveredData = useSessionStore((s) => s.discoveredData);
  const getPrimaryEmail = useSessionStore((s) => s.getPrimaryEmail);
  const getPrimaryUsername = useSessionStore((s) => s.getPrimaryUsername);
  const osintEmail = getPrimaryEmail?.() ?? (discoveredData?.emails?.[0]?.value ?? discoveredData?.emails?.[0]);
  const osintUsername = getPrimaryUsername?.() ?? (discoveredData?.usernames?.[0]?.value ?? discoveredData?.usernames?.[0]);
  const emailStr = typeof osintEmail === 'string' ? osintEmail : osintEmail?.value;
  const usernameStr = typeof osintUsername === 'string' ? osintUsername : osintUsername?.value;

  const [message, setMessage] = useState("");
  const [usedFromOSINT, setUsedFromOSINT] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const target = usePhishingStore((s) => s.target);
  const approach = usePhishingStore((s) => s.approach);
  const setResult = usePhishingStore((s) => s.setResult);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const insertOSINTData = (type) => {
    if (type === 'email' && emailStr) {
      setMessage((prev) => prev + (prev ? ' ' : '') + emailStr);
      setUsedFromOSINT(true);
    }
    if (type === 'username' && usernameStr) {
      setMessage((prev) => prev + (prev ? ' ' : '') + usernameStr);
      setUsedFromOSINT(true);
    }
  };

  const setTargetProfile = usePhishingStore((s) => s.setTargetProfile);
  const setOutcome = usePhishingStore((s) => s.setOutcome);
  const setTargetResponse = usePhishingStore((s) => s.setTargetResponse);
  const storeSetUsedFromOSINT = usePhishingStore((s) => s.setUsedFromOSINT);

  const sessionSeed = usePhishingStore((s) => s.sessionSeed);
  const memory = usePhishingStore((s) => s.memory) || [];
  const setMemory = usePhishingStore((s) => s.setMemory);
  const reputation = usePlayerStore((s) => s.getPhishingReputation?.()) ?? 50;
  const isRecovery = usePlayerStore((s) => s.getIsInRecoveryMode?.()) ?? false;

  const handleSubmit = () => {
    if (!target || !approach || !message.trim()) return;
    setIsSubmitting(true);
    const usedOSINT = usedFromOSINT || !!(emailStr && message.includes(emailStr)) || !!(usernameStr && message.includes(usernameStr));
    storeSetUsedFromOSINT(usedOSINT);
    const seed = sessionSeed ?? Date.now();
    const initialProfile = createInitialProfile(target);
    const sim = processPhishingAttempt(target, approach, message, {
      targetProfile: initialProfile,
      usedFromOSINT: usedOSINT,
      round: 1,
      memory,
      sessionSeed: seed,
      reputation,
      isRecovery
    });
    setMemory(sim.memory);
    setResult(sim.evaluation);
    setTargetProfile(sim.newProfile);
    setOutcome(sim.outcome);
    setTargetResponse(sim.targetResponse);
    setModule("phishing");
    setScreen("phishing-response");
    setIsSubmitting(false);
  };

  if (!target || !approach) {
    setScreen("phishing-target");
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => setScreen("phishing-approach")}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar
        </button>
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          Escreva a mensagem
        </h1>
        <p className="text-gray-500 mb-2">
          Alvo: <strong className="text-gray-300">{target.name}</strong> — Abordagem:{" "}
          <strong className="text-gray-300">{approach.name}</strong>
        </p>
        <p className="text-gray-500 text-sm">
          Crie uma mensagem de phishing convincente. Inclua urgência, CTA e
          contexto para melhor pontuação.
        </p>
      </div>

      {(emailStr || usernameStr) && (
        <div className="p-4 rounded-lg border border-hacker-green/40 bg-hacker-green/5 mb-4">
          <p className="text-xs text-hacker-green font-semibold mb-2">📋 Dados do OSINT disponíveis</p>
          <div className="flex flex-wrap gap-2">
            {emailStr && (
              <button
                type="button"
                onClick={() => insertOSINTData('email')}
                className="px-3 py-1.5 text-xs rounded bg-hacker-bg border border-hacker-green/50 text-hacker-green hover:bg-hacker-green/20 transition"
              >
                + Inserir {emailStr}
              </button>
            )}
            {usernameStr && (
              <button
                type="button"
                onClick={() => insertOSINTData('username')}
                className="px-3 py-1.5 text-xs rounded bg-hacker-bg border border-hacker-cyan/50 text-hacker-cyan hover:bg-hacker-cyan/20 transition"
              >
                + Inserir @{usernameStr}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-6 rounded-lg border border-hacker-border bg-hacker-card mb-6">
        <label className="block text-sm font-semibold text-hacker-cyan mb-3">
          Mensagem (ex: email ou SMS)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ex: Prezado(a), sua conta foi verificada como suspeita. Acesse o link abaixo em até 24h para evitar bloqueio..."
          className="w-full h-40 px-4 py-3 bg-hacker-bg border border-hacker-border rounded text-gray-200 placeholder-gray-600 focus:border-hacker-cyan/50 focus:outline-none resize-none"
          maxLength={1000}
        />
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-gray-500">{message.length}/1000</span>
          <span className="text-xs text-gray-500">
            Dicas: use urgência, CTA (clique/acesse) e contexto plausível
          </span>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!message.trim() || isSubmitting}
        className="w-full py-4 bg-hacker-green text-hacker-bg font-bold rounded-lg hover:bg-hacker-green/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Analisando..." : "Enviar e avaliar"}
      </button>
    </div>
  );
}
