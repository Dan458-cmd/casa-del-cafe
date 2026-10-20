const Produccion = require("../Modelo/produccionModel");
const ExcelJS = require("exceljs");
const Compras = require("../Modelo/comprasModel");
const eventManager = require("../patterns/observer/eventManagerInstance");

const {
    prepararDatosProduccion,
    calcularTotalesProduccion
} = require("../services/produccionService");



exports.crearRegistro = (req, res) => {

    const datos = req.body;


    // ==========================================
    // VALIDAR DATOS OBLIGATORIOS
    // ==========================================

    if (
        !datos.id_partida ||
        !datos.fecha ||
        !datos.numero_partida ||
        !datos.tipo_proceso
    ) {

        return res.status(400).json({
            mensaje:
                "Faltan datos obligatorios de producción"
        });

    }

    // ==========================================
// PREPARAR DATOS MEDIANTE PRODUCCIONSERVICE
// ==========================================

let datosPreparados;

try {

    datosPreparados =
        prepararDatosProduccion(
            datos
        );

} catch (error) {

    return res.status(400).json({
        mensaje:
            error.message
    });

}

    // ==========================================
    // VALIDAR TIPO DE PROCESO
    // ==========================================

    


    // ==========================================
    // VERIFICAR DUPLICADO
    // ==========================================

    Produccion.verificarPartidaRegistrada(
        datosPreparados.id_partida,
        (err, registros) => {

            if (err) {

                console.error(
                    "Error al verificar partida:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al verificar la partida"
                });

            }


            if (registros.length > 0) {

                return res.status(400).json({
                    mensaje:
                        "Esta partida ya tiene producción registrada"
                });

            }


            // ==================================
            // CREAR PRODUCCIÓN
            // ==================================

            Produccion.crear(
                datosPreparados,
                (err, resultado) => {

                    if (err) {

                        console.error(
                            "Error al crear producción:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al registrar producción"
                        });

                    }

                    // ========================================
// AUDITORÍA - CREAR PRODUCCIÓN
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "CREAR",

    modulo:
        "PRODUCCION",

    descripcion:
        `Registró producción de la partida ${datosPreparados.numero_partida}`

});


                    res.status(201).json({

                        mensaje:
                            "Producción registrada correctamente",

                        id:
                            resultado.insertId

                    });

                }
            );

        }
    );

};

exports.obtenerRegistros = (req, res) => {
  Produccion.obtenerTodos((err, data) => {
    if (err) return res.status(500).send("Error al obtener datos");
    res.json(data);
  });
};

exports.actualizarRegistro = (req, res) => {

    const id = req.params.id;

    const datos = req.body;


   

let datosPreparados;

try {

    datosPreparados =
        prepararDatosProduccion(
            datos
        );

} catch (error) {

    return res.status(400).json({
        mensaje:
            error.message
    });

}


    Produccion.actualizar(
        id,
        datosPreparados,
        (err, resultado) => {

            if (err) {

                console.error(
                    "Error al actualizar producción:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al actualizar producción"
                });

            }

            // ========================================
// AUDITORÍA - EDITAR PRODUCCIÓN
// ========================================

eventManager.notificar({

    id_usuario:
        req.usuario?.id || null,

    accion:
        "EDITAR",

    modulo:
        "PRODUCCION",

    descripcion:
        `Editó el registro de producción ID ${id}`

});


            if (
                resultado.affectedRows === 0
            ) {

                return res.status(404).json({
                    mensaje:
                        "Registro de producción no encontrado"
                });

            }


            res.json({
                mensaje:
                    "Producción actualizada correctamente"
            });

        }
    );

};

exports.eliminarRegistro = (req, res) => {

    const id = req.params.id;

    Produccion.eliminar(
        id,
        (err, resultado) => {

            if (err) {

                return res.status(500).send(err);

            }


            if (resultado.affectedRows === 0) {

                return res.status(404).json({
                    mensaje:
                        "Registro de producción no encontrado"
                });

            }


            // ========================================
            // AUDITORÍA - ELIMINAR PRODUCCIÓN
            // ========================================

            eventManager.notificar({

                id_usuario:
                    req.usuario?.id || null,

                accion:
                    "ELIMINAR",

                modulo:
                    "PRODUCCION",

                descripcion:
                    `Eliminó el registro de producción ID ${id}`

            });


            res.json({
                mensaje:
                    "Registro eliminado correctamente"
            });

        }
    );

};


exports.obtenerRegistroPorId = (req, res) => {

  const id = req.params.id;

  Produccion.obtenerPorId(id, (err, resultados) => {

    if (err) {
      return res.status(500).send(err);
    }

    res.json(resultados);

  });

};

exports.obtenerProduccionTotal = (req, res) => {

  Produccion.obtenerProduccionTotal((err, resultados) => {

    if (err) {
      return res.status(500).send(err);
    }

    res.json(resultados);

  });

};

// ==========================================
// REPORTE: PRODUCCIÓN POR TIPO DE PROCESO
// ==========================================

exports.obtenerProduccionPorProceso = (req, res) => {

    Produccion.obtenerProduccionPorProceso(
        (err, resultados) => {

            if (err) {

                console.error(
                    "Error al obtener producción por proceso:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener producción por proceso"
                });
            }

            res.json(resultados);
        }
    );

};

exports.obtenerProduccionPorRangoFechas = (req, res) => {

  const { fechaInicio, fechaFin } = req.query;

  Produccion.obtenerProduccionPorRangoFechas(
    fechaInicio,
    fechaFin,
    (err, resultados) => {

      if (err) {
        return res.status(500).send(err);
      }

      res.json(resultados);

    }
  );

};

exports.obtenerTotalPorRangoFechas = (req, res) => {

  const { fechaInicio, fechaFin } = req.query;

  Produccion.obtenerTotalPorRangoFechas(
    fechaInicio,
    fechaFin,
    (err, resultados) => {

      if (err) {
        return res.status(500).send(err);
      }

      res.json(resultados);

    }
  );



  




};


// ==========================================
// EXPORTAR REPORTE DE PRODUCCIÓN A EXCEL
// ==========================================
exports.exportarExcelPorFechas = (req, res) => {

    const { fechaInicio, fechaFin } = req.query;

    // Validar fechas
    if (!fechaInicio || !fechaFin) {
        return res.status(400).json({
            mensaje:
                "Debe proporcionar fechaInicio y fechaFin."
        });
    }

    // ======================================
    // 1. PRODUCCIÓN POR FECHA
    // ======================================
    Produccion.obtenerProduccionPorRangoFechas(
        fechaInicio,
        fechaFin,
        (err, produccionPorFecha) => {

            if (err) {

                console.error(
                    "Error producción por fecha:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener producción por fecha."
                });
            }

            // ======================================
            // 2. TOTAL DEL PERÍODO
            // ======================================
            Produccion.obtenerTotalPorRangoFechas(
                fechaInicio,
                fechaFin,
                (err, totalResultado) => {

                    if (err) {

                        console.error(
                            "Error total producción:",
                            err
                        );

                        return res.status(500).json({
                            mensaje:
                                "Error al obtener total de producción."
                        });
                    }

                    // ======================================
                    // 3. DETALLE DE PRODUCCIÓN
                    // ======================================
                    Produccion.obtenerDetallePorRangoFechas(
                        fechaInicio,
                        fechaFin,
                        (err, detalle) => {

                            if (err) {

                                console.error(
                                    "Error detalle producción:",
                                    err
                                );

                                return res.status(500).json({
                                    mensaje:
                                        "Error al obtener detalle de producción."
                                });
                            }

                            // ======================================
                            // 4. RESUMEN POR PROCESO
                            // ======================================
                            Produccion.obtenerResumenPorProcesoYFechas(
                                fechaInicio,
                                fechaFin,
                                async (err, resumenProcesos) => {

                                    if (err) {

                                        console.error(
                                            "Error resumen procesos:",
                                            err
                                        );

                                        return res.status(500).json({
                                            mensaje:
                                                "Error al obtener resumen por proceso."
                                        });
                                    }

                                    try {

                                        // ======================================
                                        // CREAR LIBRO
                                        // ======================================

                                        const workbook =
                                            new ExcelJS.Workbook();

                                        workbook.creator =
                                            "Casa del Café";

                                        workbook.created =
                                            new Date();


                                        // ======================================
                                        // FUNCIONES AUXILIARES
                                        // ======================================

                                        const formatearFecha = (fecha) => {

                                            if (!fecha) {
                                                return "";
                                            }

                                            const date =
                                                new Date(fecha);

                                            return date.toLocaleDateString(
                                                "es-GT",
                                                {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                    timeZone: "UTC"
                                                }
                                            );
                                        };


                                        const estiloTitulo = (celda) => {

                                            celda.font = {
                                                bold: true,
                                                size: 18,
                                                color: {
                                                    argb: "FF1B5E20"
                                                }
                                            };

                                            celda.alignment = {
                                                horizontal: "center",
                                                vertical: "middle"
                                            };
                                        };


                                        const estiloEncabezado = (fila) => {

                                            fila.font = {
                                                bold: true,
                                                color: {
                                                    argb: "FFFFFFFF"
                                                }
                                            };

                                            fila.fill = {
                                                type: "pattern",
                                                pattern: "solid",
                                                fgColor: {
                                                    argb: "FF2E7D32"
                                                }
                                            };

                                            fila.alignment = {
                                                horizontal: "center",
                                                vertical: "middle"
                                            };

                                            fila.eachCell(celda => {

                                                celda.border = {
                                                    top: {
                                                        style: "thin"
                                                    },
                                                    left: {
                                                        style: "thin"
                                                    },
                                                    bottom: {
                                                        style: "thin"
                                                    },
                                                    right: {
                                                        style: "thin"
                                                    }
                                                };

                                            });
                                        };


                                        // ======================================
                                        // HOJA 1: RESUMEN
                                        // ======================================

                                        const resumen =
                                            workbook.addWorksheet(
                                                "Resumen"
                                            );

                                        resumen.mergeCells(
                                            "A1:C1"
                                        );

                                        resumen.getCell("A1").value =
                                            "CAFÉ KAPEU";

                                        estiloTitulo(
                                            resumen.getCell("A1")
                                        );


                                        resumen.mergeCells(
                                            "A2:C2"
                                        );

                                        resumen.getCell("A2").value =
                                            "REPORTE DE PRODUCCIÓN";

                                        resumen.getCell("A2").font = {
                                            bold: true,
                                            size: 14
                                        };

                                        resumen.getCell(
                                            "A2"
                                        ).alignment = {
                                            horizontal: "center"
                                        };


                                        resumen.getCell("A4").value =
                                            "Período:";

                                        resumen.getCell("A4").font = {
                                            bold: true
                                        };

                                        resumen.getCell("B4").value =
                                            `${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`;


                                        resumen.getCell("A6").value =
                                            "RESUMEN GENERAL";

                                        resumen.getCell("A6").font = {
                                            bold: true,
                                            size: 13,
                                            color: {
                                                argb: "FF1B5E20"
                                            }
                                        };


                                        resumen.getCell("A7").value =
                                            "Total producido";

                                        resumen.getCell("B7").value =
                                            Number(
                                                totalResultado[0]?.total || 0
                                            );

                                        resumen.getCell("B7").numFmt =
                                            '#,##0.00 "lb"';


                                        resumen.getCell("A8").value =
                                            "Partidas procesadas";

                                        resumen.getCell("B8").value =
                                            detalle.length;


                                        // ======================================
                                        // TABLA RESUMEN POR PROCESO
                                        // ======================================

                                        resumen.getCell("A10").value =
                                            "RESUMEN POR TIPO DE PROCESO";

                                        resumen.getCell("A10").font = {
                                            bold: true,
                                            size: 13,
                                            color: {
                                                argb: "FF1B5E20"
                                            }
                                        };


                                        resumen.getRow(11).values = [
                                            "Proceso",
                                            "Partidas",
                                            "Producción neta (lb)"
                                        ];

                                        estiloEncabezado(
                                            resumen.getRow(11)
                                        );


                                        let filaResumen = 12;

                                        resumenProcesos.forEach(
                                            item => {

                                                resumen.getRow(
                                                    filaResumen
                                                ).values = [
                                                    item.tipo_proceso,
                                                    Number(
                                                        item.cantidad_partidas
                                                    ),
                                                    Number(
                                                        item.total_producido
                                                    )
                                                ];

                                                resumen.getCell(
                                                    `C${filaResumen}`
                                                ).numFmt =
                                                    '#,##0.00';

                                                filaResumen++;

                                            }
                                        );


                                        // TOTAL
                                        resumen.getRow(
                                            filaResumen
                                        ).values = [
                                            "TOTAL",
                                            detalle.length,
                                            Number(
                                                totalResultado[0]?.total || 0
                                            )
                                        ];

                                        resumen.getRow(
                                            filaResumen
                                        ).font = {
                                            bold: true
                                        };

                                        resumen.getCell(
                                            `C${filaResumen}`
                                        ).numFmt =
                                            '#,##0.00';


                                        resumen.columns = [
                                            { width: 28 },
                                            { width: 24 },
                                            { width: 28 }
                                        ];


                                        // ======================================
                                        // HOJA 2: DETALLE DE PRODUCCIÓN
                                        // ======================================

                                        const hojaDetalle =
                                            workbook.addWorksheet(
                                                "Detalle de Producción"
                                            );


                                        hojaDetalle.mergeCells(
                                            "A1:G1"
                                        );

                                        hojaDetalle.getCell(
                                            "A1"
                                        ).value =
                                            " CAFÉ kAPEU- DETALLE DE PRODUCCIÓN";

                                        estiloTitulo(
                                            hojaDetalle.getCell("A1")
                                        );


                                        hojaDetalle.mergeCells(
                                            "A2:G2"
                                        );

                                        hojaDetalle.getCell(
                                            "A2"
                                        ).value =
                                            `Período: ${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`;

                                        hojaDetalle.getCell(
                                            "A2"
                                        ).alignment = {
                                            horizontal: "center"
                                        };


                                        hojaDetalle.getRow(4).values = [
                                            "Fecha",
                                            "Partida",
                                            "Cliente",
                                            "Proceso",
                                            "Peso bruto (lb)",
                                            "Quintales de entrada",
                                            "Peso neto (lb)"
                                        ];

                                        estiloEncabezado(
                                            hojaDetalle.getRow(4)
                                        );


                                        let filaDetalle = 5;

                                        detalle.forEach(item => {

                                            hojaDetalle.getRow(
                                                filaDetalle
                                            ).values = [
                                                formatearFecha(
                                                    item.fecha
                                                ),
                                                item.numero_partida,
                                                item.cliente,
                                                item.tipo_proceso,
                                                Number(
                                                    item.peso_bruto || 0
                                                ),
                                                Number(
                                                    item.quintales || 0
                                                ),
                                                Number(
                                                    item.peso_neto || 0
                                                )
                                            ];

                                            hojaDetalle.getCell(
                                                `E${filaDetalle}`
                                            ).numFmt =
                                                "#,##0.00";

                                            hojaDetalle.getCell(
                                                `F${filaDetalle}`
                                            ).numFmt =
                                                "#,##0.00";

                                            hojaDetalle.getCell(
                                                `G${filaDetalle}`
                                            ).numFmt =
                                                "#,##0.00";

                                            filaDetalle++;

                                        });


                                        // Fila total
                                        hojaDetalle.getRow(
                                            filaDetalle
                                        ).values = [
                                            "",
                                            "",
                                            "",
                                            "TOTAL",
                                            "",
                                            "",
                                            Number(
                                                totalResultado[0]?.total || 0
                                            )
                                        ];

                                        hojaDetalle.getRow(
                                            filaDetalle
                                        ).font = {
                                            bold: true
                                        };

                                        hojaDetalle.getCell(
                                            `G${filaDetalle}`
                                        ).numFmt =
                                            '#,##0.00 "lb"';


                                        hojaDetalle.columns = [
                                            { width: 15 },
                                            { width: 20 },
                                            { width: 28 },
                                            { width: 18 },
                                            { width: 20 },
                                            { width: 22 },
                                            { width: 20 }
                                        ];


                                        // Filtro
                                        hojaDetalle.autoFilter = {
                                            from: "A4",
                                            to: "G4"
                                        };


                                        // Congelar encabezados
                                        hojaDetalle.views = [
                                            {
                                                state: "frozen",
                                                ySplit: 4
                                            }
                                        ];


                                        // ======================================
                                        // HOJA 3: PRODUCCIÓN POR FECHA
                                        // ======================================

                                        const hojaFechas =
                                            workbook.addWorksheet(
                                                "Producción por Fecha"
                                            );


                                        hojaFechas.mergeCells(
                                            "A1:B1"
                                        );

                                        hojaFechas.getCell(
                                            "A1"
                                        ).value =
                                            "CAFÉ KAPEU - PRODUCCIÓN POR FECHA";

                                        estiloTitulo(
                                            hojaFechas.getCell("A1")
                                        );


                                        hojaFechas.getRow(3).values = [
                                            "Fecha",
                                            "Total producido (lb)"
                                        ];

                                        estiloEncabezado(
                                            hojaFechas.getRow(3)
                                        );


                                        let filaFecha = 4;

                                        produccionPorFecha.forEach(
                                            item => {

                                                hojaFechas.getRow(
                                                    filaFecha
                                                ).values = [
                                                    formatearFecha(
                                                        item.fecha
                                                    ),
                                                    Number(
                                                        item.total || 0
                                                    )
                                                ];

                                                hojaFechas.getCell(
                                                    `B${filaFecha}`
                                                ).numFmt =
                                                    "#,##0.00";

                                                filaFecha++;

                                            }
                                        );


                                        hojaFechas.getRow(
                                            filaFecha
                                        ).values = [
                                            "TOTAL",
                                            Number(
                                                totalResultado[0]?.total || 0
                                            )
                                        ];

                                        hojaFechas.getRow(
                                            filaFecha
                                        ).font = {
                                            bold: true
                                        };

                                        hojaFechas.getCell(
                                            `B${filaFecha}`
                                        ).numFmt =
                                            '#,##0.00 "lb"';


                                        hojaFechas.columns = [
                                            { width: 20 },
                                            { width: 25 }
                                        ];


                                        // ======================================
                                        // DESCARGAR ARCHIVO
                                        // ======================================

                                        const nombreArchivo =
                                            `reporte_produccion_${fechaInicio}_${fechaFin}.xlsx`;

                                        res.setHeader(
                                            "Content-Type",
                                            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                        );

                                        res.setHeader(
                                            "Content-Disposition",
                                            `attachment; filename="${nombreArchivo}"`
                                        );

                                        await workbook.xlsx.write(
                                            res
                                        );

                                        res.end();

                                    } catch (error) {

                                        console.error(
                                            "Error generando Excel:",
                                            error
                                        );

                                        if (!res.headersSent) {

                                            return res.status(500).json({
                                                mensaje:
                                                    "Error al generar el archivo Excel."
                                            });

                                        }
                                    }

                                }
                            );

                        }
                    );

                }
            );

        }
    );
};

exports.obtenerPartidasPendientes = (req, res) => {

    Produccion.obtenerPendientes((err, resultados) => {

        if (err) {

            console.error(
                "Error al obtener partidas pendientes:",
                err
            );

            return res.status(500).json({
                mensaje:
                    "Error al obtener partidas pendientes"
            });

        }

        res.json(resultados);

    });

};

exports.enviarAProduccion = (req, res) => {

    const id_partida = req.params.id_partida;

    Compras.actualizarEstado(
        id_partida,
        "En Producción",
        (err) => {

            if (err) {
                console.error("Error al enviar partida a producción:", err);

                return res.status(500).json({
                    mensaje: "Error al enviar partida a producción",
                    error: err
                });
            }

            res.json({
                mensaje: "Partida enviada a Producción correctamente"
            });

        }
    );

};

// ========================================
// REPORTE GENERAL
// ========================================

exports.reporteGeneral = (
    req,
    res
) => {

    Produccion.reporteGeneral(
        (err, datos) => {

            if (err) {

                console.error(
                    "Error reporte general:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el reporte general de Producción"
                });

            }

const totales =
    calcularTotalesProduccion(
        datos
    );


            return res.json({
                datos,
                totales
            });

        }
    );

};


// ========================================
// REPORTE DIARIO
// ========================================

exports.reporteDiario = (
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


    Produccion.reporteDiario(
        fecha,

        (err, datos) => {

            if (err) {

                console.error(
                    "Error reporte diario:",
                    err
                );

                return res.status(500).json({
                    mensaje:
                        "Error al obtener el reporte diario de Producción"
                });

            }


           const totales =
    calcularTotalesProduccion(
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