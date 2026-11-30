const express = require("express");
const app = express();
const produtosRoutes = require("./routes/produtos.routes.js");
const pedidosRoutes = require("./routes/pedidos.routes.js");

app.use(express.json());

app.use("/api/produtos", produtosRoutes);
app.use("/api/pedidos", pedidosRoutes);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running http://localhost:${PORT}`);
});
