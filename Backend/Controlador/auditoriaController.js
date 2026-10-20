const Auditoria =
    require("../Modelo/auditoriaModel");


// ========================================
// OBTENER HISTORIAL DE AUDITORÍA
// ========================================

exports.obtenerAuditoria = (req, res) => {

    Auditoria.obtenerTodos(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener auditoría:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el historial de auditoría"
                });

            }


            return res.status(200).json(
                resultados
            );

        }
    );

};