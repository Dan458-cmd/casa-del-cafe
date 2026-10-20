const Despacho = require("../../entities/Despacho");

describe("Entidad Despacho", () => {

    test("debe crear un despacho válido", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: 450,
            numeroSacos: 4,
            direccion: "Antigua Guatemala",
            tipoProceso: "Lavado",
            numeroLote: "L-001",
            numeroBodega: "B-01"
        });

        expect(
            despacho.esValida()
        ).toBe(true);
    });


    test("debe rechazar un peso recibido negativo", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: -480,
            pesoDespachado: 450,
            numeroSacos: 4,
            direccion: "Antigua Guatemala",
            tipoProceso: "Lavado"
        });

        expect(
            despacho.validarPesoRecibido()
        ).toBe(false);

        expect(
            despacho.esValida()
        ).toBe(false);
    });


    test("debe rechazar un peso despachado negativo", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: -50,
            numeroSacos: 4,
            direccion: "Antigua Guatemala",
            tipoProceso: "Lavado"
        });

        expect(
            despacho.validarPesoDespachado()
        ).toBe(false);
    });


    test("debe rechazar un peso despachado mayor al recibido", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: 500,
            numeroSacos: 5,
            direccion: "Antigua Guatemala",
            tipoProceso: "Natural"
        });

        expect(
            despacho.validarRelacionPesos()
        ).toBe(false);

        expect(
            despacho.esValida()
        ).toBe(false);
    });


    test("debe aceptar los procesos Lavado, Natural y Honey", () => {

        const procesos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        procesos.forEach((tipoProceso) => {

            const despacho = new Despacho({
                idPartida: 1,
                fecha: "2026-10-01",
                pesoRecibidoBodega: 480,
                pesoDespachado: 450,
                numeroSacos: 4,
                direccion: "Antigua Guatemala",
                tipoProceso
            });

            expect(
                despacho.validarTipoProceso()
            ).toBe(true);
        });
    });


    test("debe rechazar un tipo de proceso inválido", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: 450,
            numeroSacos: 4,
            direccion: "Antigua Guatemala",
            tipoProceso: "Otro"
        });

        expect(
            despacho.validarTipoProceso()
        ).toBe(false);

        expect(
            despacho.esValida()
        ).toBe(false);
    });


    test("debe rechazar una dirección vacía", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: 450,
            numeroSacos: 4,
            direccion: "",
            tipoProceso: "Honey"
        });

        expect(
            despacho.validarDireccion()
        ).toBe(false);

        expect(
            despacho.esValida()
        ).toBe(false);
    });


    test("debe rechazar un número de sacos negativo", () => {

        const despacho = new Despacho({
            idPartida: 1,
            fecha: "2026-10-01",
            pesoRecibidoBodega: 480,
            pesoDespachado: 450,
            numeroSacos: -1,
            direccion: "Antigua Guatemala",
            tipoProceso: "Lavado"
        });

        expect(
            despacho.validarNumeroSacos()
        ).toBe(false);
    });

});