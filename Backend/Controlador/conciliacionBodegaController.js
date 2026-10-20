const ConciliacionModel =
    require("../Modelo/conciliacionBodegaModel");

const ConciliacionService =
    require("../services/conciliacionBodegaService");

const Bodega =
    require("../Modelo/bodegaModel");

const eventManager =
    require("../patterns/observer/eventManagerInstance");


// ========================================
// CREAR CONCILIACIÓN
// ========================================

exports.crear = (req, res) => {

    const idBodega =
        Number(req.body.id_bodega);

    const sacosFisicos =
        Number(req.body.sacos_fisicos);

    const pesoFisico =
        Number(req.body.peso_fisico);

    const observacion =
        req.body.observacion || null;

    const idUsuario =
        req.usuario.id;


    // ========================================
    // VALIDACIONES BÁSICAS
    // ========================================

    if (
        !Number.isInteger(idBodega) ||
        idBodega <= 0
    ) {

        return res.status(400).json({
            mensaje:
                "El ID de Bodega no es válido"
        });
    }


    if (
        !Number.isInteger(sacosFisicos) ||
        sacosFisicos < 0
    ) {

        return res.status(400).json({
            mensaje:
                "La cantidad de sacos físicos no es válida"
        });
    }


    if (
        !Number.isFinite(pesoFisico) ||
        pesoFisico < 0
    ) {

        return res.status(400).json({
            mensaje:
                "El peso físico no es válido"
        });
    }


    // ========================================
    // CONSULTAR REGISTRO REAL DE BODEGA
    // ========================================

    Bodega.obtenerPorId(
        idBodega,
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al consultar Bodega:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al consultar Bodega"
                });
            }


            if (
                !resultados ||
                resultados.length === 0
            ) {

                return res.status(404).json({
                    mensaje:
                        "Registro de Bodega no encontrado"
                });
            }


            const bodega =
                resultados[0];


            // ========================================
            // PREPARAR CONCILIACIÓN
            // ========================================

            let datosConciliacion;

            try {

                datosConciliacion =
                    ConciliacionService
                        .prepararConciliacion({

                            idBodega:
                                bodega.id,

                            idPartida:
                                bodega.id_partida,

                            idUsuario,

                            sacosSistema:
                                bodega.numero_sacos,

                            sacosFisicos,

                            pesoSistema:
                                bodega.peso_recibido_bodega,

                            pesoFisico,

                            observacion
                        });

            } catch (error) {

                return res.status(400).json({
                    mensaje:
                        error.message
                });
            }


            // ========================================
            // GUARDAR
            // ========================================

            ConciliacionModel.crear(
                datosConciliacion,
                (err, resultado) => {

                    if (err) {

                        console.error(
                            "Error al guardar conciliación:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al guardar la conciliación"
                        });
                    }


                    // ========================================
                    // OBSERVER / AUDITORÍA
                    // ========================================

                    eventManager.notificar({

                        id_usuario:
                            idUsuario,

                        accion:
                            "CONCILIAR",

                        modulo:
                            "BODEGA",

                        descripcion:
                            `Conciliación física de la partida ${bodega.numero_partida}: ${datosConciliacion.estado}`

                    });


                    // ========================================
                    // RESPUESTA
                    // ========================================

                    return res.status(201).json({

                        mensaje:
                            "Conciliación registrada correctamente",

                        conciliacion: {

                            id:
                                resultado.insertId,

                            numero_partida:
                                bodega.numero_partida,

                            sacos_sistema:
                                datosConciliacion.sacos_sistema,

                            sacos_fisicos:
                                datosConciliacion.sacos_fisicos,

                            peso_sistema:
                                datosConciliacion.peso_sistema,

                            peso_fisico:
                                datosConciliacion.peso_fisico,

                            diferencia_libras:
                                datosConciliacion.diferencia_libras,

                            estado:
                                datosConciliacion.estado,

                            observacion:
                                datosConciliacion.observacion
                        }

                    });

                }
            );

        }
    );

};


// ========================================
// HISTORIAL POR PARTIDA
// ========================================

exports.obtenerPorPartida = (
    req,
    res
) => {

    const idPartida =
        Number(req.params.id_partida);


    if (
        !Number.isInteger(idPartida) ||
        idPartida <= 0
    ) {

        return res.status(400).json({
            mensaje:
                "El ID de partida no es válido"
        });
    }


    ConciliacionModel.obtenerPorPartida(
        idPartida,
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al consultar conciliaciones:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al consultar conciliaciones"
                });
            }


            return res.status(200).json(
                resultados
            );

        }
    );

};