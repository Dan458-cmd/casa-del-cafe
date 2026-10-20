const db = require("../db");

const ConciliacionBodega = {

    // ========================================
    // CREAR CONCILIACIÓN
    // ========================================

    crear: (datos, callback) => {

        const sql = `
            INSERT INTO conciliaciones_bodega (
                id_bodega,
                id_partida,
                id_usuario,
                sacos_sistema,
                sacos_fisicos,
                peso_sistema,
                peso_fisico,
                diferencia_libras,
                estado,
                observacion
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const valores = [
            datos.id_bodega,
            datos.id_partida,
            datos.id_usuario,
            datos.sacos_sistema,
            datos.sacos_fisicos,
            datos.peso_sistema,
            datos.peso_fisico,
            datos.diferencia_libras,
            datos.estado,
            datos.observacion || null
        ];

        db.query(
            sql,
            valores,
            callback
        );
    },


    // ========================================
    // OBTENER HISTORIAL DE UNA PARTIDA
    // ========================================

    obtenerPorPartida: (
        idPartida,
        callback
    ) => {

        const sql = `
            SELECT
                cb.*,
                u.nombre AS usuario
            FROM conciliaciones_bodega cb

            INNER JOIN usuarios u
                ON u.id = cb.id_usuario

            WHERE cb.id_partida = ?

            ORDER BY cb.fecha DESC
        `;

        db.query(
            sql,
            [idPartida],
            callback
        );
    }

};

module.exports = ConciliacionBodega;