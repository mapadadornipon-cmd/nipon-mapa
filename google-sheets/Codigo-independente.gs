const FOLHA = '1z6217vDbt_kMSjXGz7GGocTkIy2WnV5plxwZ9zcIa5Y';
/**
 * NIPON MAPA · recebe os contactos do site e da app e grava-os nesta folha.
 * Abas: "Teste" (teste do mapa da dor) e "App" (entradas na app).
 * Envia um email de aviso ao dono da folha a cada contacto novo.
 */
const ABAS = {
  'teste-mapa-da-dor': { aba: 'Teste', campos: ['nome','tel','email','news','perfil','zonas','tempo','nivel','quando','tentou','objetivo','utm_source','utm_medium','utm_campaign','utm_content','pagina'] },
  'app-utilizadores':  { aba: 'App',   campos: ['nome','tel','email','novidades','consentimento','utm_source','utm_medium','utm_campaign'] }
};

function doPost(e) {
  const p = (e && e.parameter) || {};
  const cfg = ABAS[p['form-name']];
  if (!cfg || p['bot-field']) return resposta('ignorado');
  if (!p.nome || !p.tel) return resposta('incompleto');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const folha = SpreadsheetApp.openById(FOLHA).getSheetByName(cfg.aba);
    const linha = [new Date()].concat(cfg.campos.map(c => limpa(p[c])));
    folha.appendRow(linha);
  } finally {
    lock.releaseLock();
  }

  try {
    const ss = SpreadsheetApp.openById(FOLHA);
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'NIPON MAPA · novo contacto (' + cfg.aba + '): ' + limpa(p.nome),
      body: 'Nome: ' + limpa(p.nome) + '\nTelemóvel: ' + limpa(p.tel) + '\nEmail: ' + limpa(p.email) +
            (p.perfil ? '\nPerfil: ' + limpa(p.perfil) : '') +
            '\n\nVer na folha: ' + ss.getUrl()
    });
  } catch (x) {}

  return resposta('ok');
}

function doGet() { return resposta('NIPON MAPA: a folha está pronta a receber contactos.'); }

// Evita que um texto comece por = + - @ e seja lido como fórmula.
function limpa(v) {
  v = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function resposta(t) { return ContentService.createTextOutput(t); }
