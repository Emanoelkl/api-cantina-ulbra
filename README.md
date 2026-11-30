# API CANTINA ULBRA

API REST desenvolvida com o objetivo de construir o back-end de uma aplicação real, aplicando na prática: Express com rotas isoladas via express.Router(), Knex.js como Query Builder, migrations, seeds, relacionamento entre tabelas, validação de regras de negócio, transações e relatórios com agregação.

Feito por **[Emanoel Espindola Ramires](https://github.com/Emanoelkl)**

---

## Tecnologias Utilizadas

- **Node.js** — Ambiente de execução JavaScript
- **Express** — Framework web para construção das rotas e middlewares
- **Knex.js** — Query Builder SQL e gerenciamento de migrations/seeds
- **SQLite3** — Banco de dados relacional embutido (com integridade referencial ativa via `PRAGMA foreign_keys = ON`)

---

## Instalação e Configuração

### 1. Instalar as dependências

Clone o repositório, acesse a pasta do projeto e instale os pacotes necessários:

```bash
npm install
```

### 2. Criar as tabelas do banco de dados

Execute as _migrations_ para gerar a estrutura do banco SQLite:

```bash
npx knex migrate:latest
```

### 3. Popular o banco de dados

Execute as _seeds_ para inserir os registros iniciais de teste:

```bash
npx knex seed:run
```

### 4. Iniciar o servidor

Inicie a aplicação:

```bash
npm start
```

---

## Uso de Transactions no Knex

As transações (`knex.transaction`) foram utilizadas para garantir a **atomicidade e a integridade dos dados** ("tudo ou nada") nas operações críticas que envolvem múltiplas tabelas simultaneamente:

1. **Criação de Pedidos (`POST /api/pedidos`):**
   - **Onde:** Na validação do produto, cálculo do valor total, baixa de estoque e inserção do pedido.
   - **Por quê:** Garante que o pedido só seja registrado se o produto existir, estiver ativo (`R1`) e possuir estoque suficiente (`R2`), descontando a quantidade do estoque na mesma operação (`R4`). Caso qualquer validação falhe ou ocorra um erro no banco, o _rollback_ automático impede pedidos inválidos ou estoque negativo.

2. **Cancelamento/Exclusão de Pedidos (`DELETE /api/pedidos/:id`):**
   - **Onde:** Na busca do pedido, devolução da quantidade ao estoque do produto e exclusão do registro do pedido.
   - **Por quê:** Garante que a regra `R3` (estorno de estoque) seja cumprida integralmente. Se ocorrer falha ao deletar o pedido ou ao atualizar o produto, nenhuma das alterações é confirmada, evitando divergências entre os pedidos ativos e o saldo em estoque.

---

## Documentação dos Endpoints

### 1. Produtos

| Método   | Rota                | Descrição                                                                          | Exemplo de Requisição                                                                     | Exemplo de Resposta                                                                                              |
| :------- | :------------------ | :--------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/produtos`     | Lista todos os produtos com filtros opcionais (`?categoria=...&ativo=true`).       | `GET /api/produtos?categoria=Salgados&ativo=true`                                         | **200 OK**<br>`[{"id": 1, "nome": "Coxinha", "categoria": "Salgados", "preco": 6.5, "estoque": 20, "ativo": 1}]` |
| `GET`    | `/api/produtos/:id` | Retorna um produto específico pelo ID. Retorna `404` se não existir.               | `GET /api/produtos/1`                                                                     | **200 OK**<br>`{"id": 1, "nome": "Coxinha", "categoria": "Salgados", "preco": 6.5, "estoque": 20, "ativo": 1}`   |
| `POST`   | `/api/produtos`     | Cria um novo produto. Valida campos obrigatórios (`400`) e nome duplicado (`409`). | **Body:**<br>`{"nome": "Refri", "categoria": "Bebidas", "preco": 8.0, "estoque": 15}`     | **201 Created**<br>`{"id": 2, "nome": "Refri", "categoria": "Bebidas", "preco": 8.0, "estoque": 15, "ativo": 1}` |
| `PUT`    | `/api/produtos/:id` | Atualiza os dados de um produto existente, incluindo o status `ativo`.             | **Body:**<br>`{"nome": "Coxinha de Frango", "preco": 7.0, "estoque": 25, "ativo": false}` | **200 OK**<br>`{"id": 1, "nome": "Coxinha de Frango", "preco": 7.0, "estoque": 25, "ativo": 0}`                  |
| `DELETE` | `/api/produtos/:id` | Remove um produto. Bloqueia com `409` se estiver vinculado a pedidos.              | `DELETE /api/produtos/1`                                                                  | **204 No Content** _(ou `409 Conflict` se houver pedidos vinculados)_                                            |

---

### 2. Pedidos

| Método   | Rota               | Descrição                                                                                           | Exemplo de Requisição                                                          | Exemplo de Resposta                                                                                                                      |
| :------- | :----------------- | :-------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/pedidos`     | Lista pedidos com paginação obrigatória (`limit` e `offset`) e filtro opcional por `nome` do aluno. | `GET /api/pedidos?aluno_nome=Lucas`                                            | **200 OK**<br>`[{"id": 1, "aluno_nome": "Lucas Silva", "produto_id": 1, "quantidade": 2, "valor_total": 13.0}]`                          |
| `GET`    | `/api/pedidos/:id` | Retorna os detalhes de um pedido específico incluindo o nome do produto via `JOIN`.                 | `GET /api/pedidos/1`                                                           | **200 OK**<br>`{"id": 1, "aluno_nome": "Lucas Silva", "produto_id": 1, "produto_nome": "Coxinha", "quantidade": 2, "valor_total": 13.0}` |
| `POST`   | `/api/pedidos`     | Cria um pedido validando produto ativo, estoque e descontando saldo via _transaction_.              | **Body:**<br>`{"aluno_nome": "Lucas Silva", "produto_id": 1, "quantidade": 2}` | **201 Created**<br>`{"id": 1, "aluno_nome": "Lucas Silva", "produto_id": 1, "quantidade": 2, "valor_total": 13.0}`                       |
| `DELETE` | `/api/pedidos/:id` | Exclui o pedido e devolve a quantidade ao estoque do produto via _transaction_.                     | `DELETE /api/pedidos/1`                                                        | **204 No Content**                                                                                                                       |

---

### 3. Relatórios

| Método | Rota                                   | Descrição                                                                                                             | Exemplo de Requisição                                                        | Exemplo de Resposta                                                                                                      |
| :----- | :------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/relatorios/vendas-por-categoria` | Retorna o total vendido em reais e a quantidade de itens/pedidos agrupados por categoria (`groupBy`, `sum`, `count`). | `GET /api/relatorios/vendas-por-categoria`                                   | **200 OK**<br>`[{"categoria": "Lanches", "total_vendido_R$": "R$ 130,00", "total_quantidade": 20, "total_pedidos": 12}]` |
| `GET`  | `/api/relatorios/top-produtos`         | Lista os 5 produtos mais vendidos com nome e total vendido.                                                           | `GET /api/relatorios/top-produtos`                                           | **200 OK**<br>`[{"nome": "Coxinha", "total_quantidade": 45, "total_vendido_R$": "R$ 292,50"}]`                           |
| `GET`  | `/api/relatorios/faturamento`          | Calcula a soma de `valor_total` em um intervalo de datas (`whereBetween`).                                            | `GET /api/relatorios/faturamento?data_inicio=2026-11-01&data_fim=2026-11-30` | **200 OK**<br>`{"periodo": {"inicio": "2026-11-01", "fim": "2026-11-30"}, "total_vendido_R$": "R$ 540,00"}`              |

---

## Testando a API com REST Client (VS Code)

O projeto inclui o arquivo **`requests.http`** na raiz com todas as requisições prontas para testar cada rota, validação e regra de negócio diretamente pelo VS Code.

### Como executar os testes:

1. No VS Code, abra a aba de Extensões e instale a extensão **REST Client** (de _Huachao Mao_).
2. Certifique-se de que o servidor esteja rodando (`npm start`).
3. Abra o arquivo **`requests.html`** no editor.
4. Clique em **`Send Request`** logo acima de qualquer requisição para executá-la e visualizar o status code e o JSON de resposta na aba lateral.

---
