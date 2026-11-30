const db = require("../database/connection.js");

module.exports = {
  async vendas(req, res) {
    try {
      const relatorio = await db("pedidos")
        .join("produtos", "pedidos.produto_id", "=", "produtos.id")
        .select("produtos.categoria")
        .sum({ total_vendido_R$: "pedidos.valor_total" })
        .sum({ total_quantidade: "pedidos.quantidade" })
        .count({ total_pedidos: "pedidos.id" })
        .groupBy("produtos.categoria");
      return res.status(200).json({ relatorio });
    } catch (error) {
      return res.status(500).json({ erro: "erro ao criar relatorio" });
    }
  },

  async top(req, res) {
    try {
      const produtos = await db("pedidos")
        .join("produtos", "pedidos.produto_id", "=", "produtos.id")
        .select("produtos.id", "produtos.nome")
        .sum({ total_quantidade: "pedidos.quantidade" })
        .sum({ total_vendido_R$: "pedidos.valor_total" })
        .groupBy("produtos.id", "produtos.nome")
        .orderBy("total_quantidade", "desc")
        .limit(5);
      return res.status(200).json(produtos);
    } catch (error) {
      return res.status(500).json({ erro: "erro ao criar relatorio" });
    }
  },

  async faturamento(req, res) {
    try {
      const { data_inicio, data_fim } = req.query;

      if (!data_inicio || !data_fim) {
        return res.status(400).json({
          error: "informe data_inicio e data_fim nos parametros",
        });
      }
      const relatorio = await db("pedidos")
        .whereBetween("created_at", [data_inicio, data_fim])
        .sum({ total_vendido_R$: "valor_total" })
        .first();
      const valor = Number(relatorio.total_vendido_R$) || 0;
      return res.status(200).json({
        periodo: {
          inicio: data_inicio,
          fim: data_fim,
        },
        total_vendido_R$: valor,
      });
    } catch (error) {
      return res.status(500).json({ erro: "erro ao criar relatorio" });
    }
  },
};
