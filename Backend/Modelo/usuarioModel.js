const db = require("../db");

const Usuario = {

    crearUsuario: (nombre, correo, password, callback) => {

        const sql = `
            INSERT INTO usuarios
            (nombre, correo, password)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [nombre, correo, password],
            callback
        );

    },


    obtenerPorCorreo: (correo, callback) => {

        const sql = `
            SELECT *
            FROM usuarios
            WHERE correo = ?
        `;

        db.query(
            sql,
            [correo],
            callback
        );

    },


    // ==========================================
    // Obtener roles y permisos de un usuario
    // ==========================================

    obtenerRolesPermisos: (idUsuario, callback) => {

        const sql = `
            SELECT DISTINCT
                r.id AS id_rol,
                r.nombre AS rol,
                p.id AS id_permiso,
                p.nombre AS permiso

            FROM usuarios u

            INNER JOIN usuario_rol ur
                ON ur.id_usuario = u.id

            INNER JOIN roles r
                ON r.id = ur.id_rol

            LEFT JOIN rol_permiso rp
                ON rp.id_rol = r.id

            LEFT JOIN permisos p
                ON p.id = rp.id_permiso

            WHERE u.id = ?

            ORDER BY
                r.nombre,
                p.nombre
        `;

        db.query(
            sql,
            [idUsuario],
            callback
        );

    }

};

module.exports = Usuario;