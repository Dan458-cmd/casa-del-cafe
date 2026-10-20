const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/despachosController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");
const validarCampos =
    require("../middleware/validarCampos");

const {
    validarIdBodega,
    validarDespacho,
    validarFechaDiaria
} = require("../validators/despachosValidator");




// ========================================
// Total general despachado
// ========================================

router.get(
    "/reporte/total",

    verificarToken,

    verificarPermiso(
        "despachos.reportes"
    ),

    controller.obtenerTotalDespachado
);


// ========================================
// Despachos por fecha
// ========================================

router.get(
    "/reporte/por-fecha",

    verificarToken,

    verificarPermiso(
        "despachos.reportes"
    ),

    controller.obtenerDespachosPorFecha
);

// ========================================
// Obtener despachos
// ========================================

router.get(
    "/",
    verificarToken,
    verificarPermiso("despachos.ver"),
    controller.obtenerDespachos
);


// ========================================
// Crear despacho desde Bodega
// ========================================
router.post(
    "/bodega/:id",

    verificarToken,

    verificarPermiso(
        "bodega.despachar"
    ),

    validarIdBodega,

    validarDespacho,

    validarCampos,

    controller.crearDespacho
);


// ========================================
// Reporte diario de Despachos
// ========================================

router.get(
    "/reporte/diario",

    verificarToken,

    verificarPermiso(
        "despachos.reportes"
    ),

    validarFechaDiaria,

    validarCampos,

    controller.obtenerReporteDiario
);

module.exports = router;
