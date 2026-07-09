const API = '/api/itens';

const form = document.getElementById('formItem');
const listaEl = document.getElementById('itens');
const totalEl = document.getElementById('total');
const tituloFormEl = document.getElementById('tituloFormulario');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelar = document.getElementById('btnCancelar');
const btnLimpar = document.getElementById('btnLimpar');

function formatarPreco(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

async function carregarItens() {
  const res = await fetch(API);
  const itens = await res.json();
  renderizar(itens);
}

function renderizar(itens) {
  listaEl.innerHTML = '';
  if (!itens.length) {
    listaEl.innerHTML = '<p class="vazio">Seu carrinho está vazio 🛒</p>';
    totalEl.textContent = formatarPreco(0);
    return;
  }

  let total = 0;
  itens.forEach((item) => {
    total += item.preco * item.quantidade;
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <img src="${item.imagem || 'https://picsum.photos/seed/' + item.id + '/200'}" alt="${item.nome}" onerror="this.src='https://picsum.photos/seed/${item.id}/200'" />
      <div class="infos">
        <div class="nome">${item.nome}</div>
        <div class="meta">
          ${item.tamanho ? 'Tam: ' + item.tamanho : ''}
          ${item.tamanho && item.cor ? ' · ' : ''}
          ${item.cor ? 'Cor: ' + item.cor : ''}
        </div>
        <div class="preco">${formatarPreco(item.preco)}</div>
        <div class="controle-quantidade">
          <button data-acao="menos" data-id="${item.id}" data-qtd="${item.quantidade}">−</button>
          <span>${item.quantidade}</span>
          <button data-acao="mais" data-id="${item.id}" data-qtd="${item.quantidade}">+</button>
        </div>
      </div>
      <div class="acoes">
        <button data-acao="editar" data-id="${item.id}">✏️ Editar</button>
        <button data-acao="remover" data-id="${item.id}" class="perigo">🗑️ Remover</button>
      </div>
    `;
    listaEl.appendChild(el);
  });

  totalEl.textContent = formatarPreco(total);
}

listaEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { acao, id, qtd } = btn.dataset;

  if (acao === 'remover') {
    if (!confirm('Remover este item do carrinho?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    carregarItens();
  }

  if (acao === 'mais' || acao === 'menos') {
    const novaQtd = acao === 'mais' ? Number(qtd) + 1 : Math.max(1, Number(qtd) - 1);
    await fetch(`${API}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantidade: novaQtd }),
    });
    carregarItens();
  }

  if (acao === 'editar') {
    const res = await fetch(`${API}/${id}`);
    const item = await res.json();
    preencherFormulario(item);
  }
});

function preencherFormulario(item) {
  document.getElementById('itemId').value = item.id;
  document.getElementById('nome').value = item.nome;
  document.getElementById('preco').value = item.preco;
  document.getElementById('quantidade').value = item.quantidade;
  document.getElementById('tamanho').value = item.tamanho || '';
  document.getElementById('cor').value = item.cor || '';
  document.getElementById('imagem').value = item.imagem || '';
  tituloFormEl.textContent = 'Editar item';
  btnSalvar.textContent = 'Salvar alterações';
  btnCancelar.classList.remove('oculto');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limparFormulario() {
  form.reset();
  document.getElementById('itemId').value = '';
  document.getElementById('quantidade').value = 1;
  tituloFormEl.textContent = 'Adicionar item';
  btnSalvar.textContent = 'Adicionar ao carrinho';
  btnCancelar.classList.add('oculto');
}

btnCancelar.addEventListener('click', limparFormulario);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('itemId').value;
  const payload = {
    nome: document.getElementById('nome').value.trim(),
    preco: Number(document.getElementById('preco').value),
    quantidade: Number(document.getElementById('quantidade').value),
    tamanho: document.getElementById('tamanho').value.trim() || null,
    cor: document.getElementById('cor').value.trim() || null,
    imagem: document.getElementById('imagem').value.trim() || null,
  };

  const url = id ? `${API}/${id}` : API;
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const erro = await res.json();
    alert('Erro: ' + (erro.erros ? erro.erros.join('\n') : erro.erro));
    return;
  }

  limparFormulario();
  carregarItens();
});

btnLimpar.addEventListener('click', async () => {
  if (!confirm('Tem certeza que quer esvaziar o carrinho inteiro?')) return;
  await fetch(API, { method: 'DELETE' });
  carregarItens();
});

carregarItens();
