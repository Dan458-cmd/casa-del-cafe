
const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../../app");
const connection = require("../../db");

const db = connection.promise();

describe("Integración State - Compras", () => {

    let token;
    let idPartida = null;

    beforeAll(async () => {

        if (process.env.DB_NAME !== "casa_cafe_test") {
            throw new Error(
                "SEGURIDAD: base de datos incorrecta"
            );
        }

        const [base] = await db.query(
            "SELECT DATABASE() AS nombre"
        );

        if (base[0].nombre !== "casa_cafe_test") {
            throw new Error(
                "Conexión MySQL fuera de casa_cafe_test"
            );
        }

        const [usuarios] = await db.query(
            `SELECT id
             FROM usuarios
             WHERE correo = ?`,
            ["state_test@casacafe.local"]
        );

        if (usuarios.length !== 1) {
            throw new Error(
                "Usuario de integración no encontrado"
            );
        }

        token = jwt.sign(
            {
                id: usuarios[0].id,
                usuario: "Usuario Integracion State"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    });

    test(
        "Permite Comprado → En Producción y rechaza duplicados",
        async () => {

            try {

                // 1. Registrar compra
                const compra = await request(app)
                    .post("/api/compras")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    )
                    .send({
                        fecha: "2026-10-13",
                        cliente: "CLIENTE_TEST_STATE",
                        peso_bruto: 1000,
                        tipo_pago: "Efectivo"
                    });

                expect(compra.statusCode).toBe(200);
                expect(compra.body.mensaje)
                    .toBe("Compra registrada correctamente");

                idPartida = compra.body.id_partida;

                expect(Number(idPartida))
                    .toBeGreaterThan(0);

                // 2. Verificar estado inicial
                const [inicial] = await db.query(
                    `SELECT
                        p.estado AS estado_partida,
                        c.estado AS estado_compra
                     FROM partidas p
                     INNER JOIN compras c
                        ON c.id_partida = p.id
                     WHERE p.id = ?`,
                    [idPartida]
                );

                expect(inicial).toHaveLength(1);
                expect(inicial[0].estado_partida)
                    .toBe("Comprado");
                expect(inicial[0].estado_compra)
                    .toBe("Comprado");

                // 3. Enviar a Producción
                const envio = await request(app)
                    .put(
                        `/api/compras/enviar/${idPartida}`
                    )
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    );

                expect(envio.statusCode).toBe(200);
                expect(envio.body.estado)
                    .toBe("En Producción");

                // 4. Verificar estados en MySQL
                const [actualizado] = await db.query(
                    `SELECT
                        p.estado AS estado_partida,
                        c.estado AS estado_compra
                     FROM partidas p
                     INNER JOIN compras c
                        ON c.id_partida = p.id
                     WHERE p.id = ?`,
                    [idPartida]
                );

                expect(actualizado).toHaveLength(1);
                expect(actualizado[0].estado_partida)
                    .toBe("En Producción");
                expect(actualizado[0].estado_compra)
                    .toBe("En Producción");

                // 5. Intentar enviar nuevamente
                const duplicado = await request(app)
                    .put(
                        `/api/compras/enviar/${idPartida}`
                    )
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    );

                expect(duplicado.statusCode).toBe(400);
                expect(duplicado.body.mensaje)
                    .toBe(
                        "No se puede enviar a Producción desde este estado"
                    );

                // 6. Confirmar que el estado no cambió
                const [final] = await db.query(
                    `SELECT
                        p.estado AS estado_partida,
                        c.estado AS estado_compra
                     FROM partidas p
                     INNER JOIN compras c
                        ON c.id_partida = p.id
                     WHERE p.id = ?`,
                    [idPartida]
                );

                expect(final).toHaveLength(1);
                expect(final[0].estado_partida)
                    .toBe("En Producción");
                expect(final[0].estado_compra)
                    .toBe("En Producción");

            } finally {

                // Limpieza exclusiva de esta prueba
                if (idPartida !== null) {

                    await db.query(
                        "DELETE FROM compras WHERE id_partida = ?",
                        [idPartida]
                    );

                    await db.query(
                        "DELETE FROM partidas WHERE id = ?",
                        [idPartida]
                    );

                    idPartida = null;
                }
            }
        }
    );

   

    
test(
    "Permite En Producción → En Bodega y rechaza duplicados",
    async () => {

        let partidaPrueba = null;

        try {
            // 1. Registrar compra
            const compra = await request(app)
                .post("/api/compras")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fecha: "2026-10-13",
                    cliente: "CLIENTE_TEST_STATE_BODEGA",
                    peso_bruto: 1000,
                    tipo_pago: "Efectivo"
                });

            expect(compra.statusCode).toBe(200);

            partidaPrueba = Number(
                compra.body.id_partida
            );

            expect(partidaPrueba).toBeGreaterThan(0);

            const [partidas] = await db.query(
                `SELECT numero_partida
                 FROM partidas
                 WHERE id = ?`,
                [partidaPrueba]
            );

            expect(partidas).toHaveLength(1);

            const numeroPartida =
                partidas[0].numero_partida;

            // 2. Comprado → En Producción
            const envioProduccion = await request(app)
                .put(
                    `/api/compras/enviar/${partidaPrueba}`
                )
                .set(
                    "Authorization",
                    `Bearer ${token}`
                );

            expect(envioProduccion.statusCode)
                .toBe(200);

            // 3. Registrar Producción
            const produccion = await request(app)
                .post("/api/produccion")
                .set(
                    "Authorization",
                    `Bearer ${token}`
                )
                .send({
                    id_partida: partidaPrueba,
                    fecha: "2026-10-13",
                    numero_partida: numeroPartida,
                    tipo_proceso: "Lavado",
                    peso_bruto: 990,
                    numero_sacos: 10,
                    peso_neto: 990
                });

            expect(produccion.statusCode)
                .toBe(201);

            // 4. En Producción → En Bodega
            const envioBodega = await request(app)
                .post(
                    `/api/bodega/desde-produccion/${partidaPrueba}`
                )
                .set(
                    "Authorization",
                    `Bearer ${token}`
                );

            expect(envioBodega.statusCode)
                .toBe(200);

            // 5. Verificar estados en MySQL
            const [estados] = await db.query(
                `SELECT
                    p.estado AS estado_partida,
                    c.estado AS estado_compra
                 FROM partidas p
                 INNER JOIN compras c
                    ON c.id_partida = p.id
                 WHERE p.id = ?`,
                [partidaPrueba]
            );

            expect(estados).toHaveLength(1);

            expect(estados[0].estado_partida)
                .toBe("En Bodega");

            expect(estados[0].estado_compra)
                .toBe("En Bodega");

            // 6. Verificar registro de Bodega
            const [bodegas] = await db.query(
                `SELECT
                    id,
                    tipo_proceso,
                    peso_recibido_bodega
                 FROM bodega
                 WHERE id_partida = ?`,
                [partidaPrueba]
            );

            expect(bodegas).toHaveLength(1);

            expect(bodegas[0].tipo_proceso)
                .toBe("Lavado");

            // Todavía está pendiente de pesaje
            expect(bodegas[0].peso_recibido_bodega)
                .toBeNull();

            // 7. Intentar enviar nuevamente
            const duplicado = await request(app)
                .post(
                    `/api/bodega/desde-produccion/${partidaPrueba}`
                )
                .set(
                    "Authorization",
                    `Bearer ${token}`
                );

            // Comportamiento actual del controlador
            expect(duplicado.statusCode)
                .toBe(500);

            // 8. Comprobar que no se duplicó
            const [conteo] = await db.query(
                `SELECT COUNT(*) AS total
                 FROM bodega
                 WHERE id_partida = ?`,
                [partidaPrueba]
            );

            
            expect(Number(conteo[0].total))
                .toBe(1);

        } finally {

            if (partidaPrueba !== null) {

                // 1. Eliminar Bodega
                await db.query(
                    "DELETE FROM bodega WHERE id_partida = ?",
                    [partidaPrueba]
                );

                // 2. Eliminar Producción
                await db.query(
                    "DELETE FROM produccion WHERE id_partida = ?",
                    [partidaPrueba]
                );

                // 3. Eliminar Compra
                await db.query(
                    "DELETE FROM compras WHERE id_partida = ?",
                    [partidaPrueba]
                );

                // 4. Eliminar Partida
                await db.query(
                    "DELETE FROM partidas WHERE id = ?",
                    [partidaPrueba]
                );
            }
        }
    }
)


test(
    "Permite En Bodega → Despachado y rechaza doble despacho",
    async () => {

        let partidaPrueba = null;
        let pesajeRealizado = false;
        let saldoOriginal = null;

        const auth = {
            Authorization: `Bearer ${token}`
        };

        try {
            // 1. Verificar saldo inicial
            const [stockInicial] = await db.query(
                `SELECT saldo_libras
                 FROM stock_bodega
                 WHERE tipo_proceso = ?`,
                ["Lavado"]
            );

            expect(stockInicial).toHaveLength(1);

            saldoOriginal = Number(
                stockInicial[0].saldo_libras
            );

            // Aislar el escenario de prueba
            expect(saldoOriginal).toBe(0);

            // 2. Registrar compra
            const compra = await request(app)
                .post("/api/compras")
                .set(auth)
                .send({
                    fecha: "2026-10-14",
                    cliente: "CLIENTE_TEST_STATE_DESPACHO",
                    peso_bruto: 1000,
                    tipo_pago: "Efectivo"
                });

            expect(compra.statusCode).toBe(200);

            partidaPrueba = Number(
                compra.body.id_partida
            );

            expect(partidaPrueba).toBeGreaterThan(0);

            const [partidas] = await db.query(
                `SELECT numero_partida
                 FROM partidas
                 WHERE id = ?`,
                [partidaPrueba]
            );

            expect(partidas).toHaveLength(1);

            const numeroPartida =
                partidas[0].numero_partida;

            // 3. Enviar a Producción
            const envioProduccion = await request(app)
                .put(
                    `/api/compras/enviar/${partidaPrueba}`
                )
                .set(auth);

            expect(envioProduccion.statusCode)
                .toBe(200);

            // 4. Registrar Producción
            const produccion = await request(app)
                .post("/api/produccion")
                .set(auth)
                .send({
                    id_partida: partidaPrueba,
                    fecha: "2026-10-14",
                    numero_partida: numeroPartida,
                    tipo_proceso: "Lavado",
                    peso_bruto: 990,
                    numero_sacos: 10,
                    peso_neto: 990
                });

            expect(produccion.statusCode).toBe(201);

            // 5. Enviar a Bodega
            const envioBodega = await request(app)
                .post(
                    `/api/bodega/desde-produccion/${partidaPrueba}`
                )
                .set(auth);

            expect(envioBodega.statusCode).toBe(200);

            // 6. Obtener ID de Bodega
            const [bodegas] = await db.query(
                `SELECT id, peso_recibido_bodega
                 FROM bodega
                 WHERE id_partida = ?`,
                [partidaPrueba]
            );

            expect(bodegas).toHaveLength(1);
            expect(
                bodegas[0].peso_recibido_bodega
            ).toBeNull();

            const idBodega = bodegas[0].id;

            const datosDespacho = {
                fecha: "2026-10-14",
                direccion: "Destino de prueba Casa del Cafe"
            };

            // 7. Rechazar despacho sin pesaje
            const sinPesaje = await request(app)
                .post(
                    `/api/despachos/bodega/${idBodega}`
                )
                .set(auth)
                .send(datosDespacho);

            expect(sinPesaje.statusCode).toBe(400);

            // 8. Registrar pesaje
            const pesaje = await request(app)
                .post(
                    `/api/bodega/pesaje/${idBodega}`
                )
                .set(auth)
                .send({
                    peso_recibido_bodega: 900,
                    numero_lote: "LOTE-TEST-STATE",
                    numero_bodega: "BODEGA-TEST-01",
                    humedad: 12
                });

            // Verificar si el pesaje quedó guardado,
            // incluso si la respuesta HTTP fuera inesperada
            const [pesajeGuardado] = await db.query(
                `SELECT peso_recibido_bodega
                 FROM bodega
                 WHERE id = ?`,
                [idBodega]
            );

            pesajeRealizado =
                pesajeGuardado.length === 1 &&
                pesajeGuardado[0].peso_recibido_bodega !== null;

            expect(pesaje.statusCode).toBe(200);
            expect(pesajeRealizado).toBe(true);

            // 9. Comprobar los sacos disponibles
            const [bodegaPesada] = await db.query(
                `SELECT numero_sacos
                 FROM bodega
                 WHERE id = ?`,
                [idBodega]
            );

            expect(
                Number(bodegaPesada[0].numero_sacos)
            ).toBe(9);

            // 10. Realizar despacho
            const despacho = await request(app)
                .post(
                    `/api/despachos/bodega/${idBodega}`
                )
                .set(auth)
                .send(datosDespacho);

            expect(despacho.statusCode).toBe(200);

            // 11. Verificar estados sincronizados
            const [estados] = await db.query(
                `SELECT
                    p.estado AS estado_partida,
                    c.estado AS estado_compra
                 FROM partidas p
                 INNER JOIN compras c
                    ON c.id_partida = p.id
                 WHERE p.id = ?`,
                [partidaPrueba]
            );

            expect(estados).toHaveLength(1);

            expect(estados[0].estado_partida)
                .toBe("Despachado");

            expect(estados[0].estado_compra)
                .toBe("Despachado");

            // 12. Verificar despacho registrado
            const [despachos] = await db.query(
                `SELECT peso_despachado
                 FROM despachos
                 WHERE id_partida = ?`,
                [partidaPrueba]
            );

            expect(despachos).toHaveLength(1);

            expect(
                Number(despachos[0].peso_despachado)
            ).toBe(900);

            // 13. Rechazar doble despacho
            const duplicado = await request(app)
                .post(
                    `/api/despachos/bodega/${idBodega}`
                )
                .set(auth)
                .send(datosDespacho);

            expect(duplicado.statusCode).toBe(400);

            // 14. Verificar que sigue existiendo uno
            const [conteo] = await db.query(
                `SELECT COUNT(*) AS total
                 FROM despachos
                 WHERE id_partida = ?`,
                [partidaPrueba]
            );

            expect(Number(conteo[0].total))
                .toBe(1);

        } finally {

            if (partidaPrueba !== null) {

                // Eliminar registros dependientes
                await db.query(
                    "DELETE FROM despachos WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM conciliaciones_bodega WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM movimientos_stock_bodega WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM bodega WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM produccion WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM compras WHERE id_partida = ?",
                    [partidaPrueba]
                );

                await db.query(
                    "DELETE FROM partidas WHERE id = ?",
                    [partidaPrueba]
                );
            }

            // Restaurar saldo inicial del proceso
            if (
                pesajeRealizado &&
                saldoOriginal !== null
            ) {
                await db.query(
                    `UPDATE stock_bodega
                     SET saldo_libras = ?
                     WHERE tipo_proceso = ?`,
                    [saldoOriginal, "Lavado"]
                );
            }
        }
    }
);

 afterAll(async () => {
        await db.end();
    });

}
);


