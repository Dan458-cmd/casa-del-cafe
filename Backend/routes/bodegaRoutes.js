const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/bodegaController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");
const validarCampos =
    require("../middleware/validarCampos");

const {
    validarId,
    validarIdPartida,
    validarPesaje,
    validarFechaDiaria,
    validarActualizacionBodega
} = require("../validators/bodegaValidator");;

// ========================================
// STOCK
// ========================================

router.get(
    "/stock",
    verificarToken,
    verificarPermiso("bodega.ver"),
    controller.obtenerStock
);


// ========================================
// REPORTES
// ========================================

router.get(
    "/reporte/total",
    verificarToken,
    verificarPermiso("bodega.reportes"),
    controller.obtenerReporteTotal
);

router.get(
    "/reporte/merma-por-proceso",

    verificarToken,

    verificarPermiso(
        "bodega.reportes"
    ),

    controller.obtenerMermaPorProceso
);

router.get(
    "/reporte/diario",

    verificarToken,

    verificarPermiso(
        "bodega.reportes"
    ),

    validarFechaDiaria,

    validarCampos,

    controller.obtenerReporteDiario
);


// ========================================
// PESAJES
// ========================================

router.post(
    "/pesaje/:id",

    verificarToken,

    verificarPermiso(
        "bodega.editar"
    ),

    validarId,

    validarPesaje,

    validarCampos,

    controller.registrarPesaje
);

// ========================================
// CREAR REGISTRO DE BODEGA
// ========================================

router.post(
    "/",
    verificarToken,
    verificarPermiso("bodega.crear"),
    controller.crearBodega
);


// ========================================
// PRODUCCIÓN → BODEGA
// ========================================
router.post(
    "/desde-produccion/:id_partida",

    verificarToken,

    verificarPermiso(
        "produccion.enviar_bodega"
    ),

    validarIdPartida,

    validarCampos,

    controller.enviarDesdeProduccion
);

// ========================================
// CONSULTAR PARTIDA ESPECÍFICA
// ========================================

router.get(
    "/partida/:numero_partida",

    verificarToken,

    verificarPermiso(
        "bodega.ver"
    ),

    controller.obtenerPorNumeroPartida
);


// ========================================
// CONSULTAR BODEGA
// ========================================

router.get(
    "/",
    verificarToken,
    verificarPermiso("bodega.ver"),
    controller.obtenerBodega
);


// ========================================
// ACTUALIZAR BODEGA
// ========================================

router.put(
    "/:id",

    verificarToken,

    verificarPermiso(
        "bodega.editar"
    ),

    validarId,

    validarActualizacionBodega,

    validarCampos,

    controller.actualizarBodega
);


module.exports = router;