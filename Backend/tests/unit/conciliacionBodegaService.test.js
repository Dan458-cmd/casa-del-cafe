const ConciliacionService =
    require("../../services/conciliacionBodegaService");

describe("Servicio ConciliacionBodega", () => {

    const datosValidos = {
        idBodega: 61,
        idPartida: 9,
        idUsuario: 78,
        sacosSistema: 18,
        sacosFisicos: 18,
        pesoSistema: 1750,
        pesoFisico: 1750,
        observacion: "Verificación física"
    };

    test("Debe preparar una conciliación válida", () => {

        const resultado =
            ConciliacionService.prepararConciliacion(
                datosValidos
            );

        expect(resultado.id_bodega).toBe(61);
        expect(resultado.id_partida).toBe(9);
        expect(resultado.id_usuario).toBe(78);
        expect(resultado.estado).toBe("CONCILIADO");
    });

    test("Debe preparar un faltante", () => {

        const resultado =
            ConciliacionService.prepararConciliacion({
                ...datosValidos,
                pesoFisico: 1700,
                sacosFisicos: 17
            });

        expect(resultado.diferencia_libras).toBe(-50);
        expect(resultado.estado).toBe("FALTANTE");
    });

    test("Debe preparar un sobrante", () => {

        const resultado =
            ConciliacionService.prepararConciliacion({
                ...datosValidos,
                pesoFisico: 1800
            });

        expect(resultado.diferencia_libras).toBe(50);
        expect(resultado.estado).toBe("SOBRANTE");
    });

    test("Debe conservar la observación", () => {

        const resultado =
            ConciliacionService.prepararConciliacion(
                datosValidos
            );

        expect(resultado.observacion)
            .toBe("Verificación física");
    });

    test("Debe rechazar datos inválidos", () => {

        expect(() => {
            ConciliacionService.prepararConciliacion({
                ...datosValidos,
                pesoFisico: -100
            });
        }).toThrow(
            "Los datos de conciliación no son válidos"
        );
    });

    test("Debe redondear la diferencia a dos decimales", () => {

        const resultado =
            ConciliacionService.prepararConciliacion({
                ...datosValidos,
                pesoFisico: 1749.55
            });

        expect(resultado.diferencia_libras).toBe(-0.45);
    });

});