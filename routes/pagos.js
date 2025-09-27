// routes/pagos.js
const express = require("express");
const router = express.Router();
const pagoController = require("../controllers/pagoController");
const transbankController = require("../controllers/transbankController");

// CRUD pagos
router.post("/", pagoController.crearPago);
router.put("/:id", pagoController.actualizarEstado);
router.get("/reserva/:reserva_id", pagoController.obtenerPorReserva);
router.delete("/:id", pagoController.eliminarPago);

// Comprobante por buy_order
router.get("/comprobante/:buy_order", pagoController.obtenerComprobante);

// Transbank
router.post("/iniciar", transbankController.iniciarPago);

// 👇 importante: aceptar tanto POST como GET para la confirmación
router.post("/confirmar", transbankController.confirmarPago);
router.get("/confirmar", transbankController.confirmarPago);

module.exports = router;

