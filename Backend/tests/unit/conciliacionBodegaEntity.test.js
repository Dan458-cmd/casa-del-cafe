const ConciliacionBodega =
    require("../../Entities/ConciliacionBodega");

describe("Entidad ConciliacionBodega", () => {

    const crearConciliacion = (cambios = {}) => {
        return new ConciliacionBodega({
            idBodega: 61,
            idPartida: 9,
            idUsuario: 78,
            sacosSistema: 18,
            sacosFisicos: 18,
            pesoSistema: 1750,
            pesoFisico: 1750,
            observacion: "Prueba unitaria",
            ...cambios
        });
    };

    test("Debe validar una conciliación correcta", () => {
        const conciliacion = crearConciliacion();

        expect(conciliacion.esValida()).toBe(true);
    });

    test("Debe calcular una diferencia de cero", () => {
        const conciliacion = crearConciliacion();

        expect(conciliacion.calcularDiferencia()).toBe(0);
    });

    test("Debe determinar estado CONCILIADO", () => {
        const conciliacion = crearConciliacion();

        expect(conciliacion.determinarEstado())
            .toBe("CONCILIADO");
    });

    test("Debe determinar estado FALTANTE", () => {
        const conciliacion = crearConciliacion({
            sacosFisicos: 17,
            pesoFisico: 1700
        });

        expect(conciliacion.calcularDiferencia()).toBe(-50);

        expect(conciliacion.determinarEstado())
            .toBe("FALTANTE");
    });

    test("Debe determinar estado SOBRANTE", () => {
        const conciliacion = crearConciliacion({
            pesoFisico: 1800
        });

        expect(conciliacion.calcularDiferencia()).toBe(50);

        expect(conciliacion.determinarEstado())
            .toBe("SOBRANTE");
    });

    test("Debe rechazar sacos físicos negativos", () => {
        const conciliacion = crearConciliacion({
            sacosFisicos: -1
        });

        expect(conciliacion.esValida()).toBe(false);
    });

    test("Debe rechazar sacos físicos decimales", () => {
        const conciliacion = crearConciliacion({
            sacosFisicos: 2.5
        });

        expect(conciliacion.esValida()).toBe(false);
    });

    test("Debe rechazar peso físico negativo", () => {
        const conciliacion = crearConciliacion({
            pesoFisico: -20
        });

        expect(conciliacion.esValida()).toBe(false);
    });

    test("Debe rechazar identificadores inválidos", () => {
        const conciliacion = crearConciliacion({
            idUsuario: 0
        });

        expect(conciliacion.esValida()).toBe(false);
    });

    test("Debe aceptar peso físico cero", () => {
        const conciliacion = crearConciliacion({
            sacosFisicos: 0,
            pesoFisico: 0
        });

        expect(conciliacion.esValida()).toBe(true);
        expect(conciliacion.determinarEstado()).toBe("FALTANTE");
    });

});