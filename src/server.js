const express = require("express");
const app = express();
const produtosRoutes = require("./routes/produtos.routes.js");
const pedidosRoutes = require("./routes/pedidos.routes.js");
const relatoriosRoutes = require("./routes/relatorios.routes.js");

app.use(express.json());

app.use("/api/produtos", produtosRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/relatorios", relatoriosRoutes);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running http://localhost:${PORT}`);
});
