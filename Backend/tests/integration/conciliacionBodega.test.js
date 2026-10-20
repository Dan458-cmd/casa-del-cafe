
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../../app");
const connection = require("../../db");

require("dotenv").config();

describe("Integración - Conciliación física de Bodega", () => {

    const RUTA = "/api/conciliaciones-bodega";

    let tokenAdmin;
    let tokenSinPermiso;
    let idBodega;
    let idPartida;
    let pesoSistema;
    let sacosSistema;

    const idsCreados = [];

    const consultar = async (sql, valores = []) => {
        const [filas] = await connection.promise()
            .query(sql, valores);

        return filas;
    };

    beforeAll(async () => {

        // Administrador existente en la BD de pruebas.
        tokenAdmin = jwt.sign(
            {
                id: 1,
                usuario: "Administrador"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Usuario Producción existente, sin permiso
        // para realizar conciliaciones físicas.
        tokenSinPermiso = jwt.sign(
            {
                id: 37,
                usuario: "Usuario Produccion"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Seleccionar una partida real de Bodega
        // sin alterar su inventario.
        const registros = await consultar(`
            SELECT
                id,
                id_partida,
                numero_sacos,
                peso_recibido_bodega
            FROM bodega
            ORDER BY id DESC
            LIMIT 1
        `);

        if (registros.length === 0) {
            throw new Error(
                "No existen registros en Bodega para las pruebas"
            );
        }

        const bodega = registros[0];

        idBodega = bodega.id;
        idPartida = bodega.id_partida;
        sacosSistema = Number(bodega.numero_sacos);
        pesoSistema = Number(bodega.peso_recibido_bodega);
    });

    // ========================================
    // SEGURIDAD JWT
    // ========================================

    test("POST sin token debe responder 403", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .send({
                id_bodega: idBodega,
                sacos_fisicos: sacosSistema,
                peso_fisico: pesoSistema
            });

        expect(respuesta.statusCode).toBe(403);
    });

    test("POST con token inválido debe responder 401", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", "Bearer token-invalido")
            .send({
                id_bodega: idBodega,
                sacos_fisicos: sacosSistema,
                peso_fisico: pesoSistema
            });

        expect(respuesta.statusCode).toBe(401);
    });

    // ========================================
    // RBAC
    // ========================================

    test("POST sin permiso debe responder 403", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", `Bearer ${tokenSinPermiso}`)
            .send({
                id_bodega: idBodega,
                sacos_fisicos: sacosSistema,
                peso_fisico: pesoSistema
            });

        expect(respuesta.statusCode).toBe(403);
    });

    // ========================================
    // VALIDACIONES
    // ========================================

    test("Debe rechazar un peso físico negativo", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({
                id_bodega: idBodega,
                sacos_fisicos: sacosSistema,
                peso_fisico: -100
            });

        expect(respuesta.statusCode).toBe(400);
    });

    test("Debe rechazar sacos físicos negativos", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({
                id_bodega: idBodega,
                sacos_fisicos: -1,
                peso_fisico: pesoSistema
            });

        expect(respuesta.statusCode).toBe(400);
    });

    test("Debe rechazar un ID de Bodega inexistente", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({
                id_bodega: 2147483647,
                sacos_fisicos: 1,
                peso_fisico: 100
            });

        expect(respuesta.statusCode).toBe(404);
    });

    // ========================================
    // REGISTRO Y PERSISTENCIA
    // ========================================

    test("Debe registrar una conciliación válida", async () => {

        const respuesta = await request(app)
            .post(RUTA)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({
                id_bodega: idBodega,
                sacos_fisicos: sacosSistema,
                peso_fisico: pesoSistema,
                observacion: "TEST_INTEGRACION_CONCILIACION"
            });

        // Guardar ID antes de las comprobaciones,
        // para poder limpiar incluso si falla un expect.
        if (respuesta.body.conciliacion?.id) {
            idsCreados.push(respuesta.body.conciliacion.id);
        }

        expect(respuesta.statusCode).toBe(201);

        expect(respuesta.body.mensaje).toBe(
            "Conciliación registrada correctamente"
        );

        expect(respuesta.body.conciliacion.estado)
            .toBe("CONCILIADO");

        expect(
            Number(respuesta.body.conciliacion.diferencia_libras)
        ).toBe(0);

        const registros = await consultar(`
            SELECT *
            FROM conciliaciones_bodega
            WHERE id = ?
        `, [respuesta.body.conciliacion.id]);

        expect(registros).toHaveLength(1);

        expect(registros[0].id_partida)
            .toBe(idPartida);

        expect(Number(registros[0].peso_fisico))
            .toBe(pesoSistema);
    });

    // ========================================
    // HISTORIAL
    // ========================================

    test("Debe consultar el historial de la partida", async () => {

        const respuesta = await request(app)
            .get(`${RUTA}/partida/${idPartida}`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        expect(respuesta.statusCode).toBe(200);
        expect(Array.isArray(respuesta.body)).toBe(true);

        for (const id of idsCreados) {
            expect(
                respuesta.body.some(
                    registro => registro.id === id
                )
            ).toBe(true);
        }
    });

    test("Debe rechazar un ID de partida inválido", async () => {

        const respuesta = await request(app)
            .get(`${RUTA}/partida/abc`)
            .set("Authorization", `Bearer ${tokenAdmin}`);

        expect(respuesta.statusCode).toBe(400);
    });

    // ========================================
    // LIMPIEZA
    // ========================================

    afterAll(async () => {

        // Eliminar exclusivamente las conciliaciones
        // creadas por esta suite.
        for (const id of idsCreados) {
            await consultar(`
                DELETE FROM conciliaciones_bodega
                WHERE id = ?
                  AND observacion = ?
            `, [
                id,
                "TEST_INTEGRACION_CONCILIACION"
            ]);
        }

        await new Promise((resolve, reject) => {

    connection.end((err) => {

        if (err) {
            return reject(err);
        }

        resolve();
    });

});

        // No cerrar aquí la conexión compartida:
        // app.test.js también utiliza connection.
    });

    

});
