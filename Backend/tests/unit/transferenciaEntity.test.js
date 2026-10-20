const Transferencia =
    require("../../entities/Transferencia");

describe("Entidad Transferencia", () => {

    test("debe crear una transferencia válida", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "Banco Industrial",
                numeroCuenta: "123456789",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "Proveedor de prueba",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.esValida()
        ).toBe(true);
    });


    test("debe rechazar un id de compra inválido", () => {

        const transferencia =
            new Transferencia({
                idCompra: 0,
                banco: "Banco Industrial",
                numeroCuenta: "123456789",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "Proveedor",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.validarIdCompra()
        ).toBe(false);

        expect(
            transferencia.esValida()
        ).toBe(false);
    });


    test("debe rechazar un banco vacío", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "",
                numeroCuenta: "123456789",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "Proveedor",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.validarBanco()
        ).toBe(false);
    });


    test("debe rechazar un número de cuenta vacío", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "Banco Industrial",
                numeroCuenta: "",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "Proveedor",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.validarNumeroCuenta()
        ).toBe(false);
    });


    test("debe rechazar un tipo de cuenta vacío", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "Banco Industrial",
                numeroCuenta: "123456789",
                tipoCuenta: "",
                nombreTransferencia: "Proveedor",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.validarTipoCuenta()
        ).toBe(false);
    });


    test("debe rechazar un nombre de transferencia vacío", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "Banco Industrial",
                numeroCuenta: "123456789",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "",
                fechaPago: "2026-10-01"
            });

        expect(
            transferencia.validarNombreTransferencia()
        ).toBe(false);
    });


    test("debe rechazar una fecha de pago vacía", () => {

        const transferencia =
            new Transferencia({
                idCompra: 1,
                banco: "Banco Industrial",
                numeroCuenta: "123456789",
                tipoCuenta: "Monetaria",
                nombreTransferencia: "Proveedor",
                fechaPago: ""
            });

        expect(
            transferencia.validarFechaPago()
        ).toBe(false);

        expect(
            transferencia.esValida()
        ).toBe(false);
    });

});