const db = require("../db");

const Auditoria = {

    // ========================================
    // REGISTRAR EVENTO DE AUDITORÍA
    // ========================================
    registrar: (datos, callback) => {

        const sql = `
            INSERT INTO auditoria (
                id_usuario,
                accion,
                modulo,
                descripcion
            )
            VALUES (?, ?, ?, ?)
        `;

        const valores = [
            datos.id_usuario,
            datos.accion,
            datos.modulo,
            datos.descripcion
        ];

        db.query(
            sql,
            valores,
            callback
        );
    },


    // ========================================
    // OBTENER HISTORIAL
    // ========================================
    obtenerTodos: (callback) => {

        const sql = `
            SELECT
                a.id,
                a.id_usuario,
                u.nombre AS usuario,
                u.correo,
                a.accion,
                a.modulo,
                a.descripcion,
                a.fecha
            FROM auditoria a
            LEFT JOIN usuarios u
                ON a.id_usuario = u.id
            ORDER BY a.fecha DESC
        `;

        db.query(
            sql,
            callback
        );
    }

};

module.exports = Auditoria;