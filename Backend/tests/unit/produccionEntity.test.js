const Produccion = require("../../entities/Produccion");

describe("Entidad Produccion", () => {

    test("debe crear una producción válida", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Lavado",
            pesoBruto: 500,
            pesoNeto: 480
        });

        expect(produccion.esValida()).toBe(true);
    });


    test("debe aceptar los procesos Lavado, Natural y Honey", () => {

        const procesos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        procesos.forEach((tipoProceso) => {

            const produccion = new Produccion({
                idPartida: 1,
                fecha: "2026-10-01",
                numeroPartida: "PT-2026-0015",
                tipoProceso,
                pesoBruto: 500,
                pesoNeto: 480
            });

            expect(
                produccion.validarTipoProceso()
            ).toBe(true);
        });
    });


    test("debe rechazar un tipo de proceso no permitido", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Desconocido",
            pesoBruto: 500,
            pesoNeto: 480
        });

        expect(
            produccion.validarTipoProceso()
        ).toBe(false);

        expect(
            produccion.esValida()
        ).toBe(false);
    });


    test("debe rechazar un peso bruto negativo", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Lavado",
            pesoBruto: -500,
            pesoNeto: 480
        });

        expect(
            produccion.validarPesoBruto()
        ).toBe(false);

        expect(
            produccion.esValida()
        ).toBe(false);
    });


    test("debe rechazar un peso neto mayor al peso bruto", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Natural",
            pesoBruto: 500,
            pesoNeto: 550
        });

        expect(
            produccion.validarRelacionPesos()
        ).toBe(false);

        expect(
            produccion.esValida()
        ).toBe(false);
    });


    test("debe estar activa por defecto", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Honey",
            pesoBruto: 500,
            pesoNeto: 480
        });

        expect(
            produccion.estaActivo()
        ).toBe(true);
    });


    test("debe permitir marcar la producción como eliminada", () => {

        const produccion = new Produccion({
            idPartida: 1,
            fecha: "2026-10-01",
            numeroPartida: "PT-2026-0015",
            tipoProceso: "Lavado",
            pesoBruto: 500,
            pesoNeto: 480
        });

        produccion.marcarEliminado();

        expect(produccion.eliminado)
            .toBe(true);

        expect(produccion.estaActivo())
            .toBe(false);
    });

});