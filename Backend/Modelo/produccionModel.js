const db = require("../db");

const Produccion = {

    // ==========================================
    // CREAR REGISTRO DE PRODUCCIÓN
    // ==========================================
    crear: (data, callback) => {

        const query = `
            INSERT INTO produccion (
                id_partida,
                fecha,
                numero_partida,
                tipo_proceso,
                peso_bruto,
                peso_neto
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(
            query,
            [
                data.id_partida,
                data.fecha,
                data.numero_partida,
                data.tipo_proceso,
                data.peso_bruto,
                data.peso_neto
            ],
            callback
        );

    },


    // ==========================================
    // VERIFICAR SI LA PARTIDA YA FUE REGISTRADA
    // ==========================================
    verificarPartidaRegistrada: (idPartida, callback) => {

        const query = `
            SELECT id
            FROM produccion
            WHERE id_partida = ?
            LIMIT 1
        `;

        db.query(
            query,
            [idPartida],
            callback
        );

    },


    // ==========================================
    // OBTENER TODOS LOS REGISTROS ACTIVOS
    // ==========================================
   obtenerTodos: (callback) => {

    const query = `
        SELECT
            p.id,
            p.id_partida,
            p.fecha,
            p.numero_partida,
            p.tipo_proceso,
            p.peso_bruto,
            p.peso_neto,

            c.cliente,
            c.estado

        FROM produccion p

        INNER JOIN compras c
            ON p.id_partida = c.id_partida

        WHERE c.estado = 'En Producción'
          AND p.eliminado = 0

        ORDER BY p.fecha DESC
    `;

    db.query(
        query,
        callback
    );

},


    // ==========================================
    // ACTUALIZAR PRODUCCIÓN
    // ==========================================
    actualizar: (id, datos, callback) => {

        const query = `
            UPDATE produccion
            SET
                fecha = ?,
                numero_partida = ?,
                tipo_proceso = ?,
                peso_bruto = ?,
                peso_neto = ?
            WHERE id = ?
        `;

        db.query(
            query,
            [
                datos.fecha,
                datos.numero_partida,
                datos.tipo_proceso,
                datos.peso_bruto,
                datos.peso_neto,
                id
            ],
            callback
        );

    },


    // ==========================================
    // ELIMINAR PRODUCCIÓN
    // ==========================================
    eliminar: (id, callback) => {

    const query = `
        UPDATE produccion
        SET eliminado = 1
        WHERE id = ?
    `;

    db.query(
        query,
        [id],
        callback
    );

},


    // ==========================================
    // OBTENER PRODUCCIÓN POR ID
    // ==========================================
    obtenerPorId: (id, callback) => {

        const query = `
            SELECT
                id,
                id_partida,
                fecha,
                numero_partida,
                tipo_proceso,
                peso_bruto,
                peso_neto
            FROM produccion
            WHERE id = ?
        `;

        db.query(
            query,
            [id],
            callback
        );

    },


    // ==========================================
    // REPORTE: PRODUCCIÓN TOTAL
    // ==========================================
    obtenerProduccionTotal: (callback) => {

    const query = `
        SELECT
            COALESCE(SUM(peso_neto), 0) AS total_produccion
        FROM produccion
        WHERE eliminado = 0
    `;

    db.query(query, callback);

},
    // ==========================================
// REPORTE: PRODUCCIÓN POR TIPO DE PROCESO
// ==========================================
obtenerProduccionPorProceso: (callback) => {

    const query = `
        SELECT
            tipo_proceso,
            SUM(peso_neto) AS total
        FROM produccion
        WHERE eliminado = 0
        GROUP BY tipo_proceso
        ORDER BY tipo_proceso
    `;

    db.query(
        query,
        callback
    );

},


    // ==========================================
    // REPORTE: PRODUCCIÓN POR RANGO DE FECHAS
    // ==========================================
    obtenerProduccionPorRangoFechas:
    (fechaInicio, fechaFin, callback) => {

    const query = `
        SELECT
            fecha,
            SUM(peso_neto) AS total
        FROM produccion
        WHERE fecha BETWEEN ? AND ?
          AND eliminado = 0
        GROUP BY fecha
        ORDER BY fecha
    `;

    db.query(
        query,
        [
            fechaInicio,
            fechaFin
        ],
        callback
    );

},




    // ==========================================
    // REPORTE: TOTAL POR RANGO DE FECHAS
    // ==========================================
   obtenerTotalPorRangoFechas:
    (fechaInicio, fechaFin, callback) => {

    const query = `
        SELECT
            COALESCE(SUM(peso_neto), 0) AS total
        FROM produccion
        WHERE fecha BETWEEN ? AND ?
          AND eliminado = 0
    `;

    db.query(
        query,
        [
            fechaInicio,
            fechaFin
        ],
        callback
    );

},


// ==========================================
// REPORTE EXCEL: DETALLE POR RANGO DE FECHAS
// ==========================================
obtenerDetallePorRangoFechas:
    (fechaInicio, fechaFin, callback) => {

    const query = `
        SELECT
            p.fecha,
            p.numero_partida,
            c.cliente,
            p.tipo_proceso,
            p.peso_bruto,
            (p.peso_bruto / 100) AS quintales,
            p.peso_neto
        FROM produccion p
        INNER JOIN compras c
            ON p.id_partida = c.id_partida
        WHERE p.fecha BETWEEN ? AND ?
          AND p.eliminado = 0
        ORDER BY
            p.fecha ASC,
            p.numero_partida ASC
    `;

    db.query(
        query,
        [
            fechaInicio,
            fechaFin
        ],
        callback
    );

},

// ==========================================
// REPORTE EXCEL: RESUMEN POR PROCESO
// ==========================================
obtenerResumenPorProcesoYFechas:
    (fechaInicio, fechaFin, callback) => {

    const query = `
        SELECT
            tipo_proceso,
            COUNT(*) AS cantidad_partidas,
            COALESCE(SUM(peso_neto), 0) AS total_producido
        FROM produccion
        WHERE fecha BETWEEN ? AND ?
          AND eliminado = 0
        GROUP BY tipo_proceso
        ORDER BY tipo_proceso
    `;

    db.query(
        query,
        [
            fechaInicio,
            fechaFin
        ],
        callback
    );

},

    // ==========================================
// OBTENER PARTIDAS PENDIENTES
// ==========================================
obtenerPendientes: (callback) => {

    const query = `
        SELECT
            c.id_partida,
            c.numero_partida,
            c.fecha,
            c.cliente,
            c.peso_bruto,
            (c.peso_bruto / 100) AS quintales,
            c.peso_neto,
            c.estado
        FROM compras c

        WHERE c.estado = 'En Producción'

        AND NOT EXISTS (

            SELECT 1
            FROM produccion p

            WHERE p.id_partida = c.id_partida
              AND p.eliminado = 0

        )

        ORDER BY c.fecha ASC
    `;

    db.query(query, callback);

},


    // ========================================
// REPORTE GENERAL DE PRODUCCIÓN
// ========================================

reporteGeneral: (callback) => {

    const query = `
        SELECT
            p.id,
            p.fecha,
            p.numero_partida,
            p.tipo_proceso,
            p.peso_bruto,
            p.peso_neto,

            (p.peso_bruto / 100) AS quintales,

            c.cliente,
            c.estado

        FROM produccion p

        INNER JOIN compras c
            ON p.id_partida = c.id_partida

        WHERE p.eliminado = 0

        ORDER BY
            p.fecha DESC,
            p.id DESC
    `;

    db.query(
        query,
        callback
    );

},


// ========================================
// REPORTE DIARIO DE PRODUCCIÓN
// ========================================

reporteDiario: (fecha, callback) => {

    const query = `
        SELECT
            p.id,
            p.fecha,
            p.numero_partida,
            p.tipo_proceso,
            p.peso_bruto,
            p.peso_neto,

            (p.peso_bruto / 100) AS quintales,

            c.cliente,
            c.estado

        FROM produccion p

        INNER JOIN compras c
            ON p.id_partida = c.id_partida

        WHERE DATE(p.fecha) = ?
          AND p.eliminado = 0

        ORDER BY
            p.fecha ASC,
            p.id ASC
    `;

    db.query(
        query,
        [fecha],
        callback
    );

},

};




// ==========================================
// EXPORTAR MODELO
// ==========================================
module.exports = Produccion;