const express =
    require("express");

const router =
    express.Router();

const sesionController =
    require("../Controlador/sesionController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");


// ========================================
// CONSULTAR HISTORIAL DE SESIONES
// ========================================

router.get(
    "/",
    verificarToken,
    verificarPermiso("sesiones.ver"),
    sesionController.obtenerSesiones
);


module.exports = router;