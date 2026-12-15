// NIPON CLUB · lógica do motor (independente do alojamento).
// Membros com contrato semestral, 2 sessões fixas de 30 min por semana.
// Sessão a que o membro não vem perde-se (não há reposição).
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const CHAVE = 'membros';
const MAX_FALHAS_PIN = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;
export const DIAS = ['', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

// ---------- datas (sempre em hora de Lisboa, formato AAAA-MM-DD) ----------
export function hojeLisboa(agora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}
const partes = s => s.split('-').map(Number);
const fmt = d => d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
export const somaDias = (s, n) => { const [y, m, d] = partes(s); return fmt(new Date(Date.UTC(y, m - 1, d + n))); };
export const diaSemana = s => { const [y, m, d] = partes(s); const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return w === 0 ? 7 : w; }; // 1=Seg … 7=Dom
export function fimContrato(inicio) { const [y, m, d] = partes(inicio); const ult = new Date(Date.UTC(y, m - 1 + 7, 0)).getUTCDate(); return somaDias(fmt(new Date(Date.UTC(y, m - 1 + 6, Math.min(d, ult)))), -1); }
export const inicioSemana = s => somaDias(s, 1 - diaSemana(s));
const valida = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && fmt(new Date(Date.UTC(...partes(s).map((v, i) => i === 1 ? v - 1 : v)))) === s;

// Datas de sessão previstas de um membro entre duas datas (inclusive), dentro do contrato.
export function sessoesPrevistas(m, de, ate) {
  const a = de < m.inicio ? m.inicio : de, b = ate > m.fim ? m.fim : ate, out = [];
  if (a > b) return out;
  const dias = new Set(m.horarios.map(h => h.dia));
  for (let d = a; d <= b; d = somaDias(d, 1)) if (dias.has(diaSemana(d))) out.push(d);
  return out;
}
const horaDe = (m, data) => (m.horarios.find(h => h.dia === diaSemana(data)) || {}).hora || '';

// ---------- segurança ----------
const hash = (pin, sal) => createHash('sha256').update(sal + ':' + pin).digest('hex');
function igual(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); }
export const normTel = t => { let d = String(t || '').replace(/\D/g, ''); if (d.length === 9) d = '351' + d; return d; };
const novoId = () => randomBytes(6).toString('hex');
const novoPin = () => String(randomInt(0, 1000000)).padStart(6, '0');
const texto = (v, max = 120) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

// ---------- resumo de um membro (o que a app e o painel mostram) ----------
export function resumo(m, hoje) {
  const semana = inicioSemana(hoje);
  const sem = sessoesPrevistas(m, semana, somaDias(semana, 6)).map(d => ({ data: d, hora: horaDe(m, d), estado: m.presencas[d] || (d < hoje ? 'por-marcar' : d === hoje ? 'hoje' : 'futura') }));
  const mesIni = hoje.slice(0, 8) + '01';
  const [y, mo] = partes(hoje); const mesFim = fmt(new Date(Date.UTC(y, mo, 0)));
  const mes = sessoesPrevistas(m, mesIni, mesFim);
  const passadas = sessoesPrevistas(m, m.inicio, somaDias(hoje, -1));
  const veio = passadas.filter(d => m.presencas[d] === 'veio').length + (m.presencas[hoje] === 'veio' ? 1 : 0);
  const faltou = passadas.filter(d => m.presencas[d] === 'faltou').length + (m.presencas[hoje] === 'faltou' ? 1 : 0);
  // semanas seguidas completas (todas as sessões previstas com "veio"), a contar da última semana terminada
  let seguidas = 0;
  for (let s = somaDias(semana, -7); s >= inicioSemana(m.inicio); s = somaDias(s, -7)) {
    const ds = sessoesPrevistas(m, s, somaDias(s, 6));
    if (!ds.length) break;
    if (ds.every(d => m.presencas[d] === 'veio')) seguidas++; else break;
  }
  if (sem.length && sem.every(x => x.estado === 'veio')) seguidas++;
  const proximas = sessoesPrevistas(m, hoje, somaDias(hoje, 21)).filter(d => !(d === hoje && m.presencas[d])).slice(0, 4).map(d => ({ data: d, hora: horaDe(m, d) }));
  const totalContrato = sessoesPrevistas(m, m.inicio, m.fim).length;
  const [yi, mi, di] = partes(m.inicio);
  let mesContrato = (y - yi) * 12 + (mo - mi) + (partes(hoje)[2] >= di ? 1 : 0);
  mesContrato = Math.min(6, Math.max(1, mesContrato));
  const diasParaFim = Math.round((Date.UTC(...partes(m.fim).map((v, i) => i === 1 ? v - 1 : v)) - Date.UTC(...partes(hoje).map((v, i) => i === 1 ? v - 1 : v))) / 864e5);
  return {
    id: m.id, nome: m.nome, tel: m.tel, inicio: m.inicio, fim: m.fim, ativo: m.ativo,
    horarios: m.horarios.map(h => ({ dia: h.dia, nomeDia: DIAS[h.dia], hora: h.hora })),
    mesContrato, diasParaFim,
    semana: sem,
    mes: { previstas: mes.length, feitas: mes.filter(d => m.presencas[d] === 'veio').length },
    contrato: { previstas: totalContrato, feitas: veio, faltas: faltou, assiduidade: veio + faltou ? Math.round(veio / (veio + faltou) * 100) : null },
    semanasSeguidas: seguidas,
    proximas,
    porMarcar: passadas.filter(d => !m.presencas[d]).slice(-10),
    ultimas: sessoesPrevistas(m, somaDias(hoje, -27), hoje).reverse().map(d => ({ data: d, hora: horaDe(m, d), estado: m.presencas[d] || '' }))
  };
}

// ---------- pedidos ----------
// store: { get(chave) -> objeto|null, set(chave, objeto) }
// segredoAdmin: palavra-passe da receção (variável de ambiente ADMIN_SENHA)
export async function trata(corpo, { store, segredoAdmin, agora = new Date() }) {
  const hoje = hojeLisboa(agora);
  const lista = (await store.get(CHAVE)) || [];
  const guarda = () => store.set(CHAVE, lista);
  const acao = corpo?.acao;

  // --- membro: entrar com telemóvel + PIN ---
  if (acao === 'membro') {
    const tel = normTel(corpo.tel), m = lista.find(x => x.tel === tel && x.ativo);
    if (!m) return { status: 401, corpo: { ok: false, erro: 'Telemóvel ou PIN errado.' } };
    if (m.bloqueadoAte && m.bloqueadoAte > agora.getTime()) return { status: 429, corpo: { ok: false, erro: 'Demasiadas tentativas. Tente daqui a 15 minutos ou fale com a receção.' } };
    if (!igual(hash(String(corpo.pin || ''), m.sal), m.pinHash)) {
      m.falhas = (m.falhas || 0) + 1;
      if (m.falhas >= MAX_FALHAS_PIN) { m.bloqueadoAte = agora.getTime() + BLOQUEIO_MS; m.falhas = 0; }
      await guarda();
      return { status: 401, corpo: { ok: false, erro: 'Telemóvel ou PIN errado.' } };
    }
    if (m.falhas || m.bloqueadoAte) { m.falhas = 0; m.bloqueadoAte = 0; await guarda(); }
    return { status: 200, corpo: { ok: true, membro: resumo(m, hoje), hoje } };
  }

  // --- receção: tudo o resto exige a palavra-passe ---
  if (!segredoAdmin || segredoAdmin.length < 8) return { status: 503, corpo: { ok: false, erro: 'Defina a variável ADMIN_SENHA (8 caracteres ou mais) no Netlify.' } };
  if (!igual(String(corpo?.senha || ''), segredoAdmin)) return { status: 401, corpo: { ok: false, erro: 'Palavra-passe errada.' } };

  if (acao === 'listar') {
    const dataDia = valida(corpo.data) ? corpo.data : hoje;
    const ativos = lista.filter(m => m.ativo);
    const doDia = ativos.flatMap(m => sessoesPrevistas(m, dataDia, dataDia).map(d => ({ id: m.id, nome: m.nome, hora: horaDe(m, d), estado: m.presencas[d] || '' }))).sort((a, b) => a.hora.localeCompare(b.hora));
    return { status: 200, corpo: { ok: true, hoje, data: dataDia, doDia, membros: lista.map(m => resumo(m, hoje)) } };
  }

  if (acao === 'criar' || acao === 'editar') {
    const nome = texto(corpo.nome, 80), tel = normTel(corpo.tel);
    const horarios = (Array.isArray(corpo.horarios) ? corpo.horarios : []).map(h => ({ dia: Number(h.dia), hora: texto(h.hora, 5) })).filter(h => h.dia >= 1 && h.dia <= 6 && /^\d{2}:\d{2}$/.test(h.hora));
    if (nome.length < 2) return { status: 422, corpo: { ok: false, erro: 'Escreva o nome.' } };
    if (!/^\d{11,15}$/.test(tel)) return { status: 422, corpo: { ok: false, erro: 'Telemóvel inválido.' } };
    if (horarios.length !== 2 || horarios[0].dia === horarios[1].dia) return { status: 422, corpo: { ok: false, erro: 'Escolha 2 horários fixos em dias diferentes.' } };
    if (!valida(corpo.inicio)) return { status: 422, corpo: { ok: false, erro: 'Data de início inválida.' } };
    const outro = lista.find(m => m.tel === tel && m.ativo && m.id !== corpo.id);
    if (outro) return { status: 409, corpo: { ok: false, erro: 'Já existe um membro ativo com este telemóvel.' } };
    if (acao === 'editar') {
      const m = lista.find(x => x.id === corpo.id); if (!m) return { status: 404, corpo: { ok: false, erro: 'Membro não encontrado.' } };
      Object.assign(m, { nome, tel, horarios, inicio: corpo.inicio, fim: fimContrato(corpo.inicio), notas: texto(corpo.notas, 300) });
      await guarda(); return { status: 200, corpo: { ok: true, membro: resumo(m, hoje) } };
    }
    const pin = novoPin(), sal = randomBytes(8).toString('hex');
    const m = { id: novoId(), nome, tel, horarios, inicio: corpo.inicio, fim: fimContrato(corpo.inicio), pinHash: hash(pin, sal), sal, presencas: {}, ativo: true, notas: texto(corpo.notas, 300), criado: agora.toISOString() };
    lista.push(m); await guarda();
    return { status: 200, corpo: { ok: true, membro: resumo(m, hoje), pin } };
  }

  const m = lista.find(x => x.id === corpo?.id);
  if (!m) return { status: 404, corpo: { ok: false, erro: 'Membro não encontrado.' } };

  if (acao === 'presenca') {
    if (!valida(corpo.data)) return { status: 422, corpo: { ok: false, erro: 'Data inválida.' } };
    if (corpo.data > hoje) return { status: 422, corpo: { ok: false, erro: 'Não pode marcar sessões futuras.' } };
    if (!sessoesPrevistas(m, corpo.data, corpo.data).length) return { status: 422, corpo: { ok: false, erro: 'Esse dia não é um horário deste membro.' } };
    if (corpo.estado === 'veio' || corpo.estado === 'faltou') m.presencas[corpo.data] = corpo.estado;
    else delete m.presencas[corpo.data];
    await guarda(); return { status: 200, corpo: { ok: true, membro: resumo(m, hoje) } };
  }
  if (acao === 'novoPin') {
    const pin = novoPin(); m.sal = randomBytes(8).toString('hex'); m.pinHash = hash(pin, m.sal); m.falhas = 0; m.bloqueadoAte = 0;
    await guarda(); return { status: 200, corpo: { ok: true, pin, membro: resumo(m, hoje) } };
  }
  if (acao === 'ativo') { m.ativo = !!corpo.ativo; await guarda(); return { status: 200, corpo: { ok: true, membro: resumo(m, hoje) } }; }
  if (acao === 'apagar') { lista.splice(lista.indexOf(m), 1); await guarda(); return { status: 200, corpo: { ok: true } }; }
  return { status: 400, corpo: { ok: false, erro: 'Pedido desconhecido.' } };
}
