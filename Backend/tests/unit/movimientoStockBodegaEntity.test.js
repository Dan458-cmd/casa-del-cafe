const MovimientoStockBodega =
    require("../../entities/MovimientoStockBodega");

describe("Entidad MovimientoStockBodega", () => {

    test("debe crear un movimiento de entrada válido", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Lavado",
                tipoMovimiento: "ENTRADA_SALDO",
                libras: 20,
                saldoAnterior: 30,
                saldoNuevo: 50
            });

        expect(
            movimiento.esValida()
        ).toBe(true);
    });


    test("debe crear un movimiento de uso de saldo válido", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Honey",
                tipoMovimiento: "USO_SALDO",
                libras: 20,
                saldoAnterior: 50,
                saldoNuevo: 30
            });

        expect(
            movimiento.esValida()
        ).toBe(true);
    });


    test("debe rechazar un tipo de movimiento inválido", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Lavado",
                tipoMovimiento: "MOVIMIENTO_INVALIDO",
                libras: 20,
                saldoAnterior: 30,
                saldoNuevo: 50
            });

        expect(
            movimiento.validarTipoMovimiento()
        ).toBe(false);

        expect(
            movimiento.esValida()
        ).toBe(false);
    });


    test("debe rechazar una cantidad de libras negativa", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Natural",
                tipoMovimiento: "ENTRADA_SALDO",
                libras: -10,
                saldoAnterior: 30,
                saldoNuevo: 20
            });

        expect(
            movimiento.validarLibras()
        ).toBe(false);

        expect(
            movimiento.esValida()
        ).toBe(false);
    });


    test("debe validar correctamente una entrada de saldo", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Lavado",
                tipoMovimiento: "ENTRADA_SALDO",
                libras: 25,
                saldoAnterior: 10,
                saldoNuevo: 35
            });

        expect(
            movimiento.validarCoherenciaMovimiento()
        ).toBe(true);
    });


    test("debe rechazar una entrada con saldo nuevo incorrecto", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Lavado",
                tipoMovimiento: "ENTRADA_SALDO",
                libras: 25,
                saldoAnterior: 10,
                saldoNuevo: 50
            });

        expect(
            movimiento.validarCoherenciaMovimiento()
        ).toBe(false);

        expect(
            movimiento.esValida()
        ).toBe(false);
    });


    test("debe validar correctamente un uso de saldo", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Honey",
                tipoMovimiento: "USO_SALDO",
                libras: 20,
                saldoAnterior: 50,
                saldoNuevo: 30
            });

        expect(
            movimiento.validarCoherenciaMovimiento()
        ).toBe(true);
    });


    test("debe rechazar un uso de saldo incoherente", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Honey",
                tipoMovimiento: "USO_SALDO",
                libras: 20,
                saldoAnterior: 50,
                saldoNuevo: 40
            });

        expect(
            movimiento.validarCoherenciaMovimiento()
        ).toBe(false);
    });


    test("debe rechazar un número de partida inválido", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PARTIDA-87",
                tipoProceso: "Lavado",
                tipoMovimiento: "ENTRADA_SALDO",
                libras: 20,
                saldoAnterior: 30,
                saldoNuevo: 50
            });

        expect(
            movimiento.validarNumeroPartida()
        ).toBe(false);

        expect(
            movimiento.esValida()
        ).toBe(false);
    });


    test("debe rechazar saldos negativos", () => {

        const movimiento =
            new MovimientoStockBodega({
                idPartida: 1,
                numeroPartida: "PT-2026-0087",
                tipoProceso: "Natural",
                tipoMovimiento: "USO_SALDO",
                libras: 20,
                saldoAnterior: -10,
                saldoNuevo: -30
            });

        expect(
            movimiento.validarSaldos()
        ).toBe(false);

        expect(
            movimiento.esValida()
        ).toBe(false);
    });

});