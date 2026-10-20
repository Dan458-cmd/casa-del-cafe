const Compra = require("../../entities/Compra");

describe("Entidad Compra", () => {

    test("debe crear una compra válida", () => {

        const compra = new Compra({
            idPartida: 1,
            numeroPartida: "PT-2026-0015",
            fecha: "2026-10-01",
            cliente: "Proveedor de prueba",
            pesoBruto: 500,
            tara: 5,
            pesoNeto: 495,
            quintales: 4.95,
            tipoPago: "Efectivo",
            precio: 300,
            total: 1485,
            estado: "Comprado"
        });

        expect(compra.esValida()).toBe(true);
    });


    test("debe rechazar una compra menor a 100 libras", () => {

        const compra = new Compra({
            fecha: "2026-10-01",
            cliente: "Proveedor",
            pesoBruto: 80,
            tara: 0.8,
            pesoNeto: 79.2,
            quintales: 0.792,
            tipoPago: "Efectivo",
            precio: 300,
            total: 237.6
        });

        expect(compra.validarPesoBruto()).toBe(false);
        expect(compra.esValida()).toBe(false);
    });


    test("debe rechazar un cliente vacío", () => {

        const compra = new Compra({
            fecha: "2026-10-01",
            cliente: "",
            pesoBruto: 500,
            tara: 5,
            pesoNeto: 495,
            quintales: 4.95,
            tipoPago: "Efectivo",
            precio: 300,
            total: 1485
        });

        expect(compra.validarCliente()).toBe(false);
        expect(compra.esValida()).toBe(false);
    });


    test("debe aceptar efectivo y transferencia", () => {

        const tiposPago = [
            "Efectivo",
            "Transferencia"
        ];

        tiposPago.forEach((tipoPago) => {

            const compra = new Compra({
                fecha: "2026-10-01",
                cliente: "Proveedor",
                pesoBruto: 500,
                tara: 5,
                pesoNeto: 495,
                quintales: 4.95,
                tipoPago,
                precio: 300,
                total: 1485
            });

            expect(
                compra.validarTipoPago()
            ).toBe(true);
        });
    });


    test("debe rechazar un tipo de pago no permitido", () => {

        const compra = new Compra({
            fecha: "2026-10-01",
            cliente: "Proveedor",
            pesoBruto: 500,
            tara: 5,
            pesoNeto: 495,
            quintales: 4.95,
            tipoPago: "Cheque",
            precio: 300,
            total: 1485
        });

        expect(
            compra.validarTipoPago()
        ).toBe(false);

        expect(
            compra.esValida()
        ).toBe(false);
    });


    test("debe asignar Comprado como estado por defecto", () => {

        const compra = new Compra({
            fecha: "2026-10-01",
            cliente: "Proveedor",
            pesoBruto: 500,
            tara: 5,
            pesoNeto: 495,
            quintales: 4.95,
            tipoPago: "Efectivo",
            precio: 300,
            total: 1485
        });

        expect(compra.estado)
            .toBe("Comprado");

        expect(compra.validarEstado())
            .toBe(true);
    });

});