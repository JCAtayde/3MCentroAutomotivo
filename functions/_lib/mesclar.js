/**
 * Dois aparelhos na mesma OS (ou cliente, carro, lançamento): o servidor junta campo a campo.
 *
 * Cada linha tem uma versão (coluna versao), que o servidor aumenta a cada gravação. O aparelho manda
 * a linha como está nele, a versão que conhecia e a cópia de como a linha estava quando a recebeu (_base).
 *  - Ninguém gravou essa linha desde então: vale o que o aparelho mandou (como sempre foi).
 *  - Outro aparelho gravou no meio tempo: para cada campo,
 *      o aparelho não mexeu no campo                 → fica o que está no banco (a mudança do outro);
 *      só o aparelho mexeu (ou os dois iguais)       → vale o do aparelho;
 *      os dois mexeram, com valores diferentes       → fica o do banco (quem gravou primeiro) e é avisado.
 *
 * Antes, o aparelho regravava a linha inteira: o laudo que salva sozinho enquanto o mecânico digita
 * podia apagar o preço que a atendente tinha acabado de mudar.
 * Este arquivo não exporta onRequest, então não vira rota.
 */

const NAO_MESCLAR = new Set(['id', 'versao', 'criado', 'atualizado']);

const lerJson = (v) => { if (v == null || v === '') return null; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };

/** Forma de comparar: vazio, nulo, [] e {} são a mesma coisa; 10 e "10" também. */
export function chave(v, json) {
  if (json) v = lerJson(v);
  if (v === undefined || v === null || v === '') return '';
  if (Array.isArray(v)) return v.length ? JSON.stringify(v) : '';
  if (typeof v === 'object') return Object.keys(v).length ? JSON.stringify(v) : '';
  if (typeof v === 'number') return String(v);
  const s = String(v); const n = Number(s);
  return s.trim() !== '' && !Number.isNaN(n) && /^-?\d+(\.\d+)?$/.test(s.trim()) ? String(n) : s;
}

/**
 * Junta a linha do aparelho com a do banco.
 * banco: linha atual do banco (JSON em texto); meu: a que chegou; base: como estava no aparelho antes da mudança.
 * Devolve { linha, doServidor, conflitos }:
 *   linha       — o que gravar (listas como objetos);
 *   doServidor  — campos em que ficou o valor do banco (o aparelho precisa receber);
 *   conflitos   — [{ campo, mantido, descartado }] quando os dois mudaram o mesmo campo.
 */
export function mesclarLinha(banco, meu, base, cols, jsonCols = []) {
  const linha = { ...meu }, doServidor = {}, conflitos = [];
  for (const c of cols) {
    if (NAO_MESCLAR.has(c)) continue;
    const json = jsonCols.includes(c);
    const vb = json ? lerJson(banco[c]) : banco[c];
    const km = chave(meu[c], json), kb = chave(base ? base[c] : undefined, json), kd = chave(vb, json);
    if (km === kb) { // o aparelho não mexeu: fica o do banco
      if (kd !== km) { linha[c] = vb === undefined ? null : vb; doServidor[c] = linha[c]; }
      continue;
    }
    if (kd === kb || kd === km) continue; // só o aparelho mexeu (ou chegaram ao mesmo valor)
    conflitos.push({ campo: c, mantido: vb, descartado: meu[c] });
    linha[c] = vb === undefined ? null : vb; doServidor[c] = linha[c];
  }
  const at = Math.max(Number(meu.atualizado) || 0, Number(banco.atualizado) || 0);
  if (at) linha.atualizado = at;
  return { linha, doServidor, conflitos };
}

/**
 * Decide, para uma gravação vinda do aparelho, se precisa juntar.
 * Sem _base ou sem versão (aparelho com a versão antiga do sistema), ou ninguém gravou no meio tempo: vale o que veio.
 */
export function precisaMesclar(banco, meu) {
  if (!banco || !meu || !meu._base) return false;
  const vb = Number(banco.versao) || 0, vm = Number(meu.versao) || 0;
  return vb > vm;
}
