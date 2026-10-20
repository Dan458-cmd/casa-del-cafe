const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/produccionController");

const verificarToken =
    require("../middleware/authMiddleware");

const verificarPermiso =
    require("../middleware/verificarPermiso");

const validarCampos =
    require("../middleware/validarCampos");

const {
    validarId,
    validarIdPartida,
    validarProduccion,
    validarActualizacionProduccion,
    validarRangoFechas,
    validarFechaDiaria
} = require("../validators/produccionValidator");


// ========================================
// REPORTES
// ========================================

// Producción total
router.get(
    "/reporte/total",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    controller.obtenerProduccionTotal
);


// Producción por tipo de proceso
router.get(
    "/reporte/por-proceso",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    controller.obtenerProduccionPorProceso
);


// Producción por rango de fechas
router.get(
    "/reporte/por-fechas",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    validarRangoFechas,
    validarCampos,
    controller.obtenerProduccionPorRangoFechas
);


// Total por rango de fechas
router.get(
    "/reporte/total-por-fechas",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    validarRangoFechas,
    validarCampos,
    controller.obtenerTotalPorRangoFechas
);


// Exportar Excel por rango
router.get(
    "/reporte/exportar-excel",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    validarRangoFechas,
    validarCampos,
    controller.exportarExcelPorFechas
);


// Reporte general
router.get(
    "/reporte/general",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    controller.reporteGeneral
);


// Reporte diario
router.get(
    "/reporte/diario",
    verificarToken,
    verificarPermiso("produccion.reportes"),
    validarFechaDiaria,
    validarCampos,
    controller.reporteDiario
);


// ========================================
// PARTIDAS PENDIENTES
// ========================================

router.get(
    "/pendientes",
    verificarToken,
    verificarPermiso("produccion.ver"),
    controller.obtenerPartidasPendientes
);


// ========================================
// ENVIAR / INCORPORAR A PRODUCCIÓN
// ========================================

router.put(
    "/enviar/:id_partida",
    verificarToken,
    verificarPermiso("produccion.crear"),
    validarIdPartida,
    validarCampos,
    controller.enviarAProduccion
);


// ========================================
// CRUD
// ========================================

// Ver todos
router.get(
    "/",
    verificarToken,
    verificarPermiso("produccion.ver"),
    controller.obtenerRegistros
);


// Ver uno
router.get(
    "/:id",
    verificarToken,
    verificarPermiso("produccion.ver"),
    validarId,
    validarCampos,
    controller.obtenerRegistroPorId
);


// Crear
router.post(
    "/",
    verificarToken,
    verificarPermiso("produccion.crear"),
    validarProduccion,
    validarCampos,
    controller.crearRegistro
);


// Editar
router.put(
    "/:id",
    verificarToken,
    verificarPermiso("produccion.editar"),
    validarId,
    validarActualizacionProduccion,
    validarCampos,
    controller.actualizarRegistro
);


// Eliminar
router.delete(
    "/:id",
    verificarToken,
    verificarPermiso("produccion.eliminar"),
    validarId,
    validarCampos,
    controller.eliminarRegistro
);


// ========================================
// EXPORTAR ROUTER
// ========================================

module.exports = router;