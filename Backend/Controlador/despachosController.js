const Despachos =
    require("../Modelo/despachosModel");

const Bodega =
    require("../Modelo/bodegaModel");

const connection =
    require("../db");

const Partida = require("../entities/Partida");    

    const eventManager =
    require("../patterns/observer/eventManagerInstance");

    const {
    validarDisponibilidadBodega,
    validarEstadoPartida,
    prepararDatosDespacho,
    calcularTotalesDespachos
} = require("../services/despachosService");

// ========================================
// Crear despacho desde Bodega
// ========================================

exports.crearDespacho = (req, res) => {

    const idBodega = req.params.id;

    console.log("=================================");
    console.log("CREANDO DESPACHO");
    console.log("ID BODEGA:", idBodega);
    console.log("DATOS RECIBIDOS:", req.body);
    console.log("=================================");


    // ========================================
    // Obtener registro de Bodega
    // ========================================

    Bodega.obtenerPorId(
        idBodega,
        (err, resultados) => {

            if (err) {

                console.error(
                    "ERROR AL CONSULTAR BODEGA:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener la partida de Bodega"
                });

            }


            if (resultados.length === 0) {

                return res.status(404).json({
                    mensaje:
                        "Registro de Bodega no encontrado"
                });

            }


            const bodega = resultados[0];
 // ========================================
// VALIDAR DISPONIBILIDAD MEDIANTE SERVICE
// ========================================

try {

    validarDisponibilidadBodega(
        bodega
    );

} catch (error) {

    return res.status(400).json({
        mensaje:
            error.message
    });

}



           


            // ========================================
            // Iniciar transacción
            // ========================================

            connection.beginTransaction(
                (err) => {

                    if (err) {

                        console.error(
                            "ERROR AL INICIAR TRANSACCIÓN:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "No se pudo iniciar la operación"
                        });

                    }


                    // ========================================
                    // Comprobar estado de la partida
                    // ========================================

                    const sqlPartida = `
                        SELECT
                            id,
                            numero_partida,
                            estado
                        FROM partidas
                        WHERE id = ?
                        FOR UPDATE
                    `;


                    connection.query(
                        sqlPartida,
                        [bodega.id_partida],
                        (err, partidas) => {

                            if (err) {

                                return connection.rollback(() => {

                                    console.error(err);

                                    res.status(500).json({
                                        mensaje:
                                            "Error al consultar la partida"
                                    });

                                });

                            }


                            if (partidas.length === 0) {

                                return connection.rollback(() => {

                                    res.status(404).json({
                                        mensaje:
                                            "La partida no existe"
                                    });

                                });

                            }


                            
const datosPartida = partidas[0];

// ========================================
// VALIDAR TRANSICIÓN MEDIANTE STATE
// ========================================

let nuevoEstado;

try {

    // Conservamos la validación existente
    // de la capa de servicio.
    validarEstadoPartida(datosPartida);

    // Creamos la entidad con el estado
    // actual obtenido desde MySQL.
    const partidaState = new Partida({
        id: datosPartida.id,
        numeroPartida: datosPartida.numero_partida,
        estado: datosPartida.estado
    });

    // State valida la transición
    // En Bodega → Despachado.
    nuevoEstado = partidaState.despachar();

} catch (error) {

    return connection.rollback(() => {

        res.status(400).json({
            mensaje: error.message
        });

    });

}



                            


                            


// ========================================
// PREPARAR DATOS MEDIANTE SERVICE
// ========================================

let datosDespacho;

try {

    datosDespacho =
        prepararDatosDespacho({

            fecha:
                req.body.fecha,

            direccion:
                req.body.direccion,

            bodega

        });

} catch (error) {

    return connection.rollback(() => {

        res.status(400).json({
            mensaje:
                error.message
        });

    });

}


                            // ========================================
                            // Crear despacho
                            // ========================================

                            Despachos.crear(
                                datosDespacho,
                                (err, resultado) => {

                                    if (err) {

                                        return connection.rollback(() => {

                                            console.error(
                                                "ERROR AL CREAR DESPACHO:",
                                                err
                                            );

                                            res.status(500).json({
                                                mensaje:
                                                    "No se pudo crear el despacho"
                                            });

                                        });

                                    }


                                    // ========================================
                                    // Cambiar estado
                                    // ========================================

                                    const sqlActualizar = `
    UPDATE partidas
    SET estado = ?
    WHERE id = ?
      AND estado = 'En Bodega'
`;


                                    connection.query(
                                        sqlActualizar,
                                        [
                                            nuevoEstado,
                                            bodega.id_partida
                                        ],
                                        (err, resultadoActualizacion) => {

                                            if (err) {

                                                return connection.rollback(() => {

                                                    console.error(
                                                        "ERROR AL ACTUALIZAR ESTADO:",
                                                        err
                                                    );

                                                    res.status(500).json({
                                                        mensaje:
                                                            "No se pudo actualizar el estado de la partida"
                                                    });

                                                });

                                            }

                                            if (resultadoActualizacion.affectedRows !== 1) {

    return connection.rollback(() => {

        res.status(400).json({
            mensaje:
                "No se pudo actualizar el estado de la partida"
        });

    });

}

                                            // ========================================
                                            // Confirmar transacción
                                            // ========================================

// ========================================
// ACTUALIZAR ESTADO DE COMPRAS
// ========================================

const sqlActualizarCompras = `
    UPDATE compras
    SET estado = ?
    WHERE id_partida = ?
      AND estado = 'En Bodega'
`;

connection.query(
    sqlActualizarCompras,
    [nuevoEstado, bodega.id_partida],
    (err, resultadoCompra) => {

        if (err) {

            return connection.rollback(() => {

                console.error(
                    "Error al actualizar Compras:",
                    err
                );

                res.status(500).json({
                    mensaje:
                        "No se pudo actualizar el estado de Compras"
                });

            });

        }

        if (resultadoCompra.affectedRows !== 1) {

            return connection.rollback(() => {

                res.status(400).json({
                    mensaje:
                        "El estado de Compras no permite despachar"
                });

            });

        }

        
                                            connection.commit(
                                                (err) => {

                                                    if (err) {

                                                        return connection.rollback(() => {

                                                            console.error(
                                                                "ERROR AL CONFIRMAR:",
                                                                err
                                                            );

                                                            res.status(500).json({
                                                                mensaje:
                                                                    "No se pudo confirmar el despacho"
                                                            });

                                                        });

                                                    }


                                                    console.log(
                                                        "Despacho creado correctamente"
                                                    );

                                                    // ========================================
// AUDITORÍA - DESPACHAR
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "DESPACHAR",

    modulo:
        "DESPACHOS",

    descripcion:
    `Despachó la partida ${datosPartida.numero_partida}`

});


                                                    res.json({

                                                        mensaje:
                                                            "Partida enviada a Despachos correctamente",

                                                        id_despacho:
                                                            resultado.insertId

                                                    });

                                                }
                                            );

    }
);


                                        }
                                    );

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
// Obtener todos los despachos
// ========================================

exports.obtenerDespachos = (
    req,
    res
) => {

    Despachos.obtenerTodos(
        (err, resultados) => {

            if (err) {

                console.error(
                    "ERROR AL OBTENER DESPACHOS:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener los despachos",

                    error:
                        err.message
                });

            }


            return res.json(
                resultados
            );

        }
    );

};

// ========================================
// Reporte diario de Despachos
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


    Despachos.obtenerReporteDiario(
        fecha,

        (err, datos) => {

            if (err) {

                console.error(
                    "ERROR AL OBTENER REPORTE DE DESPACHOS:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el reporte de Despachos"
                });

            }

const totales =
    calcularTotalesDespachos(
        datos
    );

            return res.json({

                fecha,

                datos,

                totales

            });

        }
    );

};

// ========================================
// TOTAL GENERAL DESPACHADO
// ========================================

exports.obtenerTotalDespachado = (req, res) => {

    Despachos.obtenerResumenDashboard(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener total despachado:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener total despachado"
                });
            }

            const total =
                Number(
                    resultados[0]
                        ?.total_despachado || 0
                );

            return res.json({
                total_despachado: total
            });

        }
    );

};


// ========================================
// DESPACHOS POR FECHA
// ========================================

exports.obtenerDespachosPorFecha = (req, res) => {

    Despachos.obtenerDespachosPorFecha(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener despachos por fecha:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener despachos por fecha"
                });
            }

            return res.json(resultados);

        }
    );

};