let S = { itens: [], config: {}, user: null }, cat = 'Todos', busca = '', editando = {};
let carrinho = JSON.parse(localStorage.getItem('carrinho') || '{}');
const $ = s => document.querySelector(s);
const norm = t => String(t || '').trim().toLowerCase();
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.style.display = 'block'; setTimeout(() => a.style.display = 'none', 3500); }
async function api(url, body, method = body ? 'POST' : 'GET') {
const r = await fetch('/api/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
const d = await r.json();
if (!r.ok) { aviso(d.erro); throw new Error(d.erro); }
return d;
}
setTimeout(() => document.querySelector('#carregando')?.remove(), 1300);
async function carregar() { S = await api('inicio'); render(); }
function topo() {
const n = Object.values(carrinho).reduce((a, b) => a + b, 0);
document.title = S.config.nome || 'Loja do RP';
$('header').innerHTML = <a class="marca" href="#">\${esc(S.config.nome || 'Seu RP')}</a> <a href="#">Loja</a><a href="#carrinho">Carrinho\${n ?  ${n} : ''}</a> \${S.user ? menuPerfil() : ''};
$('footer').innerHTML = <div class="linha fraco"><span>\${esc(S.config.nome || 'Seu RP')}</span><a href="#termos">Termos de compra</a><span>versão 10</span>\${/^https:/.test(S.config.discord) ? Suporte no Discord : ''}</div>;
}
function menuPerfil() {
const u = S.user;
return <details class="perfil"><summary><span class="inicial">\({esc(u.user[0].toUpperCase())}</span>\){esc(u.user)} ▾</summary> <nav><a href="#pedidos">u.admin ? 'Pedidos' : 'Meus pedidos'</a>{u.admin ? '<a href="#admin">Painel</a>' : ''}<button onclick="sair()">Sair</button></nav></details>;
}
function vitrine() {
const lista = S.itens.filter(i => (cat === 'Todos' || norm(i.categoria) === norm(cat)) && i.nome.toLowerCase().includes(busca.toLowerCase()));
const nomes = [...new Map(lista.map(i => [norm(i.categoria), i.categoria.trim()])).values()];
$('#grade').innerHTML = nomes.map(n => <section><h2>\${esc(n)}</h2><div class="grade">\${lista.filter(i => norm(i.categoria) === norm(n)).map(cartao).join('')}</div></section>).join('') || 'Nenhum item aqui ainda.';
}
function cartao(i) {
return <article class="card"><a href="#item/i.id">{i.imagem ?  : '<div class="semfoto"></div>'}</a> <div><span class="fraco">esc(i.categoria){i.ativo ? '' : ' (oculto)'}</span><a href="#item/i.id"><b>{esc(i.nome)}</b></a> <span class="preco">\${reais(i.preco)}</span><button onclick="por(\${i.id},1)">Adicionar ao carrinho</button></div></article>;
}
function paginaItem(i) {
if (!i) return 'Item não encontrado. Voltar para a loja';
return <a class="fraco" href="#">← Voltar para a loja</a><div class="produto"> <div>\${i.imagem ? ` : ''}
esc(i.categoria){esc(i.nome)}${reais(i.preco)}
${esc(i.descricao)}
Adicionar ao carrinho
Comprar agora; } const quantidade = () => Math.max(1, Math.min(99, parseInt($('#qtd').value) || 1)); function comprar(id) { por(id, quantidade()); location.hash = 'carrinho'; } function por(id, q) { carrinho[id] = Math.min(99, (carrinho[id] || 0) + q); if (carrinho[id] < 1) delete carrinho[id]; localStorage.setItem('carrinho', JSON.stringify(carrinho)); if (location.hash === '#carrinho') render(); else { topo(); aviso('Item adicionado ao carrinho'); } } async function render() { topo(); const p = location.hash.slice(1), m = $('main'); const fora = !S.user && p !== 'termos'; document.body.classList.toggle('fora', fora); if (fora) { m.innerHTML = telaLogin(p === 'criar'); return; } if (p.startsWith('item/')) { m.innerHTML = paginaItem(S.itens.find(i => i.id === Number(p.slice(5)))); } else if (p === 'carrinho') { const l = noCarrinho(); m.innerHTML = '<h1>Carrinho</h1>' + (l.length ? ${l.map(i => <div class="caixa linha"> ${i.imagem ?  : ''} <div class="cresce"><b>${esc(i.nome)}</b><br><span class="fraco">${reais(i.preco)} cada</span><br><button class="texto" onclick="por(${i.id},-99)">Remover</button></div> <span><button onclick="por(${i.id},-1)" aria-label="Tirar um">−</button> ${carrinho[i.id]} <button onclick="por(${i.id},1)" aria-label="Pôr mais um">+</button></span> <b>${reais(i.preco * carrinho[i.id])}</b></div>).join('')}
${resumo(l, <a class="botao forte" href="#finalizar">Finalizar compra</a><a class="botao" href="#">Continuar comprando</a>)}: '<p>Seu carrinho está vazio. <a href="#">Ver itens</a></p>'); } else if (p === 'finalizar') { const l = noCarrinho(); if (!l.length) return location.hash = 'carrinho'; nickOk = ''; m.innerHTML =← Voltar para o carrinhoFinalizar compra
1. Conta do Roblox que vai receberVerificar
2. PagamentoPixO QR Code aparece depois de confirmar.
${resumo(l, <label><input type="checkbox" id="aceito"> Li e aceito os <a href="#termos" target="_blank">termos de compra</a></label><button class="forte" onclick="finalizar()">Confirmar pedido</button>)}; } else if (p.startsWith('pix/')) { const id = Number(p.slice(4)), d = await api('pix/' + id); m.innerHTML = ← Meus pedidosPagamento via Pix
Pedido #id · {reais(d.total)}
${d.itens.map(i => esc(i.nome)).join(', ')}
Abra o app do seu banco e escolha pagar com Pix.Leia o QR Code ou use o copia e cola.Envie o comprovante no Discord.
Pix copia e colaCopiar código
Aguardando confirmação. Esta página atualiza sozinha.
`;
esperar(id);
} else if (p.startsWith('pedido/')) {
const d = await api('pedidos');
m.innerHTML = aprovado(d.pedidos.find(o => o.id === Number(p.slice(7))));
} else if (p === 'pedidos' && S.user) {
const d = await api('pedidos');
m.innerHTML = <h1>Pedidos</h1> + (S.user.admin ? <p>Vendido (pago e entregue): <b>\${reais(d.pedidos.filter(o => ['pago', 'entregue'].includes(o.status)).reduce((s, o) => s + o.total, 0))}</b></p> : '')
+ (d.pedidos.map(o => <div class="caixa"><div class="linha"><b>#o.id {esc(o.user)}</b><span>\({new Date(o.data).toLocaleString('pt-BR')}</span>\){S.user.admin ? ${['pendente', 'pago', 'entregue', 'cancelado'].map(s => <option s === o.status ? 'selected' : ''>{s}</option>).join('')}:${o.status === 'pendente' ? 'Aguardando pagamento' : o.status}`}
{JSON.parse(o.itens).map(i => `${i.qtd}x ${esc(i.nome)}`).join(', ')}: <b>{reais(o.total)}
${o.key && ['pago', 'entregue'].includes(o.status) ? <p><a class="botao forte" href="#pedido/${o.id}">Ver minha key</a></p> : ''}
{!S.user.admin && o.status === 'pendente' ? `<p><a class="botao forte" href="#pix/${o.id}">Pagar com Pix</a></p>` : ''}</div>`).join('') \vert{}\vert{} '<p>Nenhum pedido ainda.</p>'); } else if (p === 'admin' && S.user?.admin) { const c = await api('admin/config'), e = editando; const campo = (n, rotulo, v, extra = '') => `<label>{rotulo}
<input name="n" value="{esc(v)}" style="width:100%" \({extra}></label>`; m.innerHTML = `<h1>\){e.id ? 'Editar item' : 'Novo item'}
${campo('nome', 'Nome', e.nome, 'required')}campo('categoria', 'Categoria', e.categoria, 'required'){campo('preco', 'Preço em reais', e.preco ? e.preco / 100 : '', 'type="number" step="0.01" min="0.01" required')}
Descrição
${esc(e.descricao)}
Foto (até 2 MB)
<input type="checkbox" name="ativo" ${e.ativo === 0 ? '' : 'checked'}> Aparece na loja
Salvar item
Itens${S.itens.map(i => <div class="caixa linha"><span>${esc(i.nome)} (${reais(i.preco)})</span><span><button onclick="editar(${i.id})">Editar</button> <button onclick="apagar(${i.id})">Apagar</button></span></div>).join('')}
Configurações da lojacampo('nome', 'Nome da loja', c.nome){campo('slogan', 'Frase da capa', c.slogan)}campo('pix', 'Chave Pix', c.pix){campo('discord', 'Link do Discord (https://…)', c.discord)}
Termos de compra
${esc(c.termos)}
Salvar configurações`;
} else if (p === 'termos') {
m.innerHTML = <h1>Termos de compra</h1><p style="white-space:pre-wrap">\${esc(S.config.termos || 'Ainda não cadastrados.')}</p>;
} else {
const cats = ['Todos', ...new Map(S.itens.map(i => [norm(i.categoria), i.categoria.trim()])).values()];
m.innerHTML = <section class="capa"><h1>\({esc(S.config.nome \vert{}\vert{} 'Loja do RP')}</h1><p>\){esc(S.config.slogan || 'Tudo que você precisa na cidade.')}</p></section> <div class="barra">\${cats.map((c, n) => ${esc(c)}).join('')}<input id="busca" placeholder="Buscar item" value="\${esc(busca)}"></div><div id="grade"></div>;
m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { cat = cats[b.dataset.n]; render(); });
$('#busca').oninput = ev => { busca = ev.target.value; vitrine(); };
vitrine();
}
}
function telaLogin(criar) {
return `${esc(S.config.nome || 'Seu RP')}Loja oficial
${criar ? 'Criar conta' : 'Entrar'}
Use sua conta para ver a loja e fazer pedidos.
Nick do Roblox
Senha${criar ? ' (8 ou mais)' : ''}
{criar ? 'Criar conta' : 'Entrar'}
${criar ? 'Já tem conta? Entrar' : 'Ainda não tem conta? Criar conta'}
Termos de compra; } async function conta(ev) { ev.preventDefault(); await api(ev.submitter.value, Object.fromEntries(new FormData(ev.target))); location.hash = ''; carregar(); } async function sair() { await api('sair', {}); location.hash = ''; carregar(); } let nickOk = ''; function aprovado(o) { if (!o?.key || !['pago', 'entregue'].includes(o.status)) return '<p>Este pedido ainda não tem key. <a href="#pedidos">Voltar</a></p>'; const itens = JSON.parse(o.itens); return Meus pedidos › Pagamento
✓Pagamento aprovadoPedido feito em ${new Date(o.data).toLocaleString('pt-BR')}
Produto${itens.map(i => i.qtdx {esc(i.nome)}).join('
')}
Valor
${reais(o.total)}Conta que recebe
${esc(o.nick || o.user)}Método
Pix
1⧉${esc(o.key)}
${o.usado_por ? <p class="fraco">Key já usada por \${esc(o.usado_por)}.</p> : ''}
${itens.map(i => { const item = S.itens.find(x => x.id === i.id); return <div class="caixa linha">\${item?.imagem ? : ''} <div class="cresce"><b>\${esc(i.nome)}</b><br><span class="fraco">Valor unidade: reais(i.preco)<br>{i.qtd} unidade(s): \({reais(i.preco * i.qtd)}</span></div>\){item ?Ver produto : ''}</div>; }).join('')}
Problemas com o pedido?Fale com o suporte e informe o pedido #${o.id}.
${/^https:/.test(S.config.discord) ? <a href="\${esc(S.config.discord)}" target="_blank" rel="noopener">Abrir Discord</a> : ''}; } async function copiar(t, msg = 'Key copiada') { await navigator.clipboard.writeText(t); aviso(msg); } let relogio; function esperar(id) { clearTimeout(relogio); relogio = setTimeout(async () => { if (location.hash !== '#pix/' + id) return; const o = (await api('pedidos')).pedidos.find(x => x.id === id); if (o && ['pago', 'entregue'].includes(o.status)) location.hash = 'pedido/' + id; else esperar(id); }, 5000); } const noCarrinho = () => S.itens.filter(i => carrinho[i.id]); function resumo(l, botoes) { const total = l.reduce((s, i) => s + i.preco * carrinho[i.id], 0); return Resumo${l.map(i => <div class="linha fraco"><span>\${esc(i.nome)} × \({carrinho[i.id]}</span><span>\){reais(i.preco * carrinho[i.id])}</span></div>).join('')}
Total${reais(total)}${botoes}; } async function verificar() { const u = await api('roblox/' + encodeURIComponent(\$('#nick').value.trim())); nickOk = u.nick; \$('#achado').innerHTML = ${u.foto ? <img class="avatar" src="\${esc(u.foto)}" alt=""> : ''}${esc(u.nome)}
@${esc(u.nick)}✓ Conta encontrada`;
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
async function salvarConfig(ev) { ev.preventDefault(); await api('admin/config', Object.fromEntries(new FormData(ev.target))); aviso('Configurações salvas'); carregar(); }
onhashchange = () => { scrollTo(0, 0); render(); };
carregar();
