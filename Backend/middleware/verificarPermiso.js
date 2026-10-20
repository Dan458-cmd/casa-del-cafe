const Usuario = require("../Modelo/usuarioModel");

function verificarPermiso(permisoRequerido) {

    return (req, res, next) => {

        // ==========================================
        // 1. Verificar usuario autenticado
        // ==========================================

        if (!req.usuario || !req.usuario.id) {

            return res.status(401).json({
                mensaje: "Usuario no autenticado"
            });

        }

        const idUsuario = req.usuario.id;


        // ==========================================
        // 2. Consultar roles y permisos
        // ==========================================

        Usuario.obtenerRolesPermisos(
            idUsuario,
            (err, resultados) => {

                if (err) {

                    console.error(
                        "Error al consultar permisos:",
                        err
                    );

                    return res.status(500).json({
                        mensaje:
                            "Error al verificar permisos"
                    });

                }


                // ==========================================
                // 3. Obtener permisos del usuario
                // ==========================================

                const permisos = resultados
                    .filter(fila => fila.permiso)
                    .map(fila => fila.permiso);


                // ==========================================
                // 4. Comprobar permiso requerido
                // ==========================================

                if (
                    !permisos.includes(
                        permisoRequerido
                    )
                ) {

                    return res.status(403).json({
                        mensaje:
                            "No tiene permiso para realizar esta acción"
                    });

                }


                // ==========================================
                // 5. Usuario autorizado
                // ==========================================

                req.permisos = permisos;

                next();

            }
        );

    };

}

module.exports = verificarPermiso;