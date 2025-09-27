// routes/shipit.js
const express = require("express");
const router = express.Router();
const shipitController = require("../controllers/shipitController");

// Ruta para crear envío
router.post("/crear", shipitController.crearEnvio);

// Ruta para obtener tracking por ID
router.get("/tracking/:id", shipitController.obtenerTracking);

module.exports = router;
