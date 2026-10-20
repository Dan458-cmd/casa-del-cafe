const connection = require("../db");
const Partida = require("../entities/Partida");

const Compras = {



    // =====================================
    // Obtener última partida
    // =====================================

    obtenerUltimaPartida: (callback) => {

        const sql = `
            SELECT numero_partida
            FROM partidas
            ORDER BY id DESC
            LIMIT 1
        `;

        connection.query(sql, callback);

    },


    



// =====================================
// Crear compra completa con transacción
// =====================================

crearCompraCompleta: (
    numeroPartida,
    data,
    callback
) => {

    connection.beginTransaction(
        (err) => {

            if (err) {
                return callback(err);
            }


            // =====================================
            // 1. Crear partida
            // =====================================

            const sqlPartida = `
                INSERT INTO partidas
                (
                    numero_partida,
                    estado
                )
                VALUES (?, ?)
            `;

            connection.query(
                sqlPartida,
                [
                    numeroPartida,
                    "Comprado"
                ],
                (err, resultadoPartida) => {

                    if (err) {

                        return connection.rollback(
                            () => callback(err)
                        );

                    }


                    const idPartida =
                        resultadoPartida.insertId;


                    // =====================================
                    // 2. Crear compra
                    // =====================================

                    const sqlCompra = `
    INSERT INTO compras
    (
        id_partida,
        numero_partida,
        fecha,
        cliente,
        peso_bruto,
        tara,
        peso_neto,
        quintales,
        tipo_pago,
        precio,
        total,
        estado
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;


                    connection.query(
                        sqlCompra,
                        [
    idPartida,
    numeroPartida,
    data.fecha,
    data.cliente,
    data.peso_bruto,
    data.tara,
    data.peso_neto,
    data.quintales,
    data.tipo_pago,
    data.precio,
    data.total,
    "Comprado"
],
                        (err, resultadoCompra) => {

                            if (err) {

                                return connection.rollback(
                                    () => callback(err)
                                );

                            }


                            const idCompra =
                                resultadoCompra.insertId;


                            // =====================================
                            // FUNCIÓN PARA CONFIRMAR TRANSACCIÓN
                            // =====================================

                            const confirmar = () => {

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
                                                id_partida:
                                                    idPartida,

                                                id_compra:
                                                    idCompra,

                                                numero_partida:
                                                    numeroPartida
                                            }
                                        );

                                    }
                                );

                            };


                            // =====================================
                            // 3. SI ES EFECTIVO
                            // =====================================

                            if (
                                data.tipo_pago !==
                                "Transferencia"
                            ) {

                                return confirmar();

                            }


                            // =====================================
                            // 4. SI ES TRANSFERENCIA
                            // =====================================

                            const sqlTransferencia = `
                                INSERT INTO transferencias
                                (
                                    id_compra,
                                    banco,
                                    numero_cuenta,
                                    tipo_cuenta,
                                    nombre_transferencia,
                                    fecha_pago
                                )
                                VALUES (?, ?, ?, ?, ?, ?)
                            `;


                            connection.query(
                                sqlTransferencia,
                                [
                                    idCompra,
                                    data.banco,
                                    data.numero_cuenta,
                                    data.tipo_cuenta,
                                    data.nombre_transferencia,
                                    data.fecha_pago
                                ],
                                (err) => {

                                    if (err) {

                                        return connection.rollback(
                                            () => callback(err)
                                        );

                                    }


                                    confirmar();

                                }
                            );

                        }
                    );

                }
            );

        }
    );

},

    // =====================================
    // Compras pendientes
    // =====================================

   obtenerComprasPendientes: (callback) => {

    const sql = `
        SELECT
            c.*,
            t.banco,
            t.numero_cuenta,
            t.tipo_cuenta,
            t.nombre_transferencia,
            t.fecha_pago
        FROM compras c
        LEFT JOIN transferencias t
            ON t.id_compra = c.id
        WHERE c.estado = 'Comprado'
        ORDER BY c.fecha ASC
    `;

    connection.query(sql, callback);

},
    // =====================================
    // Actualizar estado
    // =====================================

  
actualizarEstado: (id_partida, estado, callback) => {

    // Esta operación corresponde exclusivamente
    // a la transición Compras → Producción.
    if (estado !== "En Producción") {
        return callback(new Error(
            "Transición de estado no permitida"
        ));
    }

    connection.beginTransaction((err) => {

        if (err) {
            return callback(err);
        }

        const cancelar = (error) => {
            connection.rollback(() => callback(error));
        };

        // 1. Consultar y bloquear la partida
        const sqlBuscar = `
            SELECT id, numero_partida, estado
            FROM partidas
            WHERE id = ?
            FOR UPDATE
        `;

        connection.query(
            sqlBuscar,
            [id_partida],
            (err, resultados) => {

                if (err) {
                    return cancelar(err);
                }

                if (resultados.length === 0) {
                    return cancelar(new Error(
                        "No se encontró la partida"
                    ));
                }

                const datos = resultados[0];
                let nuevoEstado;

                // 2. Validar transición con State
                try {
                    const partida = new Partida({
                        id: datos.id,
                        numeroPartida: datos.numero_partida,
                        estado: datos.estado
                    });

                    nuevoEstado = partida.enviarAProduccion();

                } catch (error) {
                    return cancelar(error);
                }

                // 3. Actualizar Compras
                const sqlCompras = `
                    UPDATE compras
                    SET estado = ?
                    WHERE id_partida = ?
                      AND estado = 'Comprado'
                `;

                connection.query(
                    sqlCompras,
                    [nuevoEstado, id_partida],
                    (err, resultadoCompra) => {

                        if (err) {
                            return cancelar(err);
                        }

                        if (resultadoCompra.affectedRows !== 1) {
                            return cancelar(new Error(
                                "La compra no existe o su estado no es Comprado"
                            ));
                        }

                        // 4. Actualizar Partidas
                        const sqlPartidas = `
                            UPDATE partidas
                            SET estado = ?
                            WHERE id = ?
                              AND estado = 'Comprado'
                        `;

                        connection.query(
                            sqlPartidas,
                            [nuevoEstado, id_partida],
                            (err, resultadoPartida) => {

                                if (err) {
                                    return cancelar(err);
                                }

                                if (resultadoPartida.affectedRows !== 1) {
                                    return cancelar(new Error(
                                        "No se pudo actualizar el estado de la partida"
                                    ));
                                }

                                // 5. Confirmar ambas actualizaciones
                                connection.commit((err) => {

                                    if (err) {
                                        return cancelar(err);
                                    }

                                    return callback(null, {
                                        id_partida,
                                        numero_partida: datos.numero_partida,
                                        estado: nuevoEstado,
                                        compras_actualizadas:
                                            resultadoCompra.affectedRows,
                                        partidas_actualizadas:
                                            resultadoPartida.affectedRows
                                    });
                                });
                            }
                        );
                    }
                );
            }
        );
    });
},



// =====================================
// Total general comprado
// =====================================

obtenerTotalComprado: (callback) => {

    const sql = `
        SELECT
            COALESCE(
                SUM(peso_neto),
                0
            ) AS total_comprado
        FROM compras
    `;

    connection.query(
        sql,
        callback
    );

},
    // =====================================
    // Reporte diario
    // =====================================

    obtenerReporteDiario: (fecha, callback) => {

        const sql = `
            SELECT
                c.id,
                c.id_partida,
                c.fecha,
                c.numero_partida,
                c.cliente,
                c.peso_bruto,
                c.tara,
                c.peso_neto,
                c.quintales,
                c.tipo_pago,
                c.precio,
                c.total,
                c.estado
            FROM compras c
            WHERE DATE(c.fecha) = ?
            ORDER BY c.numero_partida ASC
        `;

        connection.query(
            sql,
            [fecha],
            callback
        );

    },

    // =====================================
// Estado general de partidas
// =====================================

obtenerEstadoPartidas: (callback) => {

    const sql = `
        SELECT
            estado,
            COUNT(*) AS cantidad
        FROM partidas
        GROUP BY estado
        ORDER BY estado
    `;

    connection.query(
        sql,
        callback
    );

},

};


module.exports = Compras;