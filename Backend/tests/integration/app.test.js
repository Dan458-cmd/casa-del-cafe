    const request = require("supertest");

    const app = require("../../app");

    const connection = require("../../db");
    const Compras =
    require("../../Modelo/comprasModel");
    const bcrypt = require("bcrypt");

    const jwt = require("jsonwebtoken");
    require("dotenv").config();
    describe(
        "Pruebas de integración de la aplicación",
        () => {

            test(
                "GET /api/health debe responder correctamente",
                async () => {

                    const response =
                        await request(app)
                            .get("/api/health");

                    expect(response.statusCode)
                        .toBe(200);

                    expect(response.body)
                        .toEqual({
                            status: "OK"
                        });

                }
            );

            test(
        "GET /api/bodega debe rechazar una petición sin token",
        async () => {

            const response =
                await request(app)
                    .get("/api/bodega");

            // Tu middleware actualmente responde 403
            // cuando NO se envía token.
            expect(response.statusCode)
                .toBe(403);

        }
    );


    test(
        "GET /api/bodega debe rechazar un token inválido",
        async () => {

            const response =
                await request(app)
                    .get("/api/bodega")
                    .set(
                        "Authorization",
                        "Bearer token-invalido"
                    );

            // Tu middleware actualmente responde 401
            // cuando el token existe pero es inválido.
            expect(response.statusCode)
                .toBe(401);

        }
    );

    test(
        "GET /api/bodega con token válido debe permitir el acceso",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    usuario: "usuario_prueba"
                },
                "clave_secreta",
                {
                    expiresIn: "1h"
                }
            );

            const response =
                await request(app)
                    .get("/api/bodega")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    );

            expect(response.statusCode)
                .toBe(200);

            expect(Array.isArray(response.body))
                .toBe(true);

        }
    );


    test(
    "POST /api/compras debe rechazar una compra menor de 100 lb",
    async () => {

        const token = jwt.sign(
            {
                id: 1,
                usuario: "usuario_prueba"
            },
            "clave_secreta",
            {
                expiresIn: "1h"
            }
        );

        const response =
            await request(app)
                .post("/api/compras")
                .set(
                    "Authorization",
                    `Bearer ${token}`
                )
                .send({
                    fecha: "2026-09-14",
                    cliente: "Cliente de prueba",
                    peso_bruto: 50,
                    tipo_pago: "Efectivo"
                });

        expect(response.statusCode)
            .toBe(400);

        expect(response.body.mensaje)
            .toBe(
                "Datos de entrada inválidos"
            );

        expect(response.body.errores)
            .toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        campo: "peso_bruto",
                        mensaje:
                            "El peso bruto debe ser como mínimo 100 libras"
                    })
                ])
            );
    }
);
        
    
    
    test(
        "POST /api/compras debe rechazar una compra con campos obligatorios faltantes",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    usuario: "usuario_prueba"
                },
                "clave_secreta",
                {
                    expiresIn: "1h"
                }
            );

            const response =
                await request(app)
                    .post("/api/compras")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    )
                    .send({
                        fecha: "2026-09-14",
                        peso_bruto: 500,
                        tipo_pago: "Efectivo"

                        // Falta cliente intencionalmente
                    });

            expect(response.statusCode)
                .toBe(400);

           expect(response.statusCode)
    .toBe(400);

expect(response.body.mensaje)
    .toBe(
        "Datos de entrada inválidos"
    );

expect(response.body.errores)
    .toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                campo: "cliente",
                mensaje:
                    "El cliente es obligatorio"
            })
        ])
    );

        }
    );
    test(
        "POST /api/compras debe registrar correctamente una compra válida",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    usuario: "usuario_prueba"
                },
                "clave_secreta",
                {
                    expiresIn: "1h"
                }
            );

            let idPartidaCreada = null;

            try {

                // ========================================
                // 1. Registrar compra
                // ========================================

                const response =
                    await request(app)
                        .post("/api/compras")
                        .set(
                            "Authorization",
                            `Bearer ${token}`
                        )
                        .send({
                            fecha: "2026-09-14",
                            cliente:
                                "CLIENTE_TEST_INTEGRACION",
                            peso_bruto: 1000,
                            tipo_pago: "Efectivo"
                        });


                // ========================================
                // 2. Comprobar respuesta HTTP
                // ========================================

                expect(response.statusCode)
                    .toBe(200);

                expect(response.body.mensaje)
                    .toBe(
                        "Compra registrada correctamente"
                    );


                // ========================================
                // 3. Guardar ID para limpieza
                // ========================================

                idPartidaCreada =
                    response.body.id_partida;

                expect(idPartidaCreada)
                    .toBeDefined();


                // ========================================
                // 4. Comprobar cálculos
                // ========================================

                expect(Number(response.body.peso_bruto))
                    .toBe(1000);

                expect(Number(response.body.quintales))
                    .toBe(10);

                expect(Number(response.body.tara))
                    .toBe(10);

                expect(Number(response.body.peso_neto))
                    .toBe(990);

                expect(
                    Number(response.body.quintales_netos)
                ).toBeCloseTo(9.9, 2);

                expect(Number(response.body.precio))
                    .toBe(300);

                expect(Number(response.body.total))
                    .toBeCloseTo(2970, 2);


                // ========================================
                // 5. Verificar persistencia en MySQL
                // ========================================

                const registros =
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                SELECT *
                                FROM compras
                                WHERE id_partida = ?
                                `,
                                [idPartidaCreada],
                                (err, rows) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve(rows);

                                }
                            );

                        }
                    );


                expect(registros.length)
                    .toBe(1);

                expect(registros[0].cliente)
                    .toBe(
                        "CLIENTE_TEST_INTEGRACION"
                    );

                expect(Number(registros[0].peso_bruto))
                    .toBe(1000);

                expect(registros[0].estado)
                    .toBe("Comprado");

            } finally {

                // ========================================
                // 6. Limpiar datos creados por la prueba
                // ========================================

                if (idPartidaCreada) {

                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                DELETE FROM compras
                                WHERE id_partida = ?
                                `,
                                [idPartidaCreada],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();

                                }
                            );

                        }
                    );


                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                DELETE FROM partidas
                                WHERE id = ?
                                `,
                                [idPartidaCreada],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();

                                }
                            );

                        }
                    );

                }

            }

        }
    );
        }

        
    );

    test(
        "POST /api/compras debe rechazar una transferencia incompleta",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    usuario: "usuario_prueba"
                },
                "clave_secreta",
                {
                    expiresIn: "1h"
                }
            );

            const clientePrueba =
                "CLIENTE_TEST_ROLLBACK";

            // ========================================
            // 1. Enviar transferencia incompleta
            // ========================================

            const response =
                await request(app)
                    .post("/api/compras")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    )
                    .send({
                        fecha: "2026-09-16",
                        cliente: clientePrueba,
                        peso_bruto: 1000,
                        tipo_pago: "Transferencia",

                        banco: "BANCO_TEST",

                        // numero_cuenta se omite
                        // intencionalmente para provocar
                        // el error en transferencias

                        tipo_cuenta: "Monetaria",

                        nombre_transferencia:
                            clientePrueba,

                        fecha_pago:
                            "2026-09-16"
                    });


            // ========================================
            // 2. La operación debe fallar
            // ========================================

           expect(response.statusCode)
    .toBe(400);

expect(response.body.mensaje)
    .toBe(
        "Datos de entrada inválidos"
    );

expect(response.body.errores)
    .toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                campo: "numero_cuenta",
                mensaje:
                    "El número de cuenta es obligatorio para una transferencia"
            })
        ])
    );


            // ========================================
            // 3. Comprobar que NO quedó la compra
            // ========================================

            const compras =
                await new Promise(
                    (resolve, reject) => {

                        connection.query(
                            `
                                SELECT *
                                FROM compras
                                WHERE cliente = ?
                            `,
                            [clientePrueba],
                            (err, rows) => {

                                if (err) {
                                    reject(err);
                                    return;
                                }

                                resolve(rows);

                            }
                        );

                    }
                );


            expect(compras.length)
                .toBe(0);


            // ========================================
            // 4. Comprobar que NO quedó la partida
            // ========================================

            const partidas =
                await new Promise(
                    (resolve, reject) => {

                        connection.query(
                            `
                                SELECT p.*
                                FROM partidas p
                                INNER JOIN compras c
                                    ON c.id_partida = p.id
                                WHERE c.cliente = ?
                            `,
                            [clientePrueba],
                            (err, rows) => {

                                if (err) {
                                    reject(err);
                                    return;
                                }

                                resolve(rows);

                            }
                        );

                    }
                );


            expect(partidas.length)
                .toBe(0);

        }
    );

    test(
        "POST /api/compras debe registrar una compra por transferencia y guardar sus datos",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    usuario: "usuario_prueba"
                },
                "clave_secreta",
                {
                    expiresIn: "1h"
                }
            );


            let idPartidaCreada = null;
            let idCompraCreada = null;


            try {

                // ========================================
                // 1. Registrar compra por transferencia
                // ========================================

                const response =
                    await request(app)
                        .post("/api/compras")
                        .set(
                            "Authorization",
                            `Bearer ${token}`
                        )
                        .send({
                            fecha: "2026-09-15",

                            cliente:
                                "CLIENTE_TEST_TRANSFERENCIA",

                            peso_bruto: 1000,

                            tipo_pago:
                                "Transferencia",

                            banco:
                                "BANCO_TEST",

                            numero_cuenta:
                                "123456789",

                            tipo_cuenta:
                                "Monetaria",

                            nombre_transferencia:
                                "CLIENTE_TEST_TRANSFERENCIA",

                            fecha_pago:
                                "2026-09-15"
                        });


                // ========================================
                // 2. Comprobar respuesta HTTP
                // ========================================

                expect(response.statusCode)
                    .toBe(200);

                expect(response.body.mensaje)
                    .toBe(
                        "Compra registrada correctamente"
                    );

                expect(response.body.tipo_pago)
                    .toBe("Transferencia");


                idPartidaCreada =
                    response.body.id_partida;

                expect(idPartidaCreada)
                    .toBeDefined();


                // ========================================
                // 3. Buscar compra en MySQL
                // ========================================

                const compras =
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    SELECT *
                                    FROM compras
                                    WHERE id_partida = ?
                                `,
                                [idPartidaCreada],
                                (err, rows) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve(rows);

                                }
                            );

                        }
                    );


                expect(compras.length)
                    .toBe(1);

                expect(compras[0].tipo_pago)
                    .toBe("Transferencia");


                idCompraCreada =
                    compras[0].id;


                // ========================================
                // 4. Buscar transferencia
                // ========================================

                const transferencias =
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    SELECT *
                                    FROM transferencias
                                    WHERE id_compra = ?
                                `,
                                [idCompraCreada],
                                (err, rows) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve(rows);

                                }
                            );

                        }
                    );


                // ========================================
                // 5. Comprobar transferencia
                // ========================================

                expect(transferencias.length)
                    .toBe(1);

                expect(transferencias[0].id_compra)
                    .toBe(idCompraCreada);

                expect(transferencias[0].banco)
                    .toBe("BANCO_TEST");

                expect(transferencias[0].numero_cuenta)
                    .toBe("123456789");

                expect(transferencias[0].tipo_cuenta)
                    .toBe("Monetaria");

                expect(
                    transferencias[0]
                        .nombre_transferencia
                ).toBe(
                    "CLIENTE_TEST_TRANSFERENCIA"
                );


            } finally {

                // ========================================
                // 6. LIMPIEZA
                // ========================================

                if (idCompraCreada) {

                    // Primero transferencia por la FK
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    DELETE FROM transferencias
                                    WHERE id_compra = ?
                                `,
                                [idCompraCreada],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();

                                }
                            );

                        }
                    );

                }


                if (idPartidaCreada) {

                    // Después compra
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    DELETE FROM compras
                                    WHERE id_partida = ?
                                `,
                                [idPartidaCreada],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();

                                }
                            );

                        }
                    );


                    // Finalmente partida
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    DELETE FROM partidas
                                    WHERE id = ?
                                `,
                                [idPartidaCreada],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();

                                }
                            );

                        }
                    );

                }

            }

        }
    );

    test(
        "POST /api/compras debe responder 403 si el usuario no tiene compras.crear",
        async () => {

            let idUsuarioPrueba = null;

            try {

                // ========================================
                // 1. Crear usuario temporal
                // ========================================

                const resultadoUsuario =
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    INSERT INTO usuarios
                                        (nombre, correo, password)
                                    VALUES (?, ?, ?)
                                `,
                                [
                                    "USUARIO_TEST_RBAC",
                                    "rbac_test@test.com",
                                    "password_test"
                                ],
                                (err, result) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve(result);
                                }
                            );

                        }
                    );

                idUsuarioPrueba =
                    resultadoUsuario.insertId;


                // ========================================
                // 2. Asignar rol Produccion
                // ========================================

                await new Promise(
                    (resolve, reject) => {

                        connection.query(
                            `
                                INSERT INTO usuario_rol
                                    (id_usuario, id_rol)
                                SELECT ?, id
                                FROM roles
                                WHERE nombre = ?
                            `,
                            [
                                idUsuarioPrueba,
                                "Produccion"
                            ],
                            (err) => {

                                if (err) {
                                    reject(err);
                                    return;
                                }

                                resolve();
                            }
                        );

                    }
                );


                // ========================================
                // 3. Generar token para ese usuario
                // ========================================

                const token = jwt.sign(
                    {
                        id: idUsuarioPrueba,
                        usuario: "USUARIO_TEST_RBAC"
                    },
                    "clave_secreta",
                    {
                        expiresIn: "1h"
                    }
                );


                // ========================================
                // 4. Intentar registrar una compra
                // ========================================

                const response =
                    await request(app)
                        .post("/api/compras")
                        .set(
                            "Authorization",
                            `Bearer ${token}`
                        )
                        .send({
                            fecha: "2026-09-17",
                            cliente: "CLIENTE_TEST_RBAC",
                            peso_bruto: 1000,
                            tipo_pago: "Efectivo"
                        });


                // ========================================
                // 5. Debe ser rechazado por RBAC
                // ========================================

                expect(response.statusCode)
                    .toBe(403);

                expect(response.body.mensaje)
                    .toBe(
                        "No tiene permiso para realizar esta acción"
                    );


                // ========================================
                // 6. Verificar que NO creó la compra
                // ========================================

                const compras =
                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    SELECT *
                                    FROM compras
                                    WHERE cliente = ?
                                `,
                                ["CLIENTE_TEST_RBAC"],
                                (err, rows) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve(rows);
                                }
                            );

                        }
                    );

                expect(compras.length)
                    .toBe(0);

            } finally {

                // ========================================
                // 7. Limpiar relación usuario-rol
                // ========================================

                if (idUsuarioPrueba) {

                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    DELETE FROM usuario_rol
                                    WHERE id_usuario = ?
                                `,
                                [idUsuarioPrueba],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();
                                }
                            );

                        }
                    );


                    // ========================================
                    // 8. Eliminar usuario temporal
                    // ========================================

                    await new Promise(
                        (resolve, reject) => {

                            connection.query(
                                `
                                    DELETE FROM usuarios
                                    WHERE id = ?
                                `,
                                [idUsuarioPrueba],
                                (err) => {

                                    if (err) {
                                        reject(err);
                                        return;
                                    }

                                    resolve();
                                }
                            );

                        }
                    );

                }

            }

        }
    );

    // ========================================
    // SEGURIDAD - SQL INJECTION EN LOGIN
    // ========================================

    test(
        "Debe rechazar intento de SQL Injection en el login",
        async () => {

            const respuesta = await request(app)
                .post("/api/usuarios/login")
                .send({
                    correo: "' OR '1'='1",
                    password: "cualquier_password"
                });

            // El atacante NO debe conseguir autenticarse
            expect(respuesta.statusCode).not.toBe(200);

            // Nunca debe recibir un JWT
            expect(respuesta.body.token).toBeUndefined();

        }
    );

    // ========================================
    // SEGURIDAD - SQL INJECTION EN COMPRAS
    // ========================================

    test(
        "Debe tratar un intento de SQL Injection como dato en Compras",
        async () => {

            const token = jwt.sign(
                {
                    id: 1,
                    correo: "admin@test.com"
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );

            const payloadSQL =
                "CLIENTE_TEST_SQL_' OR '1'='1";

            let idPartidaCreada = null;

            try {

                // ========================================
                // REALIZAR PETICIÓN
                // ========================================

                const respuesta = await request(app)
                    .post("/api/compras")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    )
                    .send({
                        fecha: "2026-09-17",
                        cliente: payloadSQL,
                        peso_bruto: 100,
                        tipo_pago: "Efectivo"
                    });


                // ========================================
                // BUSCAR INMEDIATAMENTE EL REGISTRO
                // ========================================

                const [filas] =
                    await connection.promise().query(
                        `
                        SELECT
                            id,
                            id_partida,
                            cliente
                        FROM compras
                        WHERE cliente = ?
                        ORDER BY id DESC
                        LIMIT 1
                        `,
                        [payloadSQL]
                    );


                // Guardar el ID ANTES de los expect()
                if (filas.length > 0) {

                    idPartidaCreada =
                        filas[0].id_partida;
                }


                // ========================================
                // COMPROBACIONES
                // ========================================

                expect(
                    respuesta.statusCode
                ).toBe(200);

                expect(
                    filas.length
                ).toBe(1);

                expect(
                    filas[0].cliente
                ).toBe(payloadSQL);

            } finally {

                // ========================================
                // LIMPIEZA AUTOMÁTICA
                // ========================================

                if (idPartidaCreada) {

                    await connection.promise().query(
                        `
                        DELETE FROM compras
                        WHERE id_partida = ?
                        `,
                        [idPartidaCreada]
                    );

                    await connection.promise().query(
                        `
                        DELETE FROM partidas
                        WHERE id = ?
                        `,
                        [idPartidaCreada]
                    );
                }
            }
        }
    );


    // ========================================
// TRANSACCIÓN - ROLLBACK REAL EN COMPRAS
// ========================================

test(
    "Debe ejecutar ROLLBACK si falla la transferencia después de crear partida y compra",
    async () => {

        const numeroPartida =
            `PT-ROLLBACK-${Date.now()}`;

        const clientePrueba =
            "CLIENTE_TEST_ROLLBACK_REAL";

        const datosCompra = {

            fecha:
                "2026-09-17",

            cliente:
                clientePrueba,

            peso_bruto:
                1000,

            sacos:
                10,

            tara:
                10,

            peso_neto:
                990,

            tipo_pago:
                "Transferencia",

            precio:
                300,

            total:
                2970,

            estado:
                "Comprado",

            banco:
                "BANCO_TEST",

            numero_cuenta:
                "123456789",

            tipo_cuenta:
                "Monetaria",

            nombre_transferencia:
                clientePrueba,

            // Error intencional dentro del INSERT
            // de transferencias.
            fecha_pago:
                "FECHA_INVALIDA"
        };


        // ========================================
        // 1. EJECUTAR TRANSACCIÓN
        // ========================================

        const errorTransaccion =
            await new Promise(
                (resolve) => {

                    Compras.crearCompraCompleta(
                        numeroPartida,
                        datosCompra,
                        (err) => {

                            resolve(err);
                        }
                    );

                }
            );


        // ========================================
        // 2. DEBE HABER OCURRIDO UN ERROR
        // ========================================

        expect(errorTransaccion)
            .toBeTruthy();


        // ========================================
        // 3. VERIFICAR PARTIDA
        // ========================================

        const [partidas] =
            await connection.promise().query(
                `
                    SELECT *
                    FROM partidas
                    WHERE numero_partida = ?
                `,
                [numeroPartida]
            );

        expect(partidas.length)
            .toBe(0);


        // ========================================
        // 4. VERIFICAR COMPRA
        // ========================================

        const [compras] =
            await connection.promise().query(
                `
                    SELECT *
                    FROM compras
                    WHERE cliente = ?
                `,
                [clientePrueba]
            );

        expect(compras.length)
            .toBe(0);


        // ========================================
        // 5. VERIFICAR TRANSFERENCIA
        // ========================================

        const [transferencias] =
            await connection.promise().query(
                `
                    SELECT t.*
                    FROM transferencias t

                    INNER JOIN compras c
                        ON t.id_compra = c.id

                    WHERE c.cliente = ?
                `,
                [clientePrueba]
            );

        expect(transferencias.length)
            .toBe(0);
    }
);


// ========================================
// INTEGRACIÓN - AUDITORÍA
// ========================================

test(
    "GET /api/auditoria debe rechazar una petición sin token",
    async () => {

        const response =
            await request(app)
                .get("/api/auditoria");


        expect(response.statusCode)
            .toBe(403);

        expect(response.body.mensaje)
            .toBe("Token requerido");

    }
);


test(
    "GET /api/auditoria debe permitir acceso al Administrador",
    async () => {

        const token =
            jwt.sign(
                {
                    id: 1,
                    usuario: "Administrador"
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );


        const response =
            await request(app)
                .get("/api/auditoria")
                .set(
                    "Authorization",
                    `Bearer ${token}`
                );


        expect(response.statusCode)
            .toBe(200);

        expect(
            Array.isArray(response.body)
        ).toBe(true);

    }
);


test(
    "GET /api/auditoria debe rechazar a un usuario sin auditoria.ver",
    async () => {

        let idUsuarioPrueba = null;

        try {

            // ========================================
            // 1. CREAR USUARIO TEMPORAL
            // ========================================

            const [resultadoUsuario] =
                await connection
                    .promise()
                    .query(
                        `
                            INSERT INTO usuarios
                                (nombre, correo, password)
                            VALUES (?, ?, ?)
                        `,
                        [
                            "USUARIO_TEST_AUDITORIA",
                            "auditoria_test@test.com",
                            "password_test"
                        ]
                    );


            idUsuarioPrueba =
                resultadoUsuario.insertId;


            // ========================================
            // 2. ASIGNAR ROL PRODUCCION
            // ========================================

            await connection
                .promise()
                .query(
                    `
                        INSERT INTO usuario_rol
                            (id_usuario, id_rol)

                        SELECT ?, id
                        FROM roles
                        WHERE nombre = ?
                    `,
                    [
                        idUsuarioPrueba,
                        "Produccion"
                    ]
                );


            // ========================================
            // 3. GENERAR TOKEN VÁLIDO
            // ========================================

            const token =
                jwt.sign(
                    {
                        id:
                            idUsuarioPrueba,

                        usuario:
                            "USUARIO_TEST_AUDITORIA"
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "1h"
                    }
                );


            // ========================================
            // 4. CONSULTAR AUDITORÍA
            // ========================================

            const response =
                await request(app)
                    .get("/api/auditoria")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    );


            // ========================================
            // 5. COMPROBAR RBAC
            // ========================================

            expect(response.statusCode)
                .toBe(403);

            expect(response.body.mensaje)
                .toBe(
                    "No tiene permiso para realizar esta acción"
                );


        } finally {

            // ========================================
            // 6. LIMPIEZA
            // ========================================

            if (idUsuarioPrueba) {

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuario_rol
                            WHERE id_usuario = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );


                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuarios
                            WHERE id = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );

            }

        }

    }
);

// ========================================
// INTEGRACIÓN - CICLO COMPLETO DE SESIÓN
// ========================================

test(
    "Debe registrar y cerrar correctamente una sesión de usuario",
    async () => {

        let idUsuarioPrueba = null;
        let idSesionPrueba = null;

        const correoPrueba =
            "sesion_integracion@test.com";

        const passwordPrueba =
            "PasswordTest123";


        try {

            // ========================================
            // 1. CREAR CONTRASEÑA CIFRADA
            // ========================================

            const passwordHash =
                await bcrypt.hash(
                    passwordPrueba,
                    10
                );


            // ========================================
            // 2. CREAR USUARIO TEMPORAL
            // ========================================

            const [resultadoUsuario] =
                await connection
                    .promise()
                    .query(
                        `
                            INSERT INTO usuarios
                                (nombre, correo, password)
                            VALUES (?, ?, ?)
                        `,
                        [
                            "USUARIO_TEST_SESION",
                            correoPrueba,
                            passwordHash
                        ]
                    );


            idUsuarioPrueba =
                resultadoUsuario.insertId;


            // ========================================
            // 3. ASIGNAR ROL
            // ========================================

            await connection
                .promise()
                .query(
                    `
                        INSERT INTO usuario_rol
                            (id_usuario, id_rol)

                        SELECT ?, id
                        FROM roles
                        WHERE nombre = ?
                    `,
                    [
                        idUsuarioPrueba,
                        "Produccion"
                    ]
                );


            // ========================================
            // 4. REALIZAR LOGIN
            // ========================================

            const loginResponse =
                await request(app)
                    .post(
                        "/api/usuarios/login"
                    )
                    .send({
                        correo:
                            correoPrueba,

                        password:
                            passwordPrueba
                    });


            // ========================================
            // 5. COMPROBAR LOGIN
            // ========================================

            expect(
                loginResponse.statusCode
            ).toBe(200);

            expect(
                loginResponse.body.mensaje
            ).toBe(
                "Login exitoso"
            );

            expect(
                loginResponse.body.token
            ).toBeDefined();

            expect(
                loginResponse.body.sesion
            ).toBeDefined();

            expect(
                loginResponse.body.sesion.id
            ).toBeDefined();


            idSesionPrueba =
                loginResponse.body.sesion.id;


            // ========================================
            // 6. COMPROBAR SESIÓN ACTIVA EN MYSQL
            // ========================================

            const [sesionesActivas] =
                await connection
                    .promise()
                    .query(
                        `
                            SELECT *
                            FROM sesiones
                            WHERE id = ?
                              AND id_usuario = ?
                        `,
                        [
                            idSesionPrueba,
                            idUsuarioPrueba
                        ]
                    );


            expect(
                sesionesActivas.length
            ).toBe(1);

            expect(
                Number(
                    sesionesActivas[0].activa
                )
            ).toBe(1);

            expect(
                sesionesActivas[0].fecha_inicio
            ).not.toBeNull();

            expect(
                sesionesActivas[0].fecha_fin
            ).toBeNull();


            // ========================================
            // 7. CERRAR SESIÓN MEDIANTE LA API
            // ========================================

            const logoutResponse =
                await request(app)
                    .post(
                        "/api/usuarios/logout"
                    )
                    .set(
                        "Authorization",
                        `Bearer ${loginResponse.body.token}`
                    )
                    .send({
                        id_sesion:
                            idSesionPrueba
                    });


            // ========================================
            // 8. COMPROBAR RESPUESTA DEL LOGOUT
            // ========================================

            expect(
                logoutResponse.statusCode
            ).toBe(200);

            expect(
                logoutResponse.body.mensaje
            ).toBe(
                "Sesión cerrada correctamente"
            );


            // ========================================
            // 9. COMPROBAR SESIÓN CERRADA EN MYSQL
            // ========================================

            const [sesionesCerradas] =
                await connection
                    .promise()
                    .query(
                        `
                            SELECT *
                            FROM sesiones
                            WHERE id = ?
                              AND id_usuario = ?
                        `,
                        [
                            idSesionPrueba,
                            idUsuarioPrueba
                        ]
                    );


            expect(
                sesionesCerradas.length
            ).toBe(1);

            expect(
                Number(
                    sesionesCerradas[0].activa
                )
            ).toBe(0);

            expect(
                sesionesCerradas[0].fecha_fin
            ).not.toBeNull();


        } finally {

            // ========================================
            // 10. LIMPIAR AUDITORÍA DE LA PRUEBA
            // ========================================

            if (idUsuarioPrueba) {

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM auditoria
                            WHERE id_usuario = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );


                // ========================================
                // 11. LIMPIAR SESIONES
                // ========================================

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM sesiones
                            WHERE id_usuario = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );


                // ========================================
                // 12. LIMPIAR RELACIÓN USUARIO-ROL
                // ========================================

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuario_rol
                            WHERE id_usuario = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );


                // ========================================
                // 13. ELIMINAR USUARIO TEMPORAL
                // ========================================

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuarios
                            WHERE id = ?
                        `,
                        [
                            idUsuarioPrueba
                        ]
                    );

            }

        }

    }
);

// ========================================
// INTEGRACIÓN - CONSULTA DE SESIONES
// ========================================

test(
    "GET /api/sesiones debe rechazar una petición sin token",
    async () => {

        const response =
            await request(app)
                .get("/api/sesiones");


        expect(response.statusCode)
            .toBe(403);

        expect(response.body.mensaje)
            .toBe("Token requerido");

    }
);


test(
    "GET /api/sesiones debe permitir acceso al Administrador",
    async () => {

        const token =
            jwt.sign(
                {
                    id: 1,
                    correo:
                        "admin@test.com"
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );


        const response =
            await request(app)
                .get("/api/sesiones")
                .set(
                    "Authorization",
                    `Bearer ${token}`
                );


        expect(response.statusCode)
            .toBe(200);

        expect(
            Array.isArray(response.body)
        ).toBe(true);

    }
);


test(
    "GET /api/sesiones debe rechazar a un usuario sin sesiones.ver",
    async () => {

        let idUsuarioPrueba = null;

        try {

            // ========================================
            // CREAR USUARIO TEMPORAL
            // ========================================

            const [resultadoUsuario] =
                await connection
                    .promise()
                    .query(
                        `
                            INSERT INTO usuarios
                                (nombre, correo, password)
                            VALUES (?, ?, ?)
                        `,
                        [
                            "USUARIO_TEST_SESIONES_RBAC",
                            "sesiones_rbac@test.com",
                            "password_test"
                        ]
                    );


            idUsuarioPrueba =
                resultadoUsuario.insertId;


            // ========================================
            // ASIGNAR ROL PRODUCCION
            // ========================================

            await connection
                .promise()
                .query(
                    `
                        INSERT INTO usuario_rol
                            (id_usuario, id_rol)

                        SELECT ?, id
                        FROM roles
                        WHERE nombre = ?
                    `,
                    [
                        idUsuarioPrueba,
                        "Produccion"
                    ]
                );


            // ========================================
            // GENERAR JWT VÁLIDO
            // ========================================

            const token =
                jwt.sign(
                    {
                        id:
                            idUsuarioPrueba,

                        correo:
                            "sesiones_rbac@test.com"
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "1h"
                    }
                );


            // ========================================
            // CONSULTAR SESIONES
            // ========================================

            const response =
                await request(app)
                    .get("/api/sesiones")
                    .set(
                        "Authorization",
                        `Bearer ${token}`
                    );


            // ========================================
            // COMPROBAR RBAC
            // ========================================

            expect(response.statusCode)
                .toBe(403);

            expect(response.body.mensaje)
                .toBe(
                    "No tiene permiso para realizar esta acción"
                );


        } finally {

            // ========================================
            // LIMPIEZA
            // ========================================

            if (idUsuarioPrueba) {

                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuario_rol
                            WHERE id_usuario = ?
                        `,
                        [idUsuarioPrueba]
                    );


                await connection
                    .promise()
                    .query(
                        `
                            DELETE FROM usuarios
                            WHERE id = ?
                        `,
                        [idUsuarioPrueba]
                    );

            }

        }

    }
);


    // ========================================
    // CERRAR CONEXIÓN DESPUÉS DE LAS PRUEBAS
    // ========================================

    afterAll((done) => {

        connection.end((err) => {

            if (err) {
                done(err);
                return;
            }

            done();

        });

    });