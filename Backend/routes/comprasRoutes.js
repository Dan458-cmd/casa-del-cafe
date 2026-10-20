const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/comprasController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");

const validarCampos =
    require("../middleware/validarCampos");

const {
    validarCompra,
    validarIdPartida
} = require("../validators/comprasValidator");

// ========================================
// Total general comprado
// ========================================

router.get(
    "/reporte/total",

    verificarToken,

    verificarPermiso(
        "compras.reportes"
    ),

    controller.obtenerTotalComprado
);

// ========================================
// Estado general de partidas
// ========================================

router.get(
    "/reporte/estado-partidas",

    verificarToken,

    verificarPermiso(
        "compras.reportes"
    ),

    controller.obtenerEstadoPartidas
);

// ========================================
// Reporte diario
// ========================================

router.get(
    "/reporte/diario",

    verificarToken,

    verificarPermiso(
        "compras.reportes"
    ),

    controller.obtenerReporteDiario
);


// ========================================
// Registrar compra
// ========================================

router.post(
    "/",

    verificarToken,

    verificarPermiso(
        "compras.crear"
    ),

    validarCompra,

    validarCampos,

    controller.crearCompra
);


// ========================================
// Compras pendientes
// ========================================

router.get(
    "/pendientes",

    verificarToken,

    verificarPermiso(
        "compras.ver"
    ),

    controller.obtenerComprasPendientes
);


// ========================================
// Enviar a Producción
// ========================================

router.put(
    "/enviar/:id_partida",

    verificarToken,

    verificarPermiso(
        "compras.enviar_produccion"
    ),

    validarIdPartida,

    validarCampos,

    controller.enviarAProduccion
);


module.exports = router;