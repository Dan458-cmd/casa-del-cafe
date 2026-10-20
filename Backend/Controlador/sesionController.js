const Sesion =
    require("../Modelo/sesionModel");


// ========================================
// OBTENER HISTORIAL DE SESIONES
// ========================================



exports.obtenerSesiones = (req, res) => {

    // Primero cerrar las sesiones vencidas
    Sesion.cerrarSesionesVencidas(
        (errorCierre) => {

            if (errorCierre) {

                console.error(
                    "Error al actualizar sesiones vencidas:",
                    errorCierre
                );

                return res.status(500).json({
                    mensaje:
                        "Error al actualizar el historial de sesiones"
                });
            }

            // Después consultar el historial
            Sesion.obtenerTodos(
                (err, resultados) => {

                    if (err) {

                        console.error(
                            "Error al obtener sesiones:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al obtener el historial de sesiones"
                        });
                    }

                    return res.status(200).json(
                        resultados
                    );
                }
            );
        }
    );
};