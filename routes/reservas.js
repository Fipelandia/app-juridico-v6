const express = require('express');
const router = express.Router();
const reservaController = require("../controllers/reservaController");

// Disponibilidad por fecha (YYYY-MM-DD)
router.get('/disponibles', reservaController.getDisponibilidad);

// CRUD básico que ya tienes
router.get("/", reservaController.getReservas);
router.post("/", reservaController.createReserva);
router.put("/:id", reservaController.updateReserva);
router.delete("/:id", reservaController.deleteReserva);
router.get("/:id", reservaController.getById);

router.put("/:id/atendida", reservaController.marcarAtendida);


// Buscar por email (reservas.html)
router.get("/email/:email", reservaController.getByEmail);

module.exports = router;

