/**
 * Lixeira do /gestao: nada some de vez. Antes de excluir, o servidor guarda uma cópia de cada
 * linha (com quem excluiu e quando) na tabela lixeira; o administrador pode restaurar.
 * Excluir um cliente leva junto os carros e as OS dele: tudo vai para a lixeira no mesmo "grupo"
 * e volta junto.
 * Este arquivo não exporta onRequest, então não vira rota.
 */

export const SQL_TABELA_LIXEIRA = `CREATE TABLE IF NOT EXISTS lixeira (
  id TEXT PRIMARY KEY, tabela TEXT, registro_id TEXT, dados TEXT, grupo TEXT, rotulo TEXT,
  quem TEXT, quem_nome TEXT, quando INTEGER, restaurado_em INTEGER, restaurado_por TEXT)`;

// Ordem para restaurar: o dono antes do carro, o carro antes da OS.
const ORDEM = ['clientes', 'veiculos', 'ordens'];
export const ordemRestauracao = (linhas) => [...linhas].sort((a, b) => {
  const ia = ORDEM.indexOf(a.tabela), ib = ORDEM.indexOf(b.tabela);
  return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib);
});

const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');

/** Texto curto para mostrar o que foi excluído (a linha vem como está no banco). */
export function rotulo(tabela, r) {
  if (!r) return '';
  switch (tabela) {
    case 'clientes': return r.nome || 'Cliente';
    case 'veiculos': return [r.modelo, r.ano, r.placa].filter(Boolean).join(' ') || 'Veículo';
    case 'ordens': return ['OS', r.codigo, data(r.data)].filter(Boolean).join(' ');
    case 'caixa': return [r.tipo === 'saida' ? 'Saída' : 'Entrada', data(r.data), brl(r.valor), r.descricao].filter(Boolean).join(' · ');
    case 'usuarios': return 'Usuário ' + (r.nome || r.login || '');
    case 'mecanicos': return 'Funcionário ' + (r.nome || '');
    case 'regras': return 'Revisão ' + (r.nome || '');
    default: return r.nome || r.descricao || r.id;
  }
}

export const NOME_TABELA = { clientes: 'Cliente', veiculos: 'Veículo', ordens: 'OS', caixa: 'Lançamento de caixa', usuarios: 'Usuário',
  mecanicos: 'Funcionário', regras: 'Revisão', pecas: 'Peça', fornecedores: 'Fornecedor' };

/**
 * Monta as linhas da lixeira para um grupo de exclusão.
 * apagados: [{ tabela, linha }] exatamente como estavam no banco.
 */
export function linhasLixeira(apagados, quem, grupo, quando = Date.now()) {
  return apagados.map(({ tabela, linha }) => ({
    id: crypto.randomUUID(), tabela, registro_id: String(linha.id), dados: JSON.stringify(linha), grupo,
    rotulo: rotulo(tabela, linha).slice(0, 300), quem: (quem && quem.id) || '', quem_nome: (quem && quem.nome) || '', quando,
  }));
}
