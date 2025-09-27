const express = require("express");
const router = express.Router();
const chilexpressController = require("../controllers/chilexpressController");

// Crear orden de transporte
router.post("/crear-orden", chilexpressController.crearOrden);

// Tracking por número de orden - CAMBIADO A GET
router.get("/tracking/orden/:ordenNumero", chilexpressController.obtenerTrackingPorOrden);

// Tracking por referencia - CAMBIADO A GET  
router.get("/tracking/referencia/:referencia", chilexpressController.obtenerTrackingPorReferencia);

// Historial de envío
router.get("/historial/:ordenNumero", chilexpressController.obtenerHistorialEnvio);

// Obtener regiones
router.get("/regiones", chilexpressController.obtenerRegiones);

// Obtener comunas de una región
router.get("/comunas/:regionId", chilexpressController.obtenerComunas);

module.exports = router;