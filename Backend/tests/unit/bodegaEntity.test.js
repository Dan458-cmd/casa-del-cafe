const Bodega = require("../../entities/Bodega");

describe("Entidad Bodega", () => {

    test("debe crear una bodega válida", () => {

        const bodega = new Bodega({
            idPartida: 1,
            numeroPartida: "PT-2026-0014",
            pesoEntrada: 500,
            pesoRecibido: 480,
            numeroSacos: 4,
            tipoProceso: "Lavado",
            humedad: 12,
            descripcion: "Café procesado",
            numeroLote: "L-001",
            numeroBodega: "B-01"
        });

        expect(bodega.esValida()).toBe(true);
    });


    test("debe rechazar un peso de entrada negativo", () => {

        const bodega = new Bodega({
            idPartida: 1,
            numeroPartida: "PT-2026-0014",
            pesoEntrada: -100,
            tipoProceso: "Lavado"
        });

        expect(bodega.validarPesoEntrada()).toBe(false);
        expect(bodega.esValida()).toBe(false);
    });


    test("debe rechazar un peso recibido negativo", () => {

        const bodega = new Bodega({
            idPartida: 1,
            numeroPartida: "PT-2026-0014",
            pesoEntrada: 500,
            pesoRecibido: -20,
            tipoProceso: "Lavado"
        });

        expect(bodega.validarPesoRecibido()).toBe(false);
        expect(bodega.esValida()).toBe(false);
    });


    test("debe aceptar los procesos Lavado, Natural y Honey", () => {

        const procesos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        procesos.forEach((tipoProceso) => {

            const bodega = new Bodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0014",
                pesoEntrada: 500,
                tipoProceso
            });

            expect(bodega.validarTipoProceso()).toBe(true);
        });
    });


    test("debe rechazar un tipo de proceso no permitido", () => {

        const bodega = new Bodega({
            idPartida: 1,
            numeroPartida: "PT-2026-0014",
            pesoEntrada: 500,
            tipoProceso: "Desconocido"
        });

        expect(bodega.validarTipoProceso()).toBe(false);
        expect(bodega.esValida()).toBe(false);
    });

});