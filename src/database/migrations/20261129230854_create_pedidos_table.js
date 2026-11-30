/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("pedidos", (table) => {
    table.increments("id").primary();
    table.string("aluno_nome", 100).notNullable();
    table
      .integer("produto_id")
      .notNullable()
      .references("id")
      .inTable("produtos")
      .onDelete("RESTRICT");
    table.integer("quantidade").notNullable();
    table.timestamps(true, true);
    table.decimal("valor_total", 8, 2).notNullable();
    table.check("?? >= 1", ["quantidade"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("pedidos");
};
