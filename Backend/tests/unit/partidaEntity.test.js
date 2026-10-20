const Partida = require("../../entities/Partida");

describe("Entidad Partida", () => {

    test("debe crear una partida válida", () => {

        const partida = new Partida({
            id: 1,
            numeroPartida: "PT-2026-0087"
        });

        expect(partida.esValida()).toBe(true);
        expect(partida.estado).toBe("Comprado");
    });


    test("debe validar el formato del número de partida", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087"
        });

        expect(
            partida.validarNumeroPartida()
        ).toBe(true);
    });


    test("debe rechazar un número de partida inválido", () => {

        const partida = new Partida({
            numeroPartida: "PARTIDA-87"
        });

        expect(
            partida.validarNumeroPartida()
        ).toBe(false);

        expect(
            partida.esValida()
        ).toBe(false);
    });


    test("debe iniciar en estado Comprado", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087"
        });

        expect(partida.estado)
            .toBe("Comprado");
    });


    test("debe pasar de Comprado a En Producción", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087"
        });

        partida.enviarAProduccion();

        expect(partida.estado)
            .toBe("En Producción");
    });


    test("debe pasar de En Producción a En Bodega", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087",
            estado: "En Producción"
        });

        partida.enviarABodega();

        expect(partida.estado)
            .toBe("En Bodega");
    });


    test("debe pasar de En Bodega a Despachado", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087",
            estado: "En Bodega"
        });

        partida.despachar();

        expect(partida.estado)
            .toBe("Despachado");
    });


    test("no debe permitir despachar una partida Comprada", () => {

        const partida = new Partida({
            numeroPartida: "PT-2026-0087"
        });

        expect(() => {
            partida.despachar();
        }).toThrow(
            "No se puede despachar desde este estado"
        );

        expect(partida.estado)
            .toBe("Comprado");
    });


    
test("debe rechazar un estado no válido", () => {

    expect(() => {

        new Partida({
            numeroPartida: "PT-2026-0001",
            estado: "Cancelado"
        });

    }).toThrow("Estado de partida no válido");

});


});