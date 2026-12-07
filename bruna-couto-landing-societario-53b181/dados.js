/* dados.js — TODOS os dados de contato e registro da landing ficam aqui, num lugar só.
   null = ainda não temos: a página mostra um <mark> amarelo "a confirmar" no lugar.
   Fonte dos preenchidos: site advbrunacouto.com.br (lido em 11/11/2026, prévia antiga) e a conversa de WhatsApp com a Bruna.
   Antes de publicar: confirmar tudo com ela (o site antigo pode estar desatualizado). */
window.DADOS = {
  nome: 'Bruna Couto',
  oab: null,                                   // ✍️ número da OAB/SP (não aparece em nenhum material)
  sociedade: null,                             // ✍️ registro da sociedade na OAB, se houver (ou apagar se ela atua como advogada individual)
  whatsapp: '5519989902329',                   // confirmar: é o número da conversa com a Bruna e o do site antigo
  telefone: '(19) 98990-2329',
  email: 'contato@advbrunacouto.com.br',       // confirmar: do site antigo
  endereco: 'Rua Tuiuti, 504, Centro',         // confirmar: do site antigo
  cidade: 'Indaiatuba/SP, 13339-010',
  horario: 'Segunda a sexta, das 9h às 17h',   // confirmar: do site antigo
  instagram: '@brunacouto.adv',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Rua+Tuiuti+504+Indaiatuba+SP',
  mensagemWhats: 'Olá, Dra. Bruna. Gostaria de conversar sobre a minha empresa.'
};

(() => {
  const D = window.DADOS;
  const rotulo = { oab: 'nº a confirmar', sociedade: 'registro da sociedade a confirmar' };
  document.querySelectorAll('[data-dado]').forEach(el => {
    const k = el.dataset.dado, v = D[k];
    if (v) el.textContent = (el.dataset.prefixo || '') + v;
    else el.innerHTML = `<mark>✍️ ${rotulo[k] || k + ' a confirmar'}</mark>`;
  });
  const zap = 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(D.mensagemWhats);
  const links = { whatsapp: zap, telefone: 'tel:+' + D.whatsapp, email: 'mailto:' + D.email, mapa: D.mapa,
                  instagram: 'https://instagram.com/' + D.instagram.replace('@', '') };
  document.querySelectorAll('[data-link]').forEach(a => {
    a.href = links[a.dataset.link];
    if (/^https?:/.test(a.href)) { a.target = '_blank'; a.rel = 'noopener'; }
  });
})();
