const Compras = require("../Modelo/comprasModel");
const Bodega = require("../Modelo/bodegaModel");
const eventManager = require("../patterns/observer/eventManagerInstance");

const {
    calcularDatosCompra,
    generarNumeroPartida,
    prepararDatosCompra
} = require("../services/comprasService");
// ========================================
// Registrar compra
// ========================================

exports.crearCompra = (req, res) => {

    const {
        fecha,
        cliente,
        peso_bruto,
        tipo_pago,
        banco,
        numero_cuenta,
        tipo_cuenta,
        nombre_transferencia,
        fecha_pago
    } = req.body;


    if (
        !fecha ||
        !cliente ||
        !peso_bruto ||
        !tipo_pago
    ) {

        return res.status(400).json({
            mensaje:
                "Fecha, cliente, peso bruto y tipo de pago son obligatorios"
        });

    }


    const pesoBruto =
        Number(peso_bruto);


    // Mínimo 1 quintal
    if (
        isNaN(pesoBruto) ||
        pesoBruto < 100
    ) {

        return res.status(400).json({
            mensaje:
                "La compra mínima es de 100 lb (1 quintal)"
        });

    }


    // ========================================
// Cálculos mediante CompraService
// ========================================

let calculos;

try {

    calculos =
        calcularDatosCompra(
            pesoBruto
        );

} catch (error) {

    return res.status(400).json({
        mensaje: error.message
    });

}

const {
    quintalesBrutos,
    tara,
    pesoNeto,
    quintalesNetos,
    precio,
    total
} = calculos;

    // ========================================
    // Obtener última partida
    // ========================================

    console.log(
    "A - Antes de obtenerUltimaPartida"
);
    Compras.obtenerUltimaPartida(
        (err, resultado) => {
            console.log(
            "B - obtenerUltimaPartida respondió"
        );

            if (err) {

                console.error(err);

                return res.status(500).json({
                    mensaje:
                        "Error al obtener la última partida"
                });

            }
            console.log(
            "C - Resultado:",
            resultado
        );


            let numeroPartida;

try {

    const ultimaPartida =
        resultado.length > 0
            ? resultado[0].numero_partida
            : null;

    numeroPartida =
        generarNumeroPartida(
            ultimaPartida,
            fecha
        );

} catch (error) {

    console.error(
        "Error al generar número de partida:",
        error
    );

    return res.status(500).json({
        mensaje:
            "Error al generar el número de partida"
    });

}
            // ========================================
// Preparar datos mediante CompraService
// ========================================

const datosPreparados =
    prepararDatosCompra({

        fecha,
        cliente,

        pesoBruto,

        tipoPago:
            tipo_pago,

        banco,

        numeroCuenta:
            numero_cuenta,

        tipoCuenta:
            tipo_cuenta,

        nombreTransferencia:
            nombre_transferencia,

        fechaPago:
            fecha_pago
    });

    const datosCompra = {

    fecha:
        datosPreparados.fecha,

    cliente:
        datosPreparados.cliente,

    peso_bruto:
        datosPreparados.pesoBruto,

    tara:
        datosPreparados.tara,

    peso_neto:
        datosPreparados.pesoNeto,

    quintales:
        datosPreparados.quintalesBrutos,

    tipo_pago:
        datosPreparados.tipoPago,

    precio:
        datosPreparados.precio,

    total:
        datosPreparados.total,

    banco:
        datosPreparados.banco,

    numero_cuenta:
        datosPreparados.numeroCuenta,

    tipo_cuenta:
        datosPreparados.tipoCuenta,

    nombre_transferencia:
        datosPreparados.nombreTransferencia,

    fecha_pago:
        datosPreparados.fechaPago
};
            // ========================================
            // Crear compra completa con transacción
            // ========================================

            Compras.crearCompraCompleta(
                numeroPartida,
                datosCompra,
                (err, resultadoCompra) => {

                    if (err) {

                        console.error(
                            "Error al registrar compra:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al registrar la compra"
                        });

                    }

// ========================================
// AUDITORÍA - COMPRA REGISTRADA
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "CREAR",

    modulo:
        "COMPRAS",

    descripcion:
        `Registró la compra de la partida ${resultadoCompra.numero_partida}`

});


                    // ========================================
                    // Respuesta
                    // ========================================

                    return res.json({

                        mensaje:
                            "Compra registrada correctamente",

                        id_partida:
                            resultadoCompra.id_partida,

                        numero_partida:
                            resultadoCompra.numero_partida,

                        fecha,

                        cliente,

                        peso_bruto:
                            pesoBruto,

                        quintales:
                            quintalesBrutos,

                        tara,

                        peso_neto:
                            pesoNeto,

                        quintales_netos:
                            quintalesNetos,

                        precio,

                        total,

                        tipo_pago,

                        banco:
                            datosCompra.banco,

                        numero_cuenta:
                            datosCompra.numero_cuenta,

                        tipo_cuenta:
                            datosCompra.tipo_cuenta,

                        nombre_transferencia:
                            datosCompra.nombre_transferencia,

                        fecha_pago:
                            datosCompra.fecha_pago

                    });

                }
            );

        }
    );

};
// ========================================
// Compras pendientes
// ========================================

exports.obtenerComprasPendientes = (req, res) => {

    Compras.obtenerComprasPendientes(
        (err, datos) => {

            if (err) {

                console.error(err);

                return res.status(500).json(err);

            }

            res.json(datos);

        }
    );

};


// ========================================
// TOTAL GENERAL COMPRADO
// ========================================

exports.obtenerTotalComprado = (req, res) => {

    Compras.obtenerTotalComprado(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener total comprado:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener total comprado"
                });
            }

            const total =
                Number(
                    resultados[0]?.total_comprado || 0
                );

            return res.json({
                total_comprado: total
            });

        }
    );

};

// ========================================
// Reporte diario
// ========================================

exports.obtenerReporteDiario = (req, res) => {

    const fecha =
        req.query.fecha;


    if (!fecha) {

        return res.status(400).json({
            mensaje:
                "Debe proporcionar una fecha"
        });

    }


    Compras.obtenerReporteDiario(
        fecha,
        (err, datos) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el reporte de compras"
                });

            }


            const totales = {

    compras:
        datos.length,

    sacos:
        datos.reduce(
            (t, i) =>
                t + Number(i.sacos || 0),
            0
        ),

    quintales:
        datos.reduce(
            (t, i) =>
                t + Number(i.quintales || 0),
            0
        ),

    tara:
        datos.reduce(
            (t, i) =>
                t + Number(i.tara || 0),
            0
        ),

    peso_bruto:
        datos.reduce(
            (t, i) =>
                t + Number(i.peso_bruto || 0),
            0
        ),

    peso_neto:
        datos.reduce(
            (t, i) =>
                t + Number(i.peso_neto || 0),
            0
        ),

    total:
        datos.reduce(
            (t, i) =>
                t + Number(i.total || 0),
            0
        )
};


            res.json({
                fecha,
                datos,
                totales
            });

        }
    );

};


exports.enviarAProduccion = (req, res) => {

    const idPartida =
        req.params.id_partida;

    if (!idPartida) {

        return res.status(400).json({
            mensaje:
                "Debe proporcionar una partida"
        });

    }

    Compras.actualizarEstado(
        idPartida,
        "En Producción",
        (err, resultado) => {

            
if (err) {

    console.error(
        "Error al enviar a Producción:",
        err
    );

    const erroresDeEstado = [
        "No se encontró la partida",
        "No se puede enviar a Producción desde este estado",
        "La compra no existe o su estado no es Comprado",
        "Estado de partida no válido"
    ];

    const codigo = erroresDeEstado.includes(err.message)
        ? 400
        : 500;

    return res.status(codigo).json({
        mensaje: err.message ||
            "Error al enviar a Producción"
    });
}


// ========================================
// AUDITORÍA - ENVIAR A PRODUCCIÓN
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "ENVIAR_A_PRODUCCION",

    modulo:
        "COMPRAS",

    descripcion:
        `Envió la partida ID ${idPartida} a Producción`

});

            res.json({

                mensaje:
                    "Partida enviada a Producción correctamente",

                id_partida:
                    idPartida,

                estado:
                    "En Producción",

                resultado

            });

        }
    );

};
// ========================================
// ESTADO GENERAL DE PARTIDAS
// ========================================

exports.obtenerEstadoPartidas = (req, res) => {

    Compras.obtenerEstadoPartidas(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener estado de partidas:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener estado de partidas"
                });
            }

            return res.json(resultados);

        }
    );

};

// ========================================
// Enviar partida a Bodega
// ========================================

exports.enviarABodega = (req, res) => {

    const idPartida = req.params.id_partida;

    if (!idPartida) {

        return res.status(400).json({
            mensaje: "Debe proporcionar una partida"
        });

    }

    Bodega.enviarDesdeProduccion(
        idPartida,
        (err, resultado) => {

            if (err) {

                console.error("Error al enviar a Bodega:", err);

                return res.status(500).json({
                    mensaje:
                        err.mensaje ||
                        "Error al enviar la partida a Bodega",
                    error: err
                });

            }

            res.json(resultado);

        }
    );

};