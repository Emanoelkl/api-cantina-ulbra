const express = require("express");
const router = express.Router();
const relatoriosController = require("../controllers/relatorios.controller.js");

router.get("/vendas-por-categoria", relatoriosController.vendas);
router.get("/top-produtos", relatoriosController.top);
router.get("/faturamento", relatoriosController.faturamento);

module.exports = router;
