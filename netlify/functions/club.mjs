// NIPON CLUB · função do Netlify (endereço /api/club)
import { getStore } from '@netlify/blobs';
import { trata } from '../lib/club-logica.mjs';

export default async (req) => {
  const json = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let corpo;
  try { const t = await req.text(); if (t.length > 20000) return json({ ok: false }, 413); corpo = JSON.parse(t); } catch { return json({ ok: false, erro: 'Pedido inválido.' }, 400); }
  const blobs = getStore({ name: 'nipon-club', consistency: 'strong' });
  const store = { get: k => blobs.get(k, { type: 'json' }), set: (k, v) => blobs.setJSON(k, v) };
  try {
    const r = await trata(corpo, { store, segredoAdmin: process.env.ADMIN_SENHA || '' });
    return json(r.corpo, r.status);
  } catch (e) {
    console.error(e);
    return json({ ok: false, erro: 'Erro no servidor. Tente de novo.' }, 500);
  }
};

export const config = { path: '/api/club' };
