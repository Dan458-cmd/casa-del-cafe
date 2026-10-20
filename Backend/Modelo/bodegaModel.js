const connection = require("../db");
const Partida = require("../entities/Partida");

const bodegaService =
    require("../services/bodegaService");




const Bodega = {};

// ========================================
// Crear registro manual de Bodega
// ========================================
Bodega.crear = (datos, callback) => {

    const sql = `
        INSERT INTO bodega
        (
            numero_partida,
            nombre_partida,
            peso_bruto,
            numero_sacos,
            peso_neto,
            tipo_proceso,
            humedad,
            descripcion
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(
        sql,
        [
            datos.numero_partida,
            datos.nombre_partida,
            datos.peso_bruto,
            datos.numero_sacos,
            datos.peso_neto,
            datos.tipo_proceso,
            datos.humedad,
            datos.descripcion
        ],
        callback
    );
};


// ========================================
// Obtener todos los registros de Bodega
// ========================================
Bodega.obtenerTodos = (callback) => {

    const sql = `
        SELECT
            b.*,
            p.estado AS estado_partida
        FROM bodega b
        INNER JOIN partidas p
            ON b.id_partida = p.id
        ORDER BY b.fecha_registro DESC
    `;

    connection.query(sql, callback);
};

// ========================================
// Actualizar registro de Bodega
// ========================================
// ========================================
// Actualizar registro de Bodega
// ========================================

Bodega.actualizar = (id, datos, callback) => {

    const sql = `
        UPDATE bodega
        SET
            numero_lote = ?,
            numero_bodega = ?,
            humedad = ?,
            descripcion = ?
        WHERE id = ?
    `;

    connection.query(
        sql,
        [
            datos.numero_lote,
            datos.numero_bodega,
            datos.humedad,
            datos.descripcion,
            id
        ],
        callback
    );

};

Bodega.obtenerPorId = (id, callback) => {

    const sql = `
        SELECT
            b.*,
            p.estado AS estado_partida
        FROM bodega b
        INNER JOIN partidas p
            ON b.id_partida = p.id
        WHERE b.id = ?
    `;

    connection.query(
        sql,
        [id],
        callback
    );
};

// ========================================
// OBTENER BODEGA POR NÚMERO DE PARTIDA
// ========================================

Bodega.obtenerPorNumeroPartida = (
    numeroPartida,
    callback
) => {

    const sql = `
        SELECT
            b.id,
            b.id_partida,
            b.numero_partida,
            b.nombre_partida,
            b.tipo_proceso,

            b.peso_entrada_produccion,
            b.peso_esperado_bodega,
            b.peso_recibido_bodega,

            b.merma,
            b.quintales,
            b.numero_sacos,

            b.saldo_anterior,
            b.saldo_utilizado,
            b.saldo_generado,

            b.numero_lote,
            b.numero_bodega,
            b.humedad,
            b.descripcion,
            b.fecha_registro,

            p.estado AS estado_partida

        FROM bodega b

        INNER JOIN partidas p
            ON p.id = b.id_partida

        WHERE b.numero_partida = ?

        LIMIT 1
    `;


    connection.query(
        sql,
        [numeroPartida],
        callback
    );

};

// ========================================
// REPORTE DIARIO DE BODEGA
// ========================================

Bodega.obtenerReporteDiario = (
    fecha,
    callback
) => {

    const sql = `
        SELECT
            b.id,
            b.id_partida,
            b.fecha_registro,
            b.numero_partida,
            b.tipo_proceso,

            b.peso_entrada_produccion,
            b.peso_esperado_bodega,
            b.peso_recibido_bodega,

            b.merma,
            b.quintales,
            b.numero_sacos,

            b.saldo_anterior,
            b.saldo_utilizado,
            b.saldo_generado,

            b.numero_lote,
            b.numero_bodega,
            b.humedad,

            c.cliente,
            c.estado

        FROM bodega b

        INNER JOIN compras c
            ON b.id_partida = c.id_partida

        WHERE DATE(b.fecha_registro) = ?

        ORDER BY
            b.fecha_registro DESC,
            b.id DESC
    `;

    connection.query(
        sql,
        [fecha],
        callback
    );

};

// ========================================
// OBTENER STOCK ACTUAL POR PROCESO
// ========================================

Bodega.obtenerStock = (callback) => {

    const sql = `
        SELECT
            tipo_proceso,
            saldo_libras
        FROM stock_bodega
        ORDER BY tipo_proceso
    `;

    connection.query(
        sql,
        callback
    );

};




// ========================================
// REGISTRAR PESAJE DE BODEGA
// ========================================

Bodega.registrarPesaje = (
    id,
    datos,
    callback
) => {

    connection.beginTransaction((err) => {

        if (err) {
            return callback(err);
        }


        


            // ========================================
            // FUNCIÓN AUXILIAR PARA ROLLBACK
            // ========================================

            const cancelar = (error) => {

                connection.rollback(() => {

                  

                    callback(error);

                });

            };


            // ========================================
            // 1. OBTENER REGISTRO DE BODEGA
            // ========================================

            const sqlBodega = `
    SELECT
        id,
        id_partida,
        numero_partida,
        peso_entrada_produccion,
        peso_recibido_bodega,
        tipo_proceso
    FROM bodega
    WHERE id = ?
    FOR UPDATE
`;


            connection.query(
                sqlBodega,
                [id],

                (err, resultados) => {

                    if (err) {
                        return cancelar(err);
                    }


                    if (resultados.length === 0) {

                        return cancelar({
                            mensaje:
                                "Registro de Bodega no encontrado"
                        });
                    }


                    const registro =
                        resultados[0];

                        const tipoProceso =
    registro.tipo_proceso;


                    // ========================================
                    // Evitar doble pesaje
                    // ========================================

                    if (
                        registro.peso_recibido_bodega !== null
                    ) {

                        return cancelar({
                            mensaje:
                                "Esta partida ya fue pesada en Bodega"
                        });
                    }


                    const pesoEntrada =
                        Number(
                            registro.peso_entrada_produccion
                        );


                    const pesoRecibido =
                        Number(
                            datos.peso_recibido_bodega
                        );


                    // ========================================
                    // 2. VALIDACIONES
                    // ========================================

                    if (
                        !Number.isFinite(
                            pesoRecibido
                        ) ||
                        pesoRecibido <= 0
                    ) {

                        return cancelar({
                            mensaje:
                                "El peso recibido debe ser mayor a 0"
                        });
                    }


                    if (
                        pesoRecibido >
                        pesoEntrada
                    ) {

                        return cancelar({
                            mensaje:
                                "El peso recibido no puede ser mayor al peso que ingresó a Producción"
                        });
                    }


                    // ========================================
// 3. CALCULAR DATOS DEL PESAJE
//    MEDIANTE LA CAPA DE SERVICIO
// ========================================

let datosPesaje;

try {

    datosPesaje =
        bodegaService.calcularDatosPesaje(
            pesoEntrada,
            pesoRecibido
        );

} catch (error) {

    return cancelar({
        mensaje: error.message
    });

}


const merma =
    datosPesaje.merma;

const quintales =
    datosPesaje.quintales;

                    // ========================================
                    // 4. OBTENER Y BLOQUEAR STOCK
                    // ========================================

                    const sqlStock = `
    SELECT
        saldo_libras

    FROM stock_bodega

    WHERE tipo_proceso = ?

    FOR UPDATE
`;


                    connection.query(
    sqlStock,
    [tipoProceso],

    (err, stockResultados) => {

                            if (err) {
                                return cancelar(err);
                            }


                            if (
                                stockResultados.length === 0
                            ) {

                                return cancelar({
                                    mensaje:
                                        "No existe el registro de stock de Bodega"
                                });
                            }


                            const saldoAnterior =
                                Number(
                                    stockResultados[0]
                                        .saldo_libras
                                );


                            // ========================================
// 5. CALCULAR SACOS Y SALDO
//    MEDIANTE LA CAPA DE SERVICIO
// ========================================

let distribucion;

try {

    distribucion =
        bodegaService.calcularSacosYSaldo(
            pesoRecibido,
            saldoAnterior
        );

} catch (error) {

    return cancelar({
        mensaje: error.message
    });

}


const numeroSacos =
    distribucion.numeroSacos;

const saldoUtilizado =
    distribucion.saldoUtilizado;

const saldoGenerado =
    distribucion.saldoGenerado;

const saldoNuevo =
    distribucion.saldoNuevo;

                            // ========================================
                            // 6. ACTUALIZAR BODEGA
                            // ========================================

                            const sqlActualizar = `
                                UPDATE bodega

                                SET
                                    peso_recibido_bodega = ?,
                                    merma = ?,
                                    quintales = ?,
                                    numero_sacos = ?,

                                    saldo_anterior = ?,
                                    saldo_utilizado = ?,
                                    saldo_generado = ?,

                                    peso_neto = ?,

                                    numero_lote = ?,
                                    numero_bodega = ?,
                                    humedad = ?

                                WHERE id = ?
                            `;


                            connection.query(
                                sqlActualizar,

                                [
                                    pesoRecibido,
                                    merma,
                                    quintales,
                                    numeroSacos,

                                    saldoAnterior,
                                    saldoUtilizado,
                                    saldoGenerado,

                                    pesoRecibido,

                                    datos.numero_lote,
                                    datos.numero_bodega,
                                    datos.humedad,

                                    id
                                ],

                                (err) => {

                                    if (err) {
                                        return cancelar(err);
                                    }


                                    // ========================================
                                    // 7. ACTUALIZAR STOCK GLOBAL
                                    // ========================================

                                    const sqlActualizarStock = `
    UPDATE stock_bodega

    SET saldo_libras = ?

    WHERE tipo_proceso = ?
`;


                                    connection.query(
    sqlActualizarStock,
    [
        saldoNuevo,
        tipoProceso
    ],

                                        (err) => {

                                            if (err) {
                                                return cancelar(err);
                                            }


                                            // ========================================
                                            // 8. REGISTRAR MOVIMIENTOS
                                            // ========================================

                                            const movimientos = [];


                                            if (
                                                saldoUtilizado > 0
                                            ) {

                                                movimientos.push([
    registro.id_partida,
    registro.numero_partida,
    tipoProceso,
    "USO_SALDO",
    saldoUtilizado,
    saldoAnterior,
    Number(
        (
            saldoAnterior -
            saldoUtilizado
        ).toFixed(2)
    )
]);
                                            }


                                            if (
                                                saldoGenerado > 0
                                            ) {

                                                movimientos.push([
    registro.id_partida,
    registro.numero_partida,
    tipoProceso,
    "ENTRADA_SALDO",
    saldoGenerado,
    Number(
        (
            saldoAnterior -
            saldoUtilizado
        ).toFixed(2)
    ),
    saldoNuevo
]);
                                            }


                                            const finalizar =
                                                () => {

                                                    connection.commit(
                                                        (err) => {

                                                            if (err) {
                                                                return cancelar(err);
                                                            }


                                                          


                                                            callback(
                                                                null,
                                                                {

                                                                    mensaje:
                                                                        "Pesaje de Bodega registrado correctamente",

                                                                    peso_entrada:
                                                                        pesoEntrada,

                                                                    peso_recibido:
                                                                        pesoRecibido,

                                                                    merma:
                                                                        merma,

                                                                    quintales:
                                                                        quintales,

                                                                    sacos:
                                                                        numeroSacos,

                                                                    saldo_anterior:
                                                                        saldoAnterior,

                                                                    saldo_utilizado:
                                                                        saldoUtilizado,

                                                                    saldo_generado:
                                                                        saldoGenerado,

                                                                    saldo_nuevo:
                                                                        saldoNuevo

                                                                }
                                                            );

                                                        }
                                                    );

                                                };


                                            // ========================================
                                            // SI NO HAY MOVIMIENTOS
                                            // ========================================

                                            if (
                                                movimientos.length === 0
                                            ) {

                                                return finalizar();
                                            }


                                            const sqlMovimiento = `
    INSERT INTO movimientos_stock_bodega
    (
        id_partida,
        numero_partida,
        tipo_proceso,
        tipo_movimiento,
        libras,
        saldo_anterior,
        saldo_nuevo
    )

    VALUES ?
`;


                                            connection.query(
                                                sqlMovimiento,
                                                [movimientos],

                                                (err) => {

                                                    if (err) {
                                                        return cancelar(err);
                                                    }


                                                    finalizar();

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

        });

    

};

// ========================================
// Enviar una partida de Producción a Bodega
// ========================================


Bodega.enviarDesdeProduccion = (
    idPartida,
    callback
) => {

    connection.beginTransaction(
        (err) => {

            if (err) {
                return callback(err);
            }


            // ========================================
            // 1. Obtener datos de Producción
            // ========================================

            
const sqlDatos = `
    SELECT
        p.id_partida,
        p.numero_partida,
        p.peso_bruto,
        p.peso_neto,
        p.tipo_proceso,
        c.cliente,
        c.estado AS estado_compra,
        pa.estado AS estado_partida

    FROM produccion p

    INNER JOIN compras c
        ON p.id_partida = c.id_partida

    INNER JOIN partidas pa
        ON p.id_partida = pa.id

    WHERE p.id_partida = ?

    FOR UPDATE
`;


            connection.query(
                sqlDatos,
                [idPartida],

                (err, resultados) => {

                    if (err) {

                        return connection.rollback(
                            () => callback(err)
                        );

                    }


                    if (
                        resultados.length === 0
                    ) {

                        return connection.rollback(
                            () => callback({
                                mensaje:
                                    "No se encontró producción para esta partida"
                            })
                        );

                    }


                    const datos =
                        resultados[0];

                        
// ========================================
// VALIDAR TRANSICIÓN CON PATRÓN STATE
// ========================================

let nuevoEstado;

try {

    // Verificar consistencia entre tablas
    if (datos.estado_compra !== datos.estado_partida) {
        throw new Error(
            "Los estados de Compras y Partidas no coinciden"
        );
    }

    // Crear entidad con el estado real de MySQL
    const partida = new Partida({
        id: datos.id_partida,
        numeroPartida: datos.numero_partida,
        estado: datos.estado_partida
    });

    // State determina si la transición es válida
    nuevoEstado = partida.enviarABodega();

} catch (error) {

    return connection.rollback(() => {
        callback({
            mensaje: error.message
        });
    });

}



                    // ========================================
// 2. CALCULAR DATOS DE BODEGA
//    MEDIANTE LA CAPA DE SERVICIO
// ========================================

let datosEsperados;

try {

    datosEsperados =
        bodegaService.calcularDatosEsperados(
            datos.peso_bruto,
            datos.tipo_proceso
        );

} catch (error) {

    return connection.rollback(
        () => callback({
            mensaje: error.message
        })
    );

}


const pesoEntrada =
    datosEsperados.pesoEntrada;

const pesoEsperado =
    datosEsperados.pesoEsperado;



                    // ========================================
                    // 4. Verificar duplicado
                    // ========================================

                    const sqlExiste = `
                        SELECT id
                        FROM bodega
                        WHERE id_partida = ?
                        LIMIT 1
                    `;


                    connection.query(
                        sqlExiste,
                        [idPartida],

                        (err, existe) => {

                            if (err) {

                                return connection.rollback(
                                    () => callback(err)
                                );

                            }


                            if (
                                existe.length > 0
                            ) {

                                return connection.rollback(
                                    () => callback({
                                        mensaje:
                                            "Esta partida ya se encuentra en Bodega"
                                    })
                                );

                            }


                            // ========================================
                            // 5. Crear registro pendiente de pesaje
                            // ========================================

                            const sqlBodega = `
                                INSERT INTO bodega
                                (
                                    id_partida,
                                    numero_partida,
                                    nombre_partida,

                                    peso_entrada_produccion,
                                    peso_esperado_bodega,

                                    peso_bruto,
                                    numero_sacos,
                                    peso_neto,

                                    tipo_proceso,

                                    humedad,

                                    saldo_anterior,
                                    saldo_utilizado,
                                    saldo_generado,

                                    descripcion
                                )

                                VALUES (
                                    ?, ?, ?,
                                    ?, ?,
                                    ?, ?, ?,
                                    ?,
                                    ?,
                                    ?, ?, ?,
                                    ?
                                )
                            `;


                            connection.query(
                                sqlBodega,

                                [
                                    datos.id_partida,
                                    datos.numero_partida,
                                    datos.cliente,

                                    pesoEntrada,
                                    pesoEsperado,

                                    // Compatibilidad temporal
                                    // con columnas anteriores
                                    pesoEntrada,
                                    0,
                                    0,

                                    datos.tipo_proceso,

                                    null,

                                    0,
                                    0,
                                    0,

                                    null
                                ],

                                (
                                    err,
                                    resultadoBodega
                                ) => {

                                    if (err) {

                                        return connection.rollback(
                                            () => callback(err)
                                        );

                                    }


                                    // ========================================
                                    // 6. Actualizar Compras
                                    // ========================================

                                    const sqlCompras = `
                                     UPDATE compras
                                     SET estado = ?
                                     WHERE id_partida = ?
                                     AND estado = 'En Producción'
                                        `;


                                    connection.query(
                                        sqlCompras,
                                        [nuevoEstado, idPartida],

                                        (err, resultadoCompra) => {

                                            if (err) {

                                                return connection.rollback(
                                                    () => callback(err)
                                                );

                                            }

if (resultadoCompra.affectedRows !== 1) {
    return connection.rollback(() => callback({
        mensaje:
            "No se pudo actualizar el estado de Compras"
    }));
}
                                            // ========================================
                                            // 7. Actualizar Partidas
                                            // ========================================

                                            const sqlPartidas = `
    UPDATE partidas
    SET estado = ?
    WHERE id = ?
      AND estado = 'En Producción'
`;


                                            connection.query(
                                                sqlPartidas,
                                                [nuevoEstado, idPartida],

                                                (err, resultadoPartida) => {

                                                    if (err) {

                                                        return connection.rollback(
                                                            () => callback(err)
                                                        );

                                                    }

                                                    if (resultadoPartida.affectedRows !== 1) {
    return connection.rollback(() => callback({
        mensaje:
            "No se pudo actualizar el estado de la partida"
    }));
}


                                                    // ========================================
                                                    // 8. Confirmar
                                                    // ========================================

                                                    connection.commit(
                                                        (err) => {

                                                            if (err) {

                                                                return connection.rollback(
                                                                    () => callback(err)
                                                                );

                                                            }


                                                            callback(
                                                                null,
                                                                {

                                                                    mensaje:
                                                                        "Partida enviada a Bodega correctamente",

                                                                    id_bodega:
                                                                        resultadoBodega.insertId,

                                                                    peso_entrada:
                                                                        pesoEntrada,

                                                                    peso_esperado:
                                                                        pesoEsperado,

                                                                    tipo_proceso:
                                                                        datos.tipo_proceso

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

        }
    );


   

};

   
   
// ========================================
// REPORTE TOTAL DE BODEGA
// ========================================

Bodega.obtenerReporteTotal = (callback) => {

    const query = `
        SELECT
            b.id,
            b.id_partida,
            b.fecha_registro,
            b.numero_partida,
            b.tipo_proceso,

            b.peso_entrada_produccion,
            b.peso_esperado_bodega,
            b.peso_recibido_bodega,

            b.merma,
            b.quintales,
            b.numero_sacos,

            b.saldo_anterior,
            b.saldo_utilizado,
            b.saldo_generado,

            b.numero_lote,
            b.numero_bodega,
            b.humedad,

            c.cliente,
            c.estado

        FROM bodega b

        INNER JOIN compras c
            ON b.id_partida = c.id_partida

        ORDER BY
            b.fecha_registro DESC,
            b.id DESC
    `;

    connection.query(
        query,
        callback
    );

};

// ========================================
// MERMA REAL POR TIPO DE PROCESO
// ========================================

Bodega.obtenerMermaPorProceso = (callback) => {

    const sql = `
        SELECT
            tipo_proceso,
            COALESCE(
                SUM(merma),
                0
            ) AS total_merma
        FROM bodega
        WHERE merma IS NOT NULL
          AND tipo_proceso IS NOT NULL
        GROUP BY tipo_proceso
        ORDER BY tipo_proceso
    `;

    connection.query(
        sql,
        callback
    );

};

module.exports = Bodega;