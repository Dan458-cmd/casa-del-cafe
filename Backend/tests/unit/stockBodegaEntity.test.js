const StockBodega =
    require("../../entities/StockBodega");

describe("Entidad StockBodega", () => {

    test("debe crear un stock válido", () => {

        const stock = new StockBodega({
            tipoProceso: "Lavado",
            saldoLibras: 35
        });

        expect(stock.esValida()).toBe(true);
        expect(stock.saldoLibras).toBe(35);
    });


    test("debe iniciar con saldo cero por defecto", () => {

        const stock = new StockBodega({
            tipoProceso: "Natural"
        });

        expect(stock.saldoLibras).toBe(0);
        expect(stock.esValida()).toBe(true);
    });


    test("debe aceptar Lavado, Natural y Honey", () => {

        const procesos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        procesos.forEach((tipoProceso) => {

            const stock = new StockBodega({
                tipoProceso,
                saldoLibras: 20
            });

            expect(
                stock.validarTipoProceso()
            ).toBe(true);
        });
    });


    test("debe rechazar un tipo de proceso inválido", () => {

        const stock = new StockBodega({
            tipoProceso: "Otro",
            saldoLibras: 20
        });

        expect(
            stock.validarTipoProceso()
        ).toBe(false);

        expect(
            stock.esValida()
        ).toBe(false);
    });


    test("debe rechazar un saldo negativo", () => {

        const stock = new StockBodega({
            tipoProceso: "Lavado",
            saldoLibras: -10
        });

        expect(
            stock.validarSaldo()
        ).toBe(false);

        expect(
            stock.esValida()
        ).toBe(false);
    });


    test("debe permitir agregar saldo", () => {

        const stock = new StockBodega({
            tipoProceso: "Lavado",
            saldoLibras: 20
        });

        stock.agregarSaldo(15);

        expect(stock.saldoLibras)
            .toBe(35);
    });


    test("debe permitir utilizar saldo disponible", () => {

        const stock = new StockBodega({
            tipoProceso: "Honey",
            saldoLibras: 40
        });

        stock.utilizarSaldo(15);

        expect(stock.saldoLibras)
            .toBe(25);
    });


    test("no debe permitir utilizar más saldo del disponible", () => {

        const stock = new StockBodega({
            tipoProceso: "Natural",
            saldoLibras: 20
        });

        expect(() => {

            stock.utilizarSaldo(30);

        }).toThrow(
            "Saldo insuficiente en Bodega"
        );

        expect(stock.saldoLibras)
            .toBe(20);
    });


    test("debe permitir actualizar el saldo", () => {

        const stock = new StockBodega({
            tipoProceso: "Lavado",
            saldoLibras: 10
        });

        stock.actualizarSaldo(45);

        expect(stock.saldoLibras)
            .toBe(45);
    });


    test("no debe permitir actualizar el saldo con un valor negativo", () => {

        const stock = new StockBodega({
            tipoProceso: "Lavado",
            saldoLibras: 10
        });

        expect(() => {

            stock.actualizarSaldo(-5);

        }).toThrow(
            "El saldo debe ser un valor válido mayor o igual a cero"
        );

        expect(stock.saldoLibras)
            .toBe(10);
    });

});