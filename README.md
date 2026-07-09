# 🛍️ CRUD Carrinho Shein

Projeto simples para praticar **testes de API no Postman**. Backend Node.js + Express, banco em arquivo JSON (sem instalação), frontend estático em HTML/CSS/JS puro.

---

## 📁 Estrutura do projeto

```
crud-carrinho-shein/
├── backend/
│   ├── server.js        # API Express com CRUD + PATCH
│   ├── db.json          # "banco" = arquivo JSON (sem instalação)
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── index.html       # UI simples (rosa Shein 💗)
│   ├── style.css
│   └── app.js           # fetch puro, sem framework
└── postman/
    └── carrinho-shein.postman_collection.json
```

---

## ▶️ Como rodar

Só precisa ter o **Node.js** instalado (v18+ recomendado).

```bash
cd backend
npm install
npm start
```

Depois abra no navegador: **http://localhost:3000**

O próprio backend serve o frontend, então usa só uma porta. A API fica em `http://localhost:3000/api/itens`.

Para desenvolvimento com reload automático:

```bash
npm run dev
```

---

## 🧩 Endpoints da API

| Método | Rota                | O que faz                                       |
|--------|---------------------|-------------------------------------------------|
| GET    | `/api/itens`        | Lista todos os itens do carrinho                |
| GET    | `/api/itens/:id`    | Busca um item pelo ID                           |
| POST   | `/api/itens`        | Cria um novo item                               |
| PUT    | `/api/itens/:id`    | Substitui o item inteiro                        |
| PATCH  | `/api/itens/:id`    | Atualiza campos parciais (ex: só a quantidade)  |
| DELETE | `/api/itens/:id`    | Remove um item                                  |
| DELETE | `/api/itens`        | Esvazia o carrinho inteiro                      |

### Campos de um item

| Campo        | Tipo     | Obrigatório | Regra                        |
|--------------|----------|-------------|------------------------------|
| `id`         | string   | (gerado)    | UUID gerado no POST          |
| `nome`       | string   | ✅          | texto                        |
| `preco`      | number   | ✅          | ≥ 0                          |
| `quantidade` | integer  | ✅          | ≥ 1                          |
| `tamanho`    | string   | ❌          | livre (P, M, G, 38, 40...)   |
| `cor`        | string   | ❌          | livre                        |
| `imagem`     | string   | ❌          | URL                          |
| `criadoEm`   | string   | (gerado)    | ISO date do POST             |

### Exemplo de body para POST/PUT

```json
{
  "nome": "Blusa Cropped Preta",
  "preco": 49.90,
  "quantidade": 2,
  "tamanho": "P",
  "cor": "Preto",
  "imagem": "https://picsum.photos/seed/blusa/200"
}
```

### Exemplo de body para PATCH (parcial)

```json
{ "quantidade": 5 }
```

### Códigos de resposta

| Código | Quando acontece                                        |
|--------|--------------------------------------------------------|
| 200    | GET, PUT, PATCH e DELETE com sucesso                   |
| 201    | POST criou o item com sucesso                          |
| 400    | Body inválido (campo obrigatório faltando, preço < 0…) |
| 404    | Item com aquele ID não existe                          |

---

## 📮 Collection do Postman

Arquivo: `postman/carrinho-shein.postman_collection.json`

### Como importar

1. Abra o Postman
2. Clique em **Import** (canto superior esquerdo)
3. Arraste o arquivo `.json` da pasta `postman/`
4. A collection **"Carrinho Shein - API"** vai aparecer no menu lateral

### Variáveis da collection

Já vêm configuradas:

- `baseUrl` = `http://localhost:3000`
- `itemId` = (preenchida automaticamente depois de rodar o primeiro POST)

Se rodar em outra máquina/porta, é só editar `baseUrl` em **Variables** da collection.

### Organização em pastas

1. **1. Listagem** — GETs (lista todos, busca por ID, 404)
2. **2. Criação (POST)** — o primeiro POST já salva o `itemId` automaticamente numa variável, as próximas requests reaproveitam
3. **3. Atualização (PUT / PATCH)** — mostra a diferença entre substituir tudo e atualizar só um campo
4. **4. Remoção (DELETE)** — remover um item e esvaziar o carrinho
5. **5. Casos de erro (validação)** — 400 e 404 para praticar respostas negativas

### Fluxo recomendado para testar tudo

Rode as requests nesta ordem (a partir do carrinho vazio ou não):

1. `2. Criação (POST) → Criar item` (isso salva o `itemId`)
2. `1. Listagem → Listar todos`
3. `1. Listagem → Buscar item por ID`
4. `3. Atualização → PUT`
5. `3. Atualização → PATCH quantidade`
6. `3. Atualização → PATCH preço`
7. `4. Remoção → Remover item pelo ID`
8. `5. Casos de erro → (todos, para ver os 400 e 404)`

Ou use **Run collection** no Postman para executar tudo em sequência de uma vez.

### Testes automatizados (assertions)

Várias requests já têm **testes escritos** em `pm.test(...)`. Exemplos que aparecem na collection:

```javascript
pm.test('Status 200', () => pm.response.to.have.status(200));

pm.test('Resposta é um array', () => {
  const body = pm.response.json();
  pm.expect(body).to.be.an('array');
});

pm.test('Retorna o item criado com ID', () => {
  const body = pm.response.json();
  pm.expect(body).to.have.property('id');
});
```

Depois de rodar cada request, olha a aba **Test Results** para ver quais passaram/falharam. É ótimo material para aprender assertions.

---

## 🧪 O que dá pra praticar em testes

- ✅ **Status codes** (200, 201, 400, 404)
- ✅ **Validações no POST/PUT**: nome vazio, preço negativo, quantidade zero
- ✅ **404** em IDs inexistentes
- ✅ **PATCH parcial vs PUT completo** (excelente para explicar a diferença)
- ✅ **Chain de requests**: usar variável de collection preenchida por uma request anterior
- ✅ **Assertions em arrays** (verificar tamanho, campos de cada item)
- ✅ **Content-Type e headers**
- ✅ **Body JSON malformado** (tenta mandar `{` sem fechar e vê o que acontece)

### Ideias de exercícios extras

- Criar 5 itens diferentes, listar e conferir que `total_de_itens === 5`
- Fazer PATCH aumentando a quantidade e depois GET para verificar que persistiu
- Fazer DELETE e depois GET no mesmo ID esperando 404
- Testar boundary values: `quantidade: 1` (limite mínimo válido) e `quantidade: 0` (inválido)

---

## 🖥️ Frontend

Interface simples em **http://localhost:3000** que consome a mesma API. Permite:

- Adicionar item pelo formulário
- Editar (clica no ✏️)
- Remover (clica no 🗑️)
- Alterar quantidade com `+` e `−` (usa PATCH por baixo)
- Esvaziar carrinho inteiro

Tudo em JS puro com `fetch()` — sem React, sem build, sem instalação.

---

## 🗄️ "Banco de dados"

Os dados ficam em `backend/db.json`. É um arquivo JSON normal:

- Zero instalação/configuração
- Dá pra abrir e editar direto se quiser resetar estado
- Para começar do zero: apagar o conteúdo e deixar `{ "itens": [] }`

---

## 🔧 Dicas úteis

- Se a porta 3000 estiver ocupada: `PORT=4000 npm start`
- Para conferir se a API está no ar: `curl http://localhost:3000/api/itens`
- Se travar o carrinho com dados esquisitos, é só editar `backend/db.json` na mão
