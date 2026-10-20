const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/conciliacionBodegaController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");


// ========================================
// CREAR CONCILIACIÓN FÍSICA
// ========================================

router.post(
    "/",
    verificarToken,
    verificarPermiso("bodega.conciliar"),
    controller.crear
);


// ========================================
// HISTORIAL DE CONCILIACIONES
// ========================================

router.get(
    "/partida/:id_partida",
    verificarToken,
    verificarPermiso("bodega.ver"),
    controller.obtenerPorPartida
);


module.exports = router;