exports.seed = async function (knex) {
  await knex("pedidos").del();
  await knex("produtos").del();
  await knex("sqlite_sequence").whereIn("name", ["pedidos", "produtos"]).del();
};
