const Bodega = require("../Modelo/bodegaModel");
const eventManager =
    require("../patterns/observer/eventManagerInstance");


// ========================================
// Crear registro manual de Bodega
// ========================================
exports.crearBodega = (req, res) => {

    Bodega.crear(req.body, (err, resultado) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            mensaje: "Registro de bodega guardado correctamente"
        });

    });

};

// ========================================
// ENVIAR DESDE PRODUCCIÓN A BODEGA
// ========================================

exports.enviarDesdeProduccion = (req, res) => {

    const idPartida = req.params.id_partida;

    if (!idPartida) {
        return res.status(400).json({
            mensaje: "El id de la partida es obligatorio"
        });
    }

    Bodega.enviarDesdeProduccion(
        idPartida,
        (err, resultado) => {

            if (err) {

                console.error(
                    "Error al enviar a Bodega:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        err.mensaje ||
                        "Error al enviar la partida a Bodega"
                });
            }

            // ========================================
// AUDITORÍA - ENVIAR A BODEGA
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "ENVIAR_A_BODEGA",

    modulo:
        "PRODUCCION",

    descripcion:
        `Envió la partida ID ${idPartida} de Producción a Bodega`

});

            return res.status(200).json(resultado);
        }
    );
};





// ========================================
// Registrar pesaje de Bodega
// ========================================
exports.registrarPesaje = (req, res) => {

    const id =
        req.params.id;

    const {
        peso_recibido_bodega,
        numero_lote,
        numero_bodega,
        humedad
    } = req.body;


    // ========================================
    // VALIDACIONES
    // ========================================

    if (
        peso_recibido_bodega === undefined ||
        peso_recibido_bodega === null ||
        peso_recibido_bodega === ""
    ) {

        return res.status(400).json({
            mensaje:
                "Debe ingresar el peso recibido en Bodega"
        });

    }


    if (
        Number(peso_recibido_bodega) <= 0
    ) {

        return res.status(400).json({
            mensaje:
                "El peso recibido debe ser mayor a 0"
        });

    }


    if (
        !numero_lote ||
        !numero_bodega
    ) {

        return res.status(400).json({
            mensaje:
                "Número de lote y número de bodega son obligatorios"
        });

    }


    const datos = {

        peso_recibido_bodega:
            Number(
                peso_recibido_bodega
            ),

        numero_lote,

        numero_bodega,

        humedad:
            humedad === "" ||
            humedad === undefined
                ? null
                : Number(humedad)

    };


    // ========================================
    // REGISTRAR PESAJE
    // ========================================

    Bodega.registrarPesaje(
        id,
        datos,
        (err, resultado) => {

            if (err) {

                console.error(
                    "Error al registrar pesaje:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        err.mensaje ||
                        "Error al registrar el pesaje de Bodega"
                });

            }
// ========================================
// AUDITORÍA - REGISTRAR PESAJE
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "REGISTRAR_PESAJE",

    modulo:
        "BODEGA",

    descripcion:
        `Registró pesaje del registro de Bodega ID ${id}: ${datos.peso_recibido_bodega} lb`

});

            res.json(resultado);

        }
    );

};

// ========================================
// Obtener registros de Bodega
// ========================================
exports.obtenerBodega = (req, res) => {

    Bodega.obtenerTodos((err, resultados) => {

        if (err) {

            console.error(err);

            return res.status(500).json({
                mensaje: "Error al obtener los registros de Bodega"
            });

        }

        res.json(resultados);

    });

};

// ========================================
// OBTENER BODEGA POR NÚMERO DE PARTIDA
// ========================================

exports.obtenerPorNumeroPartida = (
    req,
    res
) => {

    const numeroPartida =
        req.params.numero_partida;


    if (!numeroPartida) {

        return res.status(400).json({
            mensaje:
                "El número de partida es obligatorio"
        });

    }


    Bodega.obtenerPorNumeroPartida(
        numeroPartida,

        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al consultar partida:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al consultar la partida"
                });

            }


            if (resultados.length === 0) {

                return res.status(404).json({
                    mensaje:
                        "Partida no encontrada en Bodega"
                });

            }


            return res.status(200).json(
                resultados[0]
            );

        }
    );

};

// ========================================
// MERMA REAL POR PROCESO
// ========================================

exports.obtenerMermaPorProceso = (req, res) => {

    Bodega.obtenerMermaPorProceso(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener merma por proceso:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener merma por proceso"
                });
            }

            return res.json(resultados);

        }
    );

};

// ========================================
// Reporte diario de Bodega
// ========================================

exports.obtenerReporteDiario = (
    req,
    res
) => {

    const fecha =
        req.query.fecha;


    if (!fecha) {

        return res.status(400).json({
            mensaje:
                "Debe proporcionar una fecha"
        });

    }


    Bodega.obtenerReporteDiario(
        fecha,

        (err, datos) => {

            if (err) {

                console.error(
                    "ERROR AL OBTENER REPORTE DE BODEGA:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el reporte diario de Bodega"
                });

            }


            const totales = {

                partidas:
                    datos.length,


                sacos:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.numero_sacos || 0
                            ),
                        0
                    ),


                peso_entrada_produccion:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_entrada_produccion || 0
                            ),
                        0
                    ),


                peso_esperado_bodega:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_esperado_bodega || 0
                            ),
                        0
                    ),


                peso_recibido_bodega:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_recibido_bodega || 0
                            ),
                        0
                    ),


                merma:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.merma || 0
                            ),
                        0
                    )

            };


            return res.json({

                fecha,

                datos,

                totales

            });

        }
    );

};

// ========================================
// OBTENER STOCK ACTUAL
// ========================================

exports.obtenerStock = (req, res) => {

    Bodega.obtenerStock(
        (err, resultados) => {

            if (err) {

                console.error(
                    "ERROR AL OBTENER STOCK DE BODEGA:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el stock de Bodega"
                });

            }

            return res.json(
                resultados
            );

        }
    );

};

// ========================================
// Actualizar registro de Bodega
// ========================================
exports.actualizarBodega = (req, res) => {

    const id = req.params.id;

    Bodega.actualizar(
        id,
        req.body,
        (err, resultado) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    mensaje: "Error al actualizar el registro"
                });

            }

            if (resultado.affectedRows === 0) {

                return res.status(404).json({
                    mensaje: "Registro de Bodega no encontrado"
                });

            }

            // ========================================
// AUDITORÍA - EDITAR BODEGA
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "EDITAR",

    modulo:
        "BODEGA",

    descripcion:
        `Editó el registro de Bodega ID ${id}`

});

            res.json({
                mensaje: "Registro de Bodega actualizado correctamente"
            });

        }
    );

};

exports.obtenerReporteTotal = (req, res) => {

    Bodega.obtenerReporteTotal(
        (err, datos) => {

            if (err) {

                console.error(
                    "Error al obtener reporte total de Bodega:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener reporte total de Bodega"
                });

            }


            const totales = {

                partidas:
                    datos.length,

                sacos:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.numero_sacos || 0
                            ),
                        0
                    ),

                pesoEntrada:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_entrada_produccion || 0
                            ),
                        0
                    ),

                pesoEsperado:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_esperado_bodega || 0
                            ),
                        0
                    ),

                pesoRecibido:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.peso_recibido_bodega || 0
                            ),
                        0
                    ),

                merma:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.merma || 0
                            ),
                        0
                    ),

                quintales:
                    datos.reduce(
                        (total, item) =>
                            total +
                            Number(
                                item.quintales || 0
                            ),
                        0
                    )

            };


            return res.json({
                datos,
                totales
            });

        }
    );

};