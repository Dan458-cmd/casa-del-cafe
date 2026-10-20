const express =
    require("express");

const router =
    express.Router();

const auditoriaController =
    require("../Controlador/auditoriaController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");    


// ========================================
// OBTENER HISTORIAL DE AUDITORÍA
// ========================================

router.get(
    "/",
    verificarToken,
    verificarPermiso("auditoria.ver"),
    auditoriaController.obtenerAuditoria
);

module.exports = router;