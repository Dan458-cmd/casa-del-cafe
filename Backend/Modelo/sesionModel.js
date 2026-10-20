const db = require("../db");

const Sesion = {

    // ========================================
// CERRAR SESIONES ANTERIORES DEL USUARIO
// ========================================

cerrarSesionesAnteriores: (idUsuario, callback) => {

    const sql = `
        UPDATE sesiones
        SET
            fecha_fin = NOW(),
            activa = 0
        WHERE id_usuario = ?
          AND activa = 1
          AND fecha_fin IS NULL
    `;

    db.query(
        sql,
        [idUsuario],
        callback
    );

},

    // ========================================
    // REGISTRAR INICIO DE SESIÓN
    // ========================================

    crear: (idUsuario, callback) => {

        const sql = `
            INSERT INTO sesiones (
                id_usuario,
                fecha_inicio,
                fecha_fin,
                activa
            )
            VALUES (?, NOW(), NULL, 1)
        `;

        db.query(
            sql,
            [idUsuario],
            callback
        );

    },


    // ========================================
    // CERRAR SESIÓN
    // ========================================

    cerrar: (idSesion, idUsuario, callback) => {

        const sql = `
            UPDATE sesiones
            SET
                fecha_fin = NOW(),
                activa = 0
            WHERE id = ?
              AND id_usuario = ?
              AND activa = 1
        `;

        db.query(
            sql,
            [
                idSesion,
                idUsuario
            ],
            callback
        );

    },

    // ========================================
// CERRAR SESIONES VENCIDAS
// ========================================

cerrarSesionesVencidas: (minutos, callback) => {

    const sql = `
        UPDATE sesiones
        SET
            fecha_fin = DATE_ADD(
                fecha_inicio,
                INTERVAL ? MINUTE
            ),
            activa = 0
        WHERE activa = 1
          AND fecha_fin IS NULL
          AND fecha_inicio < DATE_SUB(
              NOW(),
              INTERVAL ? MINUTE
          )
    `;

    db.query(
        sql,
        [minutos, minutos],
        callback
    );

},

// ========================================
// CERRAR SESIONES EXPIRADAS
// ========================================

cerrarSesionesVencidas: (callback) => {

    const sql = `
        UPDATE sesiones
        SET
            fecha_fin = DATE_ADD(
                fecha_inicio,
                INTERVAL 8 HOUR
            ),
            activa = 0
        WHERE activa = 1
          AND fecha_fin IS NULL
          AND fecha_inicio <= DATE_SUB(
              NOW(),
              INTERVAL 8 HOUR
          )
    `;

    db.query(sql, callback);
},


// ========================================
// VERIFICAR SESIÓN ACTIVA
// ========================================

verificarSesionActiva: (idSesion, idUsuario, callback) => {

    const sql = `
        SELECT id
        FROM sesiones
        WHERE id = ?
          AND id_usuario = ?
          AND activa = 1
          AND fecha_fin IS NULL
          AND fecha_inicio > DATE_SUB(
              NOW(),
              INTERVAL 8 HOUR
          )
        LIMIT 1
    `;

    db.query(
        sql,
        [idSesion, idUsuario],
        callback
    );
},
    // ========================================
    // OBTENER SESIONES
    // ========================================

    obtenerTodos: (callback) => {

        const sql = `
            SELECT
                s.id,
                s.id_usuario,
                u.nombre AS usuario,
                u.correo,
                s.fecha_inicio,
                s.fecha_fin,
                s.activa

            FROM sesiones s

            INNER JOIN usuarios u
                ON u.id = s.id_usuario

            ORDER BY s.fecha_inicio DESC
        `;

        db.query(
            sql,
            callback
        );

    }

};

module.exports = Sesion;