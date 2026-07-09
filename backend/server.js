const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');
const FRONTEND_PATH = path.join(__dirname, '..', 'frontend');

app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_PATH));

function lerDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function salvarDb(dados) {
  fs.writeFileSync(DB_PATH, JSON.stringify(dados, null, 2));
}

function validarItem(body, { parcial = false } = {}) {
  const erros = [];
  const camposObrigatorios = ['nome', 'preco', 'quantidade'];

  if (!parcial) {
    for (const campo of camposObrigatorios) {
      if (body[campo] === undefined || body[campo] === null || body[campo] === '') {
        erros.push(`Campo "${campo}" é obrigatório.`);
      }
    }
  }

  if (body.preco !== undefined && (typeof body.preco !== 'number' || body.preco < 0)) {
    erros.push('Campo "preco" deve ser um número maior ou igual a 0.');
  }

  if (body.quantidade !== undefined && (!Number.isInteger(body.quantidade) || body.quantidade < 1)) {
    erros.push('Campo "quantidade" deve ser um inteiro maior ou igual a 1.');
  }

  if (body.nome !== undefined && typeof body.nome !== 'string') {
    erros.push('Campo "nome" deve ser texto.');
  }

  return erros;
}

app.get('/api/itens', (req, res) => {
  const db = lerDb();
  res.json(db.itens);
});

app.get('/api/itens/:id', (req, res) => {
  const db = lerDb();
  const item = db.itens.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  res.json(item);
});

app.post('/api/itens', (req, res) => {
  const erros = validarItem(req.body);
  if (erros.length) return res.status(400).json({ erros });

  const db = lerDb();
  const novoItem = {
    id: crypto.randomUUID(),
    nome: req.body.nome,
    preco: req.body.preco,
    quantidade: req.body.quantidade,
    tamanho: req.body.tamanho || null,
    cor: req.body.cor || null,
    imagem: req.body.imagem || null,
    criadoEm: new Date().toISOString(),
  };
  db.itens.push(novoItem);
  salvarDb(db);
  res.status(201).json(novoItem);
});

app.put('/api/itens/:id', (req, res) => {
  const erros = validarItem(req.body);
  if (erros.length) return res.status(400).json({ erros });

  const db = lerDb();
  const index = db.itens.findIndex((i) => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ erro: 'Item não encontrado' });

  const itemAtualizado = {
    id: db.itens[index].id,
    nome: req.body.nome,
    preco: req.body.preco,
    quantidade: req.body.quantidade,
    tamanho: req.body.tamanho ?? null,
    cor: req.body.cor ?? null,
    imagem: req.body.imagem ?? null,
    criadoEm: db.itens[index].criadoEm,
  };
  db.itens[index] = itemAtualizado;
  salvarDb(db);
  res.json(itemAtualizado);
});

app.patch('/api/itens/:id', (req, res) => {
  const erros = validarItem(req.body, { parcial: true });
  if (erros.length) return res.status(400).json({ erros });

  const db = lerDb();
  const index = db.itens.findIndex((i) => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ erro: 'Item não encontrado' });

  db.itens[index] = { ...db.itens[index], ...req.body, id: db.itens[index].id };
  salvarDb(db);
  res.json(db.itens[index]);
});

app.delete('/api/itens/:id', (req, res) => {
  const db = lerDb();
  const index = db.itens.findIndex((i) => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ erro: 'Item não encontrado' });

  const [removido] = db.itens.splice(index, 1);
  salvarDb(db);
  res.json({ mensagem: 'Item removido', item: removido });
});

app.delete('/api/itens', (req, res) => {
  const db = lerDb();
  db.itens = [];
  salvarDb(db);
  res.json({ mensagem: 'Carrinho esvaziado' });
});

app.listen(PORT, () => {
  console.log(`🛒 API do carrinho Shein rodando em http://localhost:${PORT}`);
  console.log(`🖼️  Frontend disponível em    http://localhost:${PORT}`);
});
