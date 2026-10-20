
const Partida = require("../../entities/Partida");

describe("Patrón State - Estados de Partida", () => {

    const numeroPartida = "PT-2026-0001";

    // ========================================
    // PRUEBA 1: ESTADO INICIAL
    // ========================================

    test("Debe iniciar en estado Comprado", () => {

        const partida = new Partida({
            numeroPartida
        });

        expect(partida.obtenerEstado())
            .toBe("Comprado");

        expect(partida.esValida())
            .toBe(true);
    });

    // ========================================
    // PRUEBA 2: COMPRAS A PRODUCCIÓN
    // ========================================

    test("Debe pasar de Comprado a En Producción", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "Comprado"
        });

        partida.enviarAProduccion();

        expect(partida.obtenerEstado())
            .toBe("En Producción");
    });

    // ========================================
    // PRUEBA 3: PRODUCCIÓN A BODEGA
    // ========================================

    test("Debe pasar de En Producción a En Bodega", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "En Producción"
        });

        partida.enviarABodega();

        expect(partida.obtenerEstado())
            .toBe("En Bodega");
    });

    // ========================================
    // PRUEBA 4: BODEGA A DESPACHOS
    // ========================================

    test("Debe pasar de En Bodega a Despachado", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "En Bodega"
        });

        partida.despachar();

        expect(partida.obtenerEstado())
            .toBe("Despachado");
    });

    // ========================================
    // PRUEBA 5: EVITAR DOBLE DESPACHO
    // ========================================

    test("No debe permitir despachar dos veces", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "Despachado"
        });

        expect(() => partida.despachar())
            .toThrow("Esta partida ya fue despachada");
    });

    // ========================================
    // PRUEBA 6: TRANSICIÓN INCORRECTA
    // ========================================

    test("No debe permitir enviar a Bodega desde Comprado", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "Comprado"
        });

        expect(() => partida.enviarABodega())
            .toThrow();

        expect(partida.obtenerEstado())
            .toBe("Comprado");
    });

    // ========================================
    // PRUEBA 7: DESPACHO INCORRECTO
    // ========================================

    test("No debe permitir despachar desde Producción", () => {

        const partida = new Partida({
            numeroPartida,
            estado: "En Producción"
        });

        expect(() => partida.despachar())
            .toThrow();

        expect(partida.obtenerEstado())
            .toBe("En Producción");
    });

    // ========================================
    // PRUEBA 8: ESTADO INVÁLIDO
    // ========================================

    test("Debe rechazar un estado no válido", () => {

        expect(() => new Partida({
            numeroPartida,
            estado: "Cancelado"
        })).toThrow("Estado de partida no válido");
    });

    // ========================================
    // PRUEBA 9: VALIDACIÓN DE NÚMERO
    // ========================================

    test("Debe rechazar un número de partida incorrecto", () => {

        const partida = new Partida({
            numeroPartida: "PARTIDA-001"
        });

        expect(partida.validarNumeroPartida())
            .toBe(false);

        expect(partida.esValida())
            .toBe(false);
    });

    // ========================================
    // PRUEBA 10: FLUJO COMPLETO
    // ========================================

    test("Debe completar el flujo de una partida", () => {

        const partida = new Partida({
            numeroPartida
        });

        partida.enviarAProduccion();

        expect(partida.obtenerEstado())
            .toBe("En Producción");

        partida.enviarABodega();

        expect(partida.obtenerEstado())
            .toBe("En Bodega");

        partida.despachar();

        expect(partida.obtenerEstado())
            .toBe("Despachado");

        expect(partida.estado)
            .toBe("Despachado");
    });

});
