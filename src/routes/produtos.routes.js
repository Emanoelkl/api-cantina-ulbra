const express = require("express");
const router = express.Router();
const produtosController = require("../controllers/produtos.controller.js");

router.get("/", produtosController.index);
router.get("/:id", produtosController.show);
router.post("/", produtosController.store);
router.put("/:id", produtosController.update);
router.delete("/:id", produtosController.destroy);

module.exports = router;
