/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex("produtos").del();
  await knex("produtos").insert([
    { nome: "coxinha", categoria: "salgados", preco: 10.0, estoque: 4 },
    { nome: "pastel", categoria: "salgados", preco: 12.0, estoque: 2 },
    { nome: "fandangos", categoria: "bixcoitos", preco: 5.0, estoque: 10 },
    { nome: "trakinas", categoria: "bixcoitos", preco: 15.0, estoque: 5 },
    { nome: "brigadeiro", categoria: "doces", preco: 2.0, estoque: 10 },
    { nome: "hotdog", categoria: "especial", preco: 20.0, estoque: 0 },
  ]);
};
