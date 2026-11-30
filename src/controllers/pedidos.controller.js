const db = require("../database/connection.js");

module.exports = {
  async index(req, res) {
    try {
      const { aluno_nome } = req.query;
      const query = db("pedidos")
        .select("*")
        .orderBy("id", "asc")
        .limit(10)
        .offset(0);
      if (aluno_nome) {
        query.where("aluno_nome", aluno_nome);
      }
      const pedidos = await query;
      return res.status(200).json(pedidos);
    } catch (error) {
      return res.status(500).json({ erro: "Erro ao buscar pedidos" });
    }
  },

  async show(req, res) {
    try {
      const { id } = req.params;
      const pedido = await db("pedidos")
        .join("produtos", "pedidos.produto_id", "=", "produtos.id")
        .where("pedidos.id", id)
        .select("pedidos.*", "produtos.nome")
        .first();
      if (!pedido) {
        return res.status(404).json({ erro: "pedido não encontrado" });
      }
      return res.status(200).json(pedido);
    } catch (error) {
      return res.status(500).json({ erro: "Erro ao buscar pedido" });
    }
  },

  async store(req, res) {
    try {
      const { aluno_nome, produto_id, quantidade, valor_total } = req.body;
      const pedido = await db.transaction(async (trx) => {
        const produto = await trx("produtos").where({ id: produto_id }).first();
        if (!produto) {
          throw new Error("PRODUTO_NAO_ENCONTRADO");
        }
        if (!produto.ativo) {
          throw new Error("PRODUTO_INATIVO");
        }
        if (produto.estoque < quantidade) {
          throw new Error("ESTOQUE_INSUFICIENTE");
        }
        const preco_total = produto.preco * quantidade;
        await trx("produtos")
          .where({ id: produto_id })
          .decrement("estoque", quantidade);
        const [pedidoCriado] = await trx("pedidos")
          .insert({
            aluno_nome,
            produto_id,
            quantidade,
            valor_total: preco_total,
          })
          .returning("*");
        return pedidoCriado;
      });
      return res.status(201).json(pedido);
    } catch (error) {
      if (error.message === "PRODUTO_NAO_ENCONTRADO") {
        return res.status(404).json({ error: "produto não encontrado" });
      }
      if (error.message === "PRODUTO_INATIVO") {
        return res
          .status(400)
          .json({ error: "este produto não está ativo para venda" });
      }
      if (error.message === "ESTOQUE_INSUFICIENTE") {
        return res
          .status(409)
          .json({ error: "quantidade indisponível em estoque" });
      }
      return res.status(500).json({ error: "erro ao processar o pedido" });
    }
  },

  async destroy(req, res) {
    try {
      const { id } = req.params;
      await db.transaction(async (trx) => {
        const pedido = await trx("pedidos").where({ id }).first();
        if (!pedido) {
          throw new Error("PEDIDO_NAO_ENCONTRADO");
        }
        await trx("produtos")
          .where({ id: pedido.produto_id })
          .increment("estoque", pedido.quantidade);

        await trx("pedidos").where({ id }).del();
      });

      return res.status(204).send();
    } catch (error) {
      if (error.message === "PEDIDO_NAO_ENCONTRADO") {
        return res.status(404).json({ error: "pedido não encontrado" });
      }
      return res.status(500).json({ error: "erro ao cancelar o pedido" });
    }
  },
};
