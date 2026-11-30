const express = require("express");
const router = express.Router();
const pedidosController = require("../controllers/pedidos.controller.js");

router.get("/", pedidosController.index);
router.get("/:id", pedidosController.show);
router.post("/", pedidosController.store);
router.delete("/:id", pedidosController.destroy);

module.exports = router;
