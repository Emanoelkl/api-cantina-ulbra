const express = require("express");
const app = express();
const produtosRoutes = require("./routes/produtos.routes.js");

app.use(express.json());

app.use("/api/produtos", produtosRoutes);

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running http://localhost:${PORT}`);
});
