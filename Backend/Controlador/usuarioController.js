const Usuario = require("../Modelo/usuarioModel");
const bcrypt = require("bcrypt");
const Sesion = require("../Modelo/sesionModel");
const eventManager =
    require("../patterns/observer/eventManagerInstance");
require("dotenv").config();
exports.registrarUsuario = async (req, res) => {

  const { nombre, correo, password } = req.body;

  try {

    // Cifrar contraseña
    const passwordHash =
      await bcrypt.hash(password, 10);

    Usuario.crearUsuario(
      nombre,
      correo,
      passwordHash,
      (err, resultado) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          mensaje: "Usuario registrado correctamente"
        });

      }
    );

  } catch (error) {

    res.status(500).json(error);

  }

};

const jwt = require("jsonwebtoken");



exports.loginUsuario = (req, res) => {

    const { correo, password } = req.body;

    Usuario.obtenerPorCorreo(
        correo,
        async (err, resultado) => {

            if (err) {

                console.error(
                    "Error al buscar usuario:",
                    err
                );

                return res.status(500).json({
                    mensaje: "Error interno del servidor"
                });
            }


            if (resultado.length === 0) {

                return res.status(404).json({
                    mensaje: "Usuario no encontrado"
                });
            }


            const usuario = resultado[0];


            // ======================================
            // VALIDAR CONTRASEÑA
            // ======================================

            const passwordValida =
                await bcrypt.compare(
                    password,
                    usuario.password
                );


            if (!passwordValida) {

                return res.status(401).json({
                    mensaje: "Contraseña incorrecta"
                });
            }


            // ======================================
            // OBTENER ROLES Y PERMISOS
            // ======================================

            Usuario.obtenerRolesPermisos(
                usuario.id,
                (err, filas) => {

                    if (err) {

                        console.error(
                            "Error al obtener roles:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al obtener roles del usuario"
                        });
                    }


                    // Evitar roles repetidos
                    const roles = [
                        ...new Set(
                            filas.map(
                                fila => fila.rol
                            )
                        )
                    ];


                    // Evitar permisos repetidos
                    const permisos = [
                        ...new Set(
                            filas
                                .filter(
                                    fila => fila.permiso
                                )
                                .map(
                                    fila => fila.permiso
                                )
                        )
                    ];


                    // ======================================
                    // CREAR TOKEN JWT
                    // ======================================

                    


                    // ======================================
                    // RESPUESTA
                    // ======================================

                   // ======================================
// REGISTRAR SESIÓN
// ======================================
// ======================================
// CERRAR SESIONES ANTERIORES
// ======================================

Sesion.cerrarSesionesAnteriores(
    usuario.id,
    (errorCierre) => {

        if (errorCierre) {

            console.error(
                "Error al cerrar sesiones anteriores:",
                errorCierre
            );

            return res.status(500).json({
                mensaje:
                    "Error al actualizar las sesiones del usuario"
            });
        }

        // ======================================
        // REGISTRAR NUEVA SESIÓN
        // ======================================

        Sesion.crear(
            usuario.id,
            (err, resultadoSesion) => {

                if (err) {

                    console.error(
                        "Error al registrar sesión:",
                        err
                    );

                    return res.status(500).json({
                        mensaje:
                            "Error al registrar la sesión"
                    });
                }

                // ======================================
                // CREAR JWT CON ID DE SESIÓN
                // ======================================

                const idSesion =
                    resultadoSesion.insertId;

                const token = jwt.sign(
                    {
                        id: usuario.id,
                        correo: usuario.correo,
                        id_sesion: idSesion
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "8h"
                    }
                );

                // ======================================
                // AUDITORÍA
                // ======================================

                eventManager.notificar({
                    id_usuario: usuario.id,
                    accion: "INICIAR_SESION",
                    modulo: "SESIONES",
                    descripcion:
                        "Inició sesión en el sistema"
                });

                // ======================================
                // RESPUESTA
                // ======================================

                return res.json({

                    mensaje: "Login exitoso",

                    token,

                    sesion: {
                        id: idSesion
                    },

                    usuario: {
                        id: usuario.id,
                        nombre: usuario.nombre,
                        correo: usuario.correo,
                        roles,
                        permisos
                    }

                });

            }
        );

    }
);

                }
            );

        }
    );

};

// ========================================
// CERRAR SESIÓN
// ========================================

exports.logoutUsuario = (req, res) => {

    const { id_sesion } = req.body;

    const idUsuario =
        req.usuario.id;


    if (!id_sesion) {

        return res.status(400).json({
            mensaje:
                "El ID de sesión es obligatorio"
        });

    }


    Sesion.cerrar(
        id_sesion,
        idUsuario,
        (err, resultado) => {

            if (err) {

                console.error(
                    "Error al cerrar sesión:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al cerrar la sesión"
                });

            }


            // La sesión no existe, ya estaba cerrada
            // o pertenece a otro usuario.

            if (resultado.affectedRows === 0) {

                return res.status(404).json({
                    mensaje:
                        "No se encontró una sesión activa"
                });

            }

            if (resultado.affectedRows === 0) {

    return res.status(404).json({
        mensaje:
            "No se encontró una sesión activa"
    });

}


// ========================================
// AUDITORÍA - CIERRE DE SESIÓN
// ========================================

eventManager.notificar({
    id_usuario: idUsuario,
    accion: "CERRAR_SESION",
    modulo: "SESIONES",
    descripcion:
        "Cerró sesión en el sistema"
});





            return res.status(200).json({
                mensaje:
                    "Sesión cerrada correctamente"
            });

        }
    );

};