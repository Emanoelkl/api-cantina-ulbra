const db = require("../database/connection.js");

module.exports = {
  async index(req, res) {
    try {
      const { categoria, ativo } = req.query;
      const query = db("produtos")
        .select("*")
        .orderBy("id", "asc")
        .limit(10)
        .offset(0);
      if (categoria) {
        query.where("categoria", categoria);
      }
      if (ativo !== undefined) {
        const isAtivo = ativo === "true" || ativo === "1";
        query.where("ativo", isAtivo);
      }
      const produtos = await query;
      return res.status(200).json(produtos);
    } catch (error) {
      return res.status(500).json({ erro: "Erro ao buscar produtos" });
    }
  },

  async show(req, res) {
    try {
      const { id } = req.params;
      const produto = await db("produtos").where({ id });
      if (!produto) {
        return res.status(404).json({ erro: "produto não encontrado" });
      }
      return res.status(200).json(produto);
    } catch (error) {
      return res.status(500).json({ erro: "Erro ao buscar produto" });
    }
  },

  async store(req, res) {
    try {
      const { nome, categoria, preco, estoque } = req.body;
      if (!nome || !categoria || !preco || estoque === undefined) {
        return res.status(400).json({ error: "preencha todos os campos" });
      }
      const duplicado = await db("produtos").where({ nome }).first();
      if (duplicado) {
        return res.status(409).json({ erro: "produto ja existe" });
      }
      const [id] = await db("produtos").insert({
        nome,
        categoria,
        preco,
        estoque,
      });
      return res.status(201).json({ message: "produto criado", nome });
    } catch (error) {
      return res.status(500).json({ erro: "erro ao criar produto" });
    }
  },

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const deletado = await db("produtos").where({ id }).del();
      if (!deletado) {
        return res.status(400).json({ erro: "produto não encontrado" });
      }
      return res.status(204).send();
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT") {
        return res
          .status(409)
          .json({ erro: "não foi possivel deletar, produto em uso" });
      }
      return res.status(500).json({ erro: "erro ao deletar produto" });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, categoria, preco, estoque, ativo } = req.body;
      const atualizado = await db("produtos").where({ id }).update({
        nome,
        categoria,
        preco,
        estoque,
        ativo,
      });
      if (!atualizado) {
        return res.status(400).json({ erro: "produto não encontrado" });
      }
      return res.status(200).json({ message: "produto atualizado" });
    } catch (error) {
      return res.status(500).json({ error: "erro ao atualizar produto" });
    }
  },
};
