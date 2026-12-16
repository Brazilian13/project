let S = { itens: [], config: {}, user: null }, cat = 'Todos', busca = '', editando = {}, nickOk = '', relogio;
let carrinho = JSON.parse(localStorage.getItem('carrinho') || '{}');
const $ = s => document.querySelector(s);
const norm = t => String(t || '').trim().toLowerCase();
const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function el(tag, props = {}, ...filhos) {
const e = document.createElement(tag);
for (const [k, v] of Object.entries(props)) {
if (k === 'class') e.className = v;
else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
else if (k.startsWith('on')) e[k] = v;
else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
}
for (const f of filhos.flat()) if (f != null && f !== false) e.append(f.nodeType ? f : String(f));
return e;
}
function aviso(t) {
const a = $('#aviso');
a.textContent = t;
a.style.display = 'block';
setTimeout(() => a.style.display = 'none', 3500);
}
async function api(url, body, method = body ? 'POST' : 'GET') {
const r = await fetch('/api/' + url, {
method,
headers: { 'Content-Type': 'application/json' },
body: body && JSON.stringify(body)
});
const d = await r.json();
if (!r.ok) { aviso(d.erro); throw new Error(d.erro); }
return d;
}
function aplicarTema() {
const c = S.config || {}, r = document.documentElement.style;
if (c.cor_principal) r.setProperty('--azul', c.cor_principal);
if (c.cor_fundo) r.setProperty('--fundo', c.cor_fundo);
if (c.cor_card) r.setProperty('--card', c.cor_card);
if (c.largura_card) r.setProperty('--largura-card', c.largura_card + 'px');
if (c.altura_capa) r.setProperty('--altura-capa', c.altura_capa + 'px');
if (c.proporcao_foto) r.setProperty('--proporcao-foto', c.proporcao_foto);
if (c.largura_site) r.setProperty('--largura-site', c.largura_site + 'px');
}
setTimeout(() => document.querySelector('#carregando')?.remove(), 1300);
async function carregar() { S = await api('inicio'); aplicarTema(); render(); }
function topo() {
const n = Object.values(carrinho).reduce((a, b) => a + b, 0);
document.title = S.config.nome || 'Loja do RP';
const h = $('header');
h.replaceChildren(
el('a', { class: 'marca', href: '#' }, S.config.nome || 'Seu RP'),
el('a', { href: '#' }, 'Loja'),
el('a', { href: '#carrinho' }, 'Carrinho', n ? [' ', el('span', { class: 'bolinha' }, n)] : '')
);
if (S.user) {
const u = S.user;
h.append(el('details', { class: 'perfil' },
el('summary', {}, el('span', { class: 'inicial' }, u.user[0].toUpperCase()), u.user + ' ▾'),
el('nav', {},
el('a', { href: '#pedidos' }, u.admin ? 'Pedidos' : 'Meus pedidos'),
u.admin && el('a', { href: '#admin' }, 'Painel'),
el('button', { onclick: sair }, 'Sair')
)
));
}
const f = $('footer');
f.replaceChildren(el('div', { class: 'linha fraco' },
el('span', {}, S.config.nome || 'Seu RP'),
el('a', { href: '#termos' }, 'Termos de compra'),
el('span', {}, 'versão 10'),
/^https:/.test(S.config.discord) && el('a', { href: S.config.discord, target: '_blank', rel: 'noopener' }, 'Suporte no Discord')
));
}
function vitrine() {
const lista = S.itens.filter(i => (cat === 'Todos' || norm(i.categoria) === norm(cat)) && i.nome.toLowerCase().includes(busca.toLowerCase()));
const nomes = [...new Map(lista.map(i => [norm(i.categoria), i.categoria.trim()])).values()];
const g = $('#grade');
if (!nomes.length) { g.replaceChildren(el('p', {}, 'Nenhum item aqui ainda.')); return; }
g.replaceChildren(...nomes.map(n => el('section', {},
el('h2', {}, n),
el('div', { class: 'grade' }, ...lista.filter(i => norm(i.categoria) === norm(n)).map(cartao))
)));
}
function cartao(i) {
return el('article', { class: 'card' },
el('a', { href: '#item/' + i.id }, i.imagem ? el('img', { src: i.imagem, alt: '' }) : el('div', { class: 'semfoto' })),
el('div', {},
el('span', { class: 'fraco' }, i.categoria + (i.ativo ? '' : ' (oculto)')),
el('a', { href: '#item/' + i.id }, el('b', {}, i.nome)),
el('span', { class: 'preco' }, reais(i.preco)),
el('button', { onclick: () => por(i.id, 1) }, 'Adicionar ao carrinho')
)
);
}
function paginaItem(i) {
if (!i) return el('p', {}, 'Item não encontrado. ', el('a', { href: '#' }, 'Voltar para a loja'));
const qtdInput = el('input', { id: 'qtd', type: 'number', min: 1, max: 99, value: 1 });
const getQtd = () => Math.max(1, Math.min(99, parseInt(qtdInput.value) || 1));
return [
el('a', { class: 'fraco', href: '#' }, '← Voltar para a loja'),
el('div', { class: 'produto' },
el('div', {}, i.imagem ? el('img', { src: i.imagem, alt: i.nome }) : el('div', { class: 'semfoto' })),
el('div', {},
el('span', { class: 'fraco' }, i.categoria),
el('h1', {}, i.nome),
el('span', { class: 'preco' }, reais(i.preco)),
el('p', { class: 'descricao' }, i.descricao),
el('div', { class: 'comprar' },
qtdInput,
el('button', { onclick: () => por(i.id, getQtd()) }, 'Adicionar ao carrinho'),
el('button', { class: 'forte', onclick: () => { por(i.id, getQtd()); location.hash = 'carrinho'; } }, 'Comprar agora')
)
)
)
];
}
function por(id, q) {
carrinho[id] = Math.min(99, (carrinho[id] || 0) + q);
if (carrinho[id] < 1) delete carrinho[id];
localStorage.setItem('carrinho', JSON.stringify(carrinho));
if (location.hash === '#carrinho') render(); else { topo(); aviso('Item adicionado ao carrinho'); }
}
const noCarrinho = () => S.itens.filter(i => carrinho[i.id]);
function resumo(l, botoes) {
const total = l.reduce((s, i) => s + i.preco * carrinho[i.id], 0);
return el('aside', { class: 'caixa resumo' },
el('h2', {}, 'Resumo'),
...l.map(i => el('div', { class: 'linha fraco' }, el('span', {}, i.nome + ' × ' + carrinho[i.id]), el('span', {}, reais(i.preco * carrinho[i.id])))),
el('div', { class: 'linha total' }, el('span', {}, 'Total'), el('span', {}, reais(total))),
...botoes
);
}
async function render() {
topo();
const p = location.hash.slice(1), m = $('main');
const fora = !S.user && p !== 'termos';
document.body.classList.toggle('fora', fora);
if (fora) {
const criar = p === 'criar';
m.replaceChildren(el('div', { class: 'login' },
el('div', { class: 'logo' }, el('i', { class: 'icone' }), el('div', {}, el('b', {}, S.config.nome || 'Seu RP'), el('span', { class: 'fraco' }, 'Loja oficial'))),
el('form', { onsubmit: conta },
el('h1', {}, criar ? 'Criar conta' : 'Entrar'),
el('span', { class: 'fraco' }, 'Use sua conta para ver a loja e fazer pedidos.'),
el('label', {}, 'Nick do Roblox', el('input', { name: 'user', required: true, autocomplete: 'username' })),
el('label', {}, 'Senha' + (criar ? ' (8 ou mais)' : ''), el('input', { name: 'senha', type: 'password', required: true })),
el('button', { class: 'forte', value: criar ? 'registrar' : 'entrar' }, criar ? 'Criar conta' : 'Entrar'),
el('span', { class: 'fraco' }, criar ? ['Já tem conta? ', el('a', { href: '#' }, 'Entrar')] : ['Ainda não tem conta? ', el('a', { href: '#criar' }, 'Criar conta')]),
el('a', { class: 'fraco', href: '#termos' }, 'Termos de compra')
)
));
return;
}
if (p.startsWith('item/')) {
const res = paginaItem(S.itens.find(i => i.id === Number(p.slice(5))));
m.replaceChildren(...(Array.isArray(res) ? res : [res]));
} else if (p === 'carrinho') {
const l = noCarrinho();
m.replaceChildren(
el('h1', {}, 'Carrinho'),
l.length ? el('div', { class: 'duas' },
el('div', {}, ...l.map(i => el('div', { class: 'caixa linha' },
i.imagem && el('img', { class: 'mini', src: i.imagem, alt: '' }),
el('div', { class: 'cresce' }, el('b', {}, i.nome), el('br'), el('span', { class: 'fraco' }, reais(i.preco) + ' cada'), el('br'), el('button', { class: 'texto', onclick: () => por(i.id, -99) }, 'Remover')),
el('span', {}, el('button', { onclick: () => por(i.id, -1) }, '−'), ' ' + carrinho[i.id] + ' ', el('button', { onclick: () => por(i.id, 1) }, '+')),
el('b', {}, reais(i.preco * carrinho[i.id]))
))),
resumo(l, [el('a', { class: 'botao forte', href: '#finalizar' }, 'Finalizar compra'), el('a', { class: 'botao', href: '#' }, 'Continuar comprando')])
) : el('p', {}, 'Seu carrinho está vazio. ', el('a', { href: '#' }, 'Ver itens'))
);
} else if (p === 'finalizar') {
const l = noCarrinho();
if (!l.length) return location.hash = 'carrinho';
nickOk = '';
const achado = el('div', { id: 'achado' });
const nickInput = el('input', { id: 'nick', class: 'cresce', value: S.user.user, oninput: () => { nickOk = ''; achado.replaceChildren(); } });
const aceito = el('input', { type: 'checkbox', id: 'aceito' });
m.replaceChildren(
el('a', { class: 'fraco', href: '#carrinho' }, '← Voltar para o carrinho'),
el('h1', {}, 'Finalizar compra'),
el('div', { class: 'duas' },
el('div', {},
el('div', { class: 'caixa' },
el('h2', {}, '1. Conta do Roblox que vai receber'),
el('div', { class: 'linha' }, nickInput, el('button', { onclick: verificar }, 'Verificar')),
achado
),
el('div', { class: 'caixa' }, el('h2', {}, '2. Pagamento'), el('b', {}, 'Pix'), el('p', { class: 'fraco' }, 'O QR Code aparece depois de confirmar.'))
),
resumo(l, [
el('label', {}, aceito, ' Li e aceito os ', el('a', { href: '#termos', target: '_blank' }, 'termos de compra')),
el('button', { class: 'forte', onclick: finalizar }, 'Confirmar pedido')
])
)
);
} else if (p.startsWith('pix/')) {
const id = Number(p.slice(4)), d = await api('pix/' + id);
const cod = el('input', { id: 'codigo', class: 'cresce', readonly: true, value: d.codigo });
m.replaceChildren(
el('a', { class: 'fraco', href: '#pedidos' }, '← Meus pedidos'),
el('h1', {}, 'Pagamento via Pix'),
el('div', { class: 'caixa pix' },
el('b', {}, Pedido #${id} · ${reais(d.total)}), el('br'),
el('span', { class: 'fraco' }, d.itens.map(i => i.nome).join(', ')),
el('img', { src: d.qr, alt: 'QR Code' }),
el('ol', {}, el('li', {}, 'Abra o app do seu banco e escolha pagar com Pix.'), el('li', {}, 'Leia o QR Code ou use o copia e cola.'), el('li', {}, 'Envie o comprovante no Discord.')),
el('span', { class: 'fraco' }, 'Pix copia e cola'),
el('div', { class: 'linha' }, cod, el('button', { onclick: () => copiar(cod.value, 'Código copiado') }, 'Copiar código')),
el('p', { class: 'fraco' }, 'Aguardando confirmação. Esta página atualiza sozinha.')
)
);
esperar(id);
} else if (p.startsWith('pedido/')) {
const d = await api('pedidos');
const o = d.pedidos.find(x => x.id === Number(p.slice(7)));
if (!o?.key || !['pago', 'entregue'].includes(o.status)) {
m.replaceChildren(el('p', {}, 'Este pedido ainda não tem key. ', el('a', { href: '#pedidos' }, 'Voltar')));
return;
}
const itens = JSON.parse(o.itens);
m.replaceChildren(el('div', { class: 'recibo' },
el('a', { class: 'fraco', href: '#pedidos' }, 'Meus pedidos › Pagamento'),
el('div', { class: 'feito' }, el('span', {}, '✓')),
el('h1', {}, 'Pagamento aprovado'),
el('p', { class: 'fraco' }, 'Pedido feito em ' + new Date(o.data).toLocaleString('pt-BR')),
el('div', { class: 'caixa' },
el('span', { class: 'fraco' }, 'Produto'),
el('p', {}, ...itens.flatMap((i, idx) => idx ? [el('br'), ${i.qtd}x ${i.nome}] : [${i.qtd}x ${i.nome}])),
el('div', { class: 'tres' },
el('div', {}, el('span', { class: 'fraco' }, 'Valor'), el('br'), el('b', { class: 'ok' }, reais(o.total))),
el('div', {}, el('span', { class: 'fraco' }, 'Conta que recebe'), el('br'), o.nick || o.user),
el('div', {}, el('span', { class: 'fraco' }, 'Método'), el('br'), 'Pix')
),
el('div', { class: 'chave' }, el('span', {}, '1'), el('button', { onclick: () => copiar(o.key) }, '⧉'), el('b', {}, o.key)),
o.usado_por && el('p', { class: 'fraco' }, Key já usada por ${o.usado_por}.)
),
el('div', { class: 'caixa' },
el('h2', {}, 'Problemas com o pedido?'),
el('p', { class: 'fraco' }, Fale com o suporte e informe o pedido #${o.id}.),
/^https:/.test(S.config.discord) && el('a', { href: S.config.discord, target: '_blank', rel: 'noopener' }, 'Abrir Discord')
)
));
} else if (p === 'pedidos' && S.user) {
const d = await api('pedidos');
const totalVendido = d.pedidos.filter(o => ['pago', 'entregue'].includes(o.status)).reduce((s, o) => s + o.total, 0);
m.replaceChildren(
el('h1', {}, 'Pedidos'),
S.user.admin && el('p', {}, 'Vendido (pago e entregue): ', el('b', {}, reais(totalVendido))),
...(d.pedidos.length ? d.pedidos.map(o => el('div', { class: 'caixa' },
el('div', { class: 'linha' },
el('b', {}, #${o.id} ${o.user}),
el('span', {}, new Date(o.data).toLocaleString('pt-BR')),
S.user.admin
? el('select', { onchange: ev => status(o.id, ev.target.value) }, ...['pendente', 'pago', 'entregue', 'cancelado'].map(s => el('option', { selected: s === o.status }, s)))
: el('b', { class: 'status ' + o.status }, o.status === 'pendente' ? 'Aguardando pagamento' : o.status)
),
el('p', {}, JSON.parse(o.itens).map(i => ${i.qtd}x ${i.nome}).join(', ') + ': ', el('b', {}, reais(o.total))),
o.key && ['pago', 'entregue'].includes(o.status) && el('p', {}, el('a', { class: 'botao forte', href: '#pedido/' + o.id }, 'Ver minha key')),
!S.user.admin && o.status === 'pendente' && el('p', {}, el('a', { class: 'botao forte', href: '#pix/' + o.id }, 'Pagar com Pix'))
)) : [el('p', {}, 'Nenhum pedido ainda.')])
);
} else if (p === 'admin' && S.user?.admin) {
const c = await api('admin/config'), e = editando;
const campo = (n, rotulo, v, props = {}) => el('label', {}, rotulo, el('br'), el('input', { name: n, value: v || '', style: { width: '100%' }, ...props }));
const sel = (n, rotulo, val, opts) => el('label', {}, rotulo, el('br'), el('select', { name: n, style: { width: '100%' } }, ...opts.map(([v, txt]) => el('option', { value: v, selected: String(val || '') === String(v) }, txt))));
m.replaceChildren(
el('h1', {}, e.id ? 'Editar item' : 'Novo item'),
el('form', { onsubmit: salvarItem },
campo('nome', 'Nome', e.nome, { required: true }),
campo('categoria', 'Categoria', e.categoria, { required: true }),
campo('preco', 'Preço em reais', e.preco ? e.preco / 100 : '', { type: 'number', step: '0.01', min: '0.01', required: true }),
el('label', {}, 'Descrição', el('br'), el('textarea', { name: 'descricao', rows: 6, style: { width: '100%' } }, e.descricao || '')),
el('label', {}, 'Foto (até 2 MB)', el('br'), el('input', { type: 'file', name: 'foto', accept: 'image/*' })),
el('label', {}, el('input', { type: 'checkbox', name: 'ativo', checked: e.ativo !== 0 }), ' Aparece na loja'),
el('button', { class: 'forte' }, 'Salvar item')
),
el('h2', {}, 'Itens'),
...S.itens.map(i => el('div', { class: 'caixa linha' },
el('span', {}, ${i.nome} (${reais(i.preco)})),
el('span', {}, el('button', { onclick: () => editar(i.id) }, 'Editar'), ' ', el('button', { onclick: () => apagar(i.id) }, 'Apagar'))
)),
el('h2', {}, 'Configurações da loja e aparência'),
el('form', { onsubmit: salvarConfig },
campo('nome', 'Nome da loja', c.nome),
campo('slogan', 'Frase da capa', c.slogan),
campo('pix', 'Chave Pix', c.pix),
campo('discord', 'Link do Discord (https://…)', c.discord),
campo('banner_capa', 'Imagem de fundo da capa (URL https://…)', c.banner_capa),
el('div', { class: 'linha' },
el('label', {}, 'Cor principal', el('br'), el('input', { type: 'color', name: 'cor_principal', value: c.cor_principal || '#1d64f2', style: { height: '40px', width: '80px', padding: '2px' } })),
el('label', {}, 'Cor de fundo', el('br'), el('input', { type: 'color', name: 'cor_fundo', value: c.cor_fundo || '#0f0f12', style: { height: '40px', width: '80px', padding: '2px' } })),
el('label', {}, 'Cor dos cards', el('br'), el('input', { type: 'color', name: 'cor_card', value: c.cor_card || '#18181d', style: { height: '40px', width: '80px', padding: '2px' } }))
),
el('div', { class: 'linha' },
sel('largura_card', 'Tamanho dos cards', c.largura_card || '250', [['200', 'Pequeno (5 por linha)'], ['250', 'Médio (4 por linha)'], ['320', 'Grande (3 por linha)']]),
sel('proporcao_foto', 'Formato da foto', c.proporcao_foto || '16/9', [['16/9', 'Retangular (16:9)'], ['1/1', 'Quadrada (1:1)'], ['4/5', 'Vertical (4:5)']])
),
el('div', { class: 'linha' },
sel('altura_capa', 'Altura da capa', c.altura_capa || '110', [['60', 'Compacta'], ['110', 'Normal'], ['180', 'Alta']]),
sel('largura_site', 'Largura do site', c.largura_site || '1190', [['1000', 'Estreito (1000px)'], ['1190', 'Padrão (1190px)'], ['1440', 'Largo (1440px)']])
),
el('label', {}, 'Termos de compra', el('br'), el('textarea', { name: 'termos', rows: 6, style: { width: '100%' } }, c.termos || '')),
el('button', { class: 'forte' }, 'Salvar configurações')
)
);
} else if (p === 'termos') {
m.replaceChildren(el('h1', {}, 'Termos de compra'), el('p', { style: { whiteSpace: 'pre-wrap' } }, S.config.termos || 'Ainda não cadastrados.'));
} else {
const cats = ['Todos', ...new Map(S.itens.map(i => [norm(i.categoria), i.categoria.trim()])).values()];
const capaStyle = S.config.banner_capa ? { backgroundImage: linear-gradient(#0f0f12aa,#0f0f12ee),url('${S.config.banner_capa}') } : {};
m.replaceChildren(
el('section', { class: 'capa', style: capaStyle }, el('h1', {}, S.config.nome || 'Loja do RP'), el('p', {}, S.config.slogan || 'Tudo que você precisa na cidade.')),
el('div', { class: 'barra' },
...cats.map(c => el('button', { class: norm(c) === norm(cat) ? 'ativo' : '', onclick: () => { cat = c; render(); } }, c)),
el('input', { id: 'busca', placeholder: 'Buscar item', value: busca, oninput: ev => { busca = ev.target.value; vitrine(); } })
),
el('div', { id: 'grade' })
);
vitrine();
}
}
async function conta(ev) {
ev.preventDefault();
await api(ev.submitter.value, Object.fromEntries(new FormData(ev.target)));
location.hash = ''; carregar();
}
async function sair() { await api('sair', {}); location.hash = ''; carregar(); }
async function copiar(t, msg = 'Key copiada') { await navigator.clipboard.writeText(t); aviso(msg); }
function esperar(id) {
clearTimeout(relogio);
relogio = setTimeout(async () => {
if (location.hash !== '#pix/' + id) return;
const o = (await api('pedidos')).pedidos.find(x => x.id === id);
if (o && ['pago', 'entregue'].includes(o.status)) location.hash = 'pedido/' + id; else esperar(id);
}, 5000);
}
async function verificar() {
const u = await api('roblox/' + encodeURIComponent($('#nick').value.trim()));
nickOk = u.nick;
$('#achado').replaceChildren(el('div', { class: 'caixa linha' },
u.foto && el('img', { class: 'avatar', src: u.foto, alt: '' }),
el('div', { class: 'cresce' }, el('b', {}, u.nome), el('br'), el('span', { class: 'fraco' }, '@' + u.nick)),
el('span', { class: 'ok' }, '✓ Conta encontrada')
));
}
async function finalizar() {
if (!nickOk) return aviso('Clique em Verificar para conferir o nick.');
if (!$('#aceito').checked) return aviso('Marque que aceita os termos.');
if (!S.user) return location.hash = 'conta';
const novo = await api('pedidos', { nick: nickOk, itens: Object.entries(carrinho).map(([id, qtd]) => ({ id: +id, qtd })) });
carrinho = {}; localStorage.removeItem('carrinho'); location.hash = 'pix/' + novo.id;
}
async function status(id, s) { await api('admin/pedido/' + id, { status: s }); render(); }
function editar(id) { editando = S.itens.find(i => i.id === id); render(); scrollTo(0, 0); }
async function apagar(id) { if (confirm('Apagar este item?')) { await api('admin/item/' + id, null, 'DELETE'); carregar(); } }
async function salvarItem(ev) {
ev.preventDefault();
const f = ev.target.elements, foto = f.foto.files[0];
if (foto && foto.size > 2e6) return aviso('A foto passa de 2 MB.');
const imagem = foto ? await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(foto); }) : editando.imagem || '';
await api('admin/item', { id: editando.id, nome: f.namedItem('nome').value, categoria: f.categoria.value.trim(), preco: Math.round(f.preco.value * 100), descricao: f.descricao.value, ativo: f.ativo.checked, imagem });
editando = {}; aviso('Item salvo'); carregar();
}
async function salvarConfig(ev) {
ev.preventDefault();
await api('admin/config', Object.fromEntries(new FormData(ev.target)));
aviso('Configurações salvas'); carregar();
}
onhashchange = () => { scrollTo(0, 0); render(); };
carregar();
