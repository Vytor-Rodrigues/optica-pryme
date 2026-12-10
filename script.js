/* =========================================================
   Óptica Pryme — comportamento da página
   ========================================================= */

/* ---------- DADOS DA LOJA: edite aqui ----------
   Enquanto um campo estiver vazio, a página esconde o que depende dele
   (mapa, "aberta agora") e os botões de contato levam para a seção Contato. */
const LOJA = {
  // WhatsApp com DDI + DDD, só dígitos (ex.: '5551999998888')
  whatsapp: '5551995438760',
  // Telefone para ligar, com DDI (ex.: '+555133334444'). Usado se não houver WhatsApp.
  telefone: '+5551995438760',
  // Endereço completo, usado no mapa e no link "Como chegar"
  mapa: 'Óptica Pryme, Rua dos Maias, 1970 - Rubem Berta, Porto Alegre - RS, 91170-200',
  // Horário por dia da semana (0 = domingo). Cada dia é uma lista de períodos [abre, fecha]
  // em horas decimais (9.5 = 9h30); null = fechado. Seg a sáb: 10h–12h e 13h–19h.
  horario: [
    null,                    // domingo
    [[10, 12], [13, 19]],    // segunda
    [[10, 12], [13, 19]],    // terça
    [[10, 12], [13, 19]],    // quarta
    [[10, 12], [13, 19]],    // quinta
    [[10, 12], [13, 19]],    // sexta
    [[10, 12], [13, 19]],    // sábado
  ],
};

/* ---------- PRODUTOS da coleção ----------
   tipo: 'grau' ou 'sol'. destaque: aparece na faixa escura do topo.
   Preços são exemplos: ajuste à vontade. */
const PRODUTOS = [
  { id: 'ebano',  nome: 'Ébano',  tipo: 'grau', material: 'Acetato preto · redondo', preco: 890, destaque: true,
    img: 'photo-1686165863154-b8f9d69add82', alt: 'Óculos de grau redondo de acetato preto' },
  { id: 'cobre',  nome: 'Cobre',  tipo: 'sol',  material: 'Metal · lente verde', preco: 1090, destaque: true,
    img: 'photo-1615854215399-02ca34f414cd', alt: 'Óculos de sol redondo de metal dourado com lente verde' },
  { id: 'ambar',  nome: 'Âmbar',  tipo: 'grau', material: 'Acetato e metal', preco: 990, destaque: true,
    img: 'photo-1760446031723-e03702a3386d', alt: 'Óculos de grau de acetato claro com detalhes dourados' },
  { id: 'grafite', nome: 'Grafite', tipo: 'grau', material: 'Acetato preto · gatinho', preco: 790,
    img: 'photo-1760446032123-f66e0c7a005b', alt: 'Óculos de grau gatinho de acetato preto sobre madeira' },
  { id: 'oliva',  nome: 'Oliva',  tipo: 'sol',  material: 'Metal · redondo', preco: 990,
    img: 'photo-1511499602539-b3f6b9b79014', alt: 'Óculos de sol redondo com aro fino e lente verde' },
  { id: 'dalia',  nome: 'Dália',  tipo: 'grau', material: 'Metal dourado', preco: 1190,
    img: 'photo-1760337871482-9dd93e75fa88', alt: 'Óculos de grau de metal dourado' },
  { id: 'salvia', nome: 'Sálvia', tipo: 'sol',  material: 'Acetato branco', preco: 790,
    img: 'photo-1552573773-9c204055fc0a', alt: 'Óculos de sol redondo de acetato branco' },
  { id: 'tamara', nome: 'Tâmara', tipo: 'sol',  material: 'Metal · ponte dupla', preco: 1150,
    img: 'photo-1749525694644-3d841c068361', alt: 'Óculos de sol redondo com ponte dupla e lente marrom' },
  { id: 'nanquim', nome: 'Nanquim', tipo: 'grau', material: 'Acetato espesso', preco: 850,
    img: 'photo-1768297087105-7514e844565f', alt: 'Óculos de grau de acetato preto espesso' },
];

const fmtPreco = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const temWhats = Boolean(LOJA.whatsapp);
const linkContato = (msg) => temWhats
  ? `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`
  : LOJA.telefone ? `tel:${LOJA.telefone}` : '#contato';
const iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.4h3C14.2 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>';

/* ---------- Favoritos (guardados no navegador) ---------- */
const CHAVE_FAVS = 'pryme-favoritos';
let favoritos = new Set(JSON.parse(localStorage.getItem(CHAVE_FAVS) || '[]'));

function salvarFavoritos() {
  localStorage.setItem(CHAVE_FAVS, JSON.stringify([...favoritos]));
  const n = favoritos.size;
  document.querySelectorAll('[data-favs-count]').forEach((el) => {
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  });
}

function sincronizarCoracoes() {
  document.querySelectorAll('.card-prod[data-id]').forEach((card) => {
    const btn = card.querySelector('.fav');
    if (btn) btn.setAttribute('aria-pressed', favoritos.has(card.dataset.id));
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav');
  if (!btn) return;
  const id = btn.closest('.card-prod').dataset.id;
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvarFavoritos();
  sincronizarCoracoes();
  if (filtroAtual === 'favs') renderGrade();
});

/* ---------- Cards ---------- */
const urlFoto = (p, w) => `https://images.unsplash.com/${p.img}?w=${w}&q=80&auto=format&fit=crop`;
const tipoNome = (p) => (p.tipo === 'sol' ? 'Solar' : 'Grau');

function cardDestaque(p) {
  return `
    <article class="card-prod" data-id="${p.id}">
      <header><span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 600)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)}</span><strong>${fmtPreco(p.preco)}</strong></footer>
    </article>`;
}

function cardGrade(p) {
  const acao = temWhats ? 'Consultar no WhatsApp' : LOJA.telefone ? 'Ligar e consultar disponibilidade' : 'Consultar disponibilidade na loja';
  const msg = `Olá! Tenho interesse no modelo ${p.nome} (${tipoNome(p)}). Ele está disponível na loja?`;
  return `
    <article class="card-prod" data-id="${p.id}">
      <header>
        <span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 800)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)} · ${p.material}</span><strong>${fmtPreco(p.preco)}</strong></footer>
      <a class="zap" href="${linkContato(msg)}"${temWhats ? ' target="_blank" rel="noopener"' : ''}>
        ${acao} <span aria-hidden="true">↗</span>
      </a>
    </article>`;
}

document.getElementById('destaques')
  .insertAdjacentHTML('afterbegin', PRODUTOS.filter((p) => p.destaque).slice(0, 3).map(cardDestaque).join(''));

/* ---------- Grade da coleção ---------- */
const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
let filtroAtual = 'todos';

function renderGrade() {
  const lista = PRODUTOS.filter((p) =>
    filtroAtual === 'todos' ? true :
    filtroAtual === 'favs' ? favoritos.has(p.id) :
    p.tipo === filtroAtual);
  grade.innerHTML = lista.map(cardGrade).join('');
  vazio.hidden = !(filtroAtual === 'favs' && lista.length === 0);
  sincronizarCoracoes();
}

function aplicarFiltro(f) {
  filtroAtual = f;
  document.querySelectorAll('[data-filtro]').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.filtro === f));
  renderGrade();
}

document.querySelectorAll('[data-filtro]').forEach((b) =>
  b.addEventListener('click', () => aplicarFiltro(b.dataset.filtro)));
document.querySelectorAll('[data-filtro-link]').forEach((a) =>
  a.addEventListener('click', () => aplicarFiltro(a.dataset.filtroLink)));
document.querySelector('.favs').addEventListener('click', () => { if (favoritos.size) aplicarFiltro('favs'); });

/* ---------- Links de contato e mapa ---------- */
document.querySelectorAll('[data-contato]').forEach((a) => {
  a.href = linkContato(a.dataset.contato);
  if (temWhats) { a.target = '_blank'; a.rel = 'noopener'; }
});
if (temWhats) {
  document.querySelectorAll('[data-contato-rotulo]').forEach((el) => { el.textContent = 'Fale no WhatsApp'; });
  document.querySelectorAll('[data-contato-rotulo-cta]').forEach((el) => { el.textContent = 'Falar no WhatsApp'; });
}
const comoChegar = document.getElementById('como-chegar');
if (LOJA.mapa) {
  comoChegar.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.mapa)}`;
  const mapa = document.querySelector('.mapa');
  mapa.querySelector('iframe').src = `https://www.google.com/maps?q=${encodeURIComponent(LOJA.mapa)}&output=embed`;
  mapa.hidden = false;
} else {
  comoChegar.hidden = true;
}

/* ---------- Aberto agora? (no horário de Porto Alegre) ---------- */
const fmtHora = (h) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
};

// Devolve { aberta, texto } para um dia da semana (0 = domingo) e uma hora decimal.
function calcularStatus(dia, agora) {
  const hoje = LOJA.horario[dia] || [];
  const periodo = hoje.find(([abre, fecha]) => agora >= abre && agora < fecha);
  if (periodo) return { aberta: true, texto: `Aberta agora · até as ${fmtHora(periodo[1])}` };

  // ainda abre hoje? (antes de abrir ou na pausa do almoço)
  const proximoHoje = hoje.find(([abre]) => abre > agora);
  if (proximoHoje) {
    const jaAbriu = hoje.some(([abre]) => abre <= agora);
    return {
      aberta: false,
      texto: jaAbriu
        ? `Pausa para almoço · reabre às ${fmtHora(proximoHoje[0])}`
        : `Fechada · abre hoje às ${fmtHora(proximoHoje[0])}`,
    };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const periodos = LOJA.horario[d];
    if (!periodos || !periodos.length) continue;
    const quando = i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d];
    return { aberta: false, texto: `Fechada · abre ${quando} às ${fmtHora(periodos[0][0])}` };
  }
  return { aberta: false, texto: 'Fechada' };
}

function statusLoja() {
  const el = document.querySelector('[data-aberto]');
  if (!el) return;
  if (!LOJA.horario.length) { el.closest('[data-status]').hidden = true; return; }
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const pega = (t) => partes.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
  const agora = Number(pega('hour')) + Number(pega('minute')) / 60;
  const { aberta, texto } = calcularStatus(dia, agora);
  el.classList.toggle('aberta', aberta);
  el.textContent = texto;
}
statusLoja();
setInterval(statusLoja, 60000);

/* ---------- Cabeçalho: fundo ao rolar + item ativo ---------- */
const topo = document.getElementById('topo');
const onScroll = () => topo.classList.toggle('rolado', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const linksMenu = [...document.querySelectorAll('.menu a')];
const secoes = linksMenu.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const obsMenu = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    linksMenu.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${en.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => obsMenu.observe(s));

/* ---------- Menu no celular ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const aberto = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !aberto);
  toggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menu.classList.toggle('aberto', !aberto);
});
menu.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
  }
});

/* ---------- Parallax leve na foto do topo ---------- */
const fotoHero = document.querySelector('.hero-foto');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let agendado = false;
function parallax() {
  agendado = false;
  if (semMovimento.matches) return;
  const y = Math.min(window.scrollY, 900);
  fotoHero.style.setProperty('--parallax', `${(y * 0.12).toFixed(1)}px`);
}
window.addEventListener('scroll', () => {
  if (!agendado) { agendado = true; requestAnimationFrame(parallax); }
}, { passive: true });

/* ---------- Revelar ao rolar ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); obsReveal.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => obsReveal.observe(el));

/* ---------- Início ---------- */
document.getElementById('ano').textContent = new Date().getFullYear();
renderGrade();
salvarFavoritos();
