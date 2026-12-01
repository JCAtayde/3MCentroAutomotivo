/**
 * Regra de senha do /gestao: pelo menos 8 caracteres e nada óbvio.
 * Vale para senha nova (cadastro, troca, senha definida pelo administrador). As senhas antigas
 * continuam entrando; quem entra com uma senha que não passaria aqui recebe a sugestão de trocar.
 * A tela (gestao/index.html) tem a mesma função para avisar antes de enviar; o teste confere que são iguais.
 * Este arquivo não exporta onRequest, então não vira rota.
 */

const OBVIAS = ['12345678', '123456789', '1234567890', '87654321', '11223344', '12341234', 'senha123', 'senha1234', 'senhasenha',
  'password', 'password1', 'qwerty123', 'qwertyui', 'abc12345', 'abcd1234', 'oficina1', 'oficina123', 'mudar123', 'trocar123', 'admin123', 'teste123'];

/** Devolve o motivo de a senha não servir, ou '' se serve. ctx: { login, nome } de quem vai usar. */
export function problemaSenha(senha, ctx = {}) {
  const s = String(senha || '');
  if (s.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
  const b = s.toLowerCase();
  if (/^(.)\1+$/.test(b)) return 'A senha não pode ser um caractere repetido.';
  if (OBVIAS.includes(b)) return 'Essa senha é fácil de adivinhar. Escolha outra.';
  if (/^\d+$/.test(b)) {
    const asc = '01234567890123456789', desc = '98765432109876543210';
    if (asc.includes(b) || desc.includes(b)) return 'A senha não pode ser uma sequência de números.';
  }
  const login = String(ctx.login || '').toLowerCase().trim();
  const nome = String(ctx.nome || '').toLowerCase().trim().split(/\s+/)[0] || '';
  for (const p of [login, nome]) {
    if (p.length >= 3 && (b === p || b.replace(/[\d\W_]+$/, '') === p)) return 'A senha não pode ser o seu login ou nome (nem com números no fim).';
  }
  return '';
}
