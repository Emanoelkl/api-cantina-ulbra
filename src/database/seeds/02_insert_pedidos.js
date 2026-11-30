/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex("pedidos").del();
  await knex("pedidos").insert([
    { aluno_nome: "Emanoel", produto_id: 2, quantidade: 2, valor_total: 24.0 },
    { aluno_nome: "Max", produto_id: 1, quantidade: 2, valor_total: 20.0 },
    { aluno_nome: "Victor", produto_id: 1, quantidade: 2, valor_total: 20.0 },
    { aluno_nome: "Cayo", produto_id: 3, quantidade: 1, valor_total: 5.0 },
    { aluno_nome: "Jayme", produto_id: 5, quantidade: 5, valor_total: 10.0 },
  ]);
};
