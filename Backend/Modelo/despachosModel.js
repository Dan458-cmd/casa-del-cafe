const connection = require("../db");

const Despachos = {};


// ========================================
// Crear despacho
// ========================================

Despachos.crear = (datos, callback) => {

    const sql = `
        INSERT INTO despachos
        (
            fecha,

            peso_recibido_bodega,
            peso_despachado,

            peso_bruto,
            numero_sacos,
            peso_neto,

            direccion,
            tipo_proceso,

            numero_lote,
            numero_bodega,

            id_partida
        )

        VALUES (
            ?, ?,
            ?,
            ?, ?, ?,
            ?, ?,
            ?, ?,
            ?
        )
    `;


    connection.query(
        sql,
        [
            datos.fecha,

            datos.peso_recibido_bodega,
            datos.peso_despachado,

            // Compatibilidad temporal
            datos.peso_recibido_bodega,
            datos.numero_sacos,
            datos.peso_despachado,

            datos.direccion,
            datos.tipo_proceso,

            datos.numero_lote,
            datos.numero_bodega,

            datos.id_partida
        ],

        callback
    );

};

// ========================================
// Obtener todos los despachos
// ========================================

Despachos.obtenerTodos = (callback) => {

    const sql = `
        SELECT
            d.id,
            d.fecha,

            p.numero_partida,

            d.peso_recibido_bodega,
            d.peso_despachado,

            d.numero_sacos,

            d.direccion,
            d.tipo_proceso,

            d.numero_lote,
            d.numero_bodega,

            d.id_partida,
            p.estado

        FROM despachos d

        INNER JOIN partidas p
            ON d.id_partida = p.id

        ORDER BY
            d.fecha DESC,
            d.id DESC
    `;

    connection.query(
        sql,
        callback
    );

};

// ========================================
// Obtener reporte diario de Despachos
// ========================================

Despachos.obtenerReporteDiario = (
    fecha,
    callback
) => {

    const sql = `
        SELECT
            d.id,
            d.fecha,

            p.numero_partida,

            d.peso_recibido_bodega,
            d.numero_sacos,
            d.peso_despachado,

            d.tipo_proceso,
            d.numero_lote,
            d.numero_bodega,

            d.direccion,
            d.id_partida,

            p.estado

        FROM despachos d

        INNER JOIN partidas p
            ON d.id_partida = p.id

        WHERE DATE(d.fecha) = ?

        ORDER BY
            d.fecha ASC,
            d.id ASC
    `;


    connection.query(
        sql,
        [fecha],
        callback
    );

};

// ========================================
// RESUMEN GENERAL DE DESPACHOS
// ========================================

Despachos.obtenerResumenDashboard = (callback) => {

    const sql = `
        SELECT
            COALESCE(
                SUM(peso_despachado),
                0
            ) AS total_despachado
        FROM despachos
    `;

    connection.query(
        sql,
        callback
    );

};


// ========================================
// DESPACHOS AGRUPADOS POR FECHA
// ========================================

Despachos.obtenerDespachosPorFecha = (callback) => {

    const sql = `
        SELECT
            DATE(fecha) AS fecha,
            COALESCE(
                SUM(peso_despachado),
                0
            ) AS total
        FROM despachos
        GROUP BY DATE(fecha)
        ORDER BY DATE(fecha) ASC
    `;

    connection.query(
        sql,
        callback
    );

};
module.exports = Despachos;