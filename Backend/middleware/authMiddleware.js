require("dotenv").config();

const jwt = require("jsonwebtoken");

const Sesion = require("../Modelo/sesionModel");


// ========================================
// VERIFICAR TOKEN Y SESIÓN ACTIVA
// ========================================

function verificarToken(req, res, next) {

    const authorization =
        req.headers["authorization"];

    const token =
        authorization?.startsWith("Bearer ")
            ? authorization.slice(7)
            : null;

    if (!token) {

        return res.status(403).json({
            mensaje: "Token requerido"
        });
    }

    let decoded;

    // ========================================
    // VALIDAR JWT
    // ========================================

    try {

        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

    } catch (error) {

        return res.status(401).json({
            mensaje: "Token inválido o expirado"
        });
    }

    // ========================================
    // VALIDAR IDENTIFICADOR DE SESIÓN
    // ========================================

    if (
        !Number.isInteger(decoded.id) ||
        !Number.isInteger(decoded.id_sesion)
    ) {

        return res.status(401).json({
            mensaje: "Token sin sesión válida"
        });
    }

    // ========================================
    // CONSULTAR SESIÓN EN MYSQL
    // ========================================

    Sesion.verificarSesionActiva(
        decoded.id_sesion,
        decoded.id,
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al verificar sesión:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al verificar la sesión"
                });
            }

            if (resultados.length === 0) {

                return res.status(401).json({
                    mensaje:
                        "La sesión fue cerrada o ha expirado"
                });
            }

            req.usuario = decoded;

            next();
        }
    );
}

module.exports = verificarToken;