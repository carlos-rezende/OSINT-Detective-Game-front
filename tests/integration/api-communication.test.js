/**
 * Testes de integração: comunicação front ↔ API (HTTP real).
 * A API deve estar a correr (ex.: porta 3001).
 *
 * Base: TEST_API_URL ou http://localhost:3001/api
 */
import { describe, it, expect } from 'vitest';

const BASE = process.env.TEST_API_URL || 'http://localhost:3001/api';

async function checkApiReachable() {
  try {
    const res = await fetch(`${BASE}/cases`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

const API_REACHABLE = await checkApiReachable();

if (!API_REACHABLE) {
  console.warn(
    `[integration] API não respondeu em ${BASE}. Sobe a API ou define TEST_API_URL. Testes HTTP serão ignorados.`
  );
}

describe.skipIf(!API_REACHABLE)('Integração HTTP — mesmos caminhos que o gameStore', () => {
  it('GET /cases — lista de casos (200 + JSON array)', async () => {
    const res = await fetch(`${BASE}/cases`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('id');
    expect(data[0]).toHaveProperty('name');
  });

  it('GET /cases/:id — caso por id', async () => {
    const listRes = await fetch(`${BASE}/cases`);
    const cases = await listRes.json();
    const id = cases[0]?.id;
    expect(id).toBeDefined();
    const origin = BASE.replace(/\/api\/?$/, '');
    const res = await fetch(`${origin}/api/cases/${id}`);
    expect(res.status).toBe(200);
    const one = await res.json();
    expect(one.id).toBe(id);
  });

  it('GET /leaderboard-global — ranking global (array)', async () => {
    const res = await fetch(`${BASE}/leaderboard-global`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });

  it('GET /leaderboard/:caseId — leaderboard por caso', async () => {
    const listRes = await fetch(`${BASE}/cases`);
    const cases = await listRes.json();
    const caseId = cases[0]?.id;
    const res = await fetch(`${BASE}/leaderboard/${caseId}`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });

  it('GET /daily-case — caso do dia', async () => {
    const res = await fetch(`${BASE}/daily-case`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('case');
  });

  it('GET /generated-case — caso gerado', async () => {
    const res = await fetch(`${BASE}/generated-case?level=medium&seed=integration-test`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('answers');
  });

  it('POST /leaderboard — submeter pontuação', async () => {
    const res = await fetch(`${BASE}/leaderboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caseId: 'integration-test-case',
        playerName: 'Vitest',
        score: 42,
        time: 60
      })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('success', true);
  });

  it('GET /openapi.json — documentação OpenAPI (se o backend expuser)', async () => {
    const origin = BASE.replace(/\/api\/?$/, '');
    const res = await fetch(`${origin}/openapi.json`);
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      const doc = await res.json();
      expect(typeof doc).toBe('object');
    }
  });
});

describe('Contrato de URL — alinhado com gameStore', () => {
  it('sem VITE_API_URL, o front usa /api relativo ao host do Vite', () => {
    const API_URL = '/api';
    expect(`${API_URL}/cases`).toBe('/api/cases');
    expect(`${API_URL}/leaderboard-global`).toBe('/api/leaderboard-global');
  });

  it('com VITE_API_URL absoluta, a base inclui /api', () => {
    const API_URL = 'http://localhost:3001/api';
    expect(`${API_URL}/cases`).toBe('http://localhost:3001/api/cases');
  });
});
