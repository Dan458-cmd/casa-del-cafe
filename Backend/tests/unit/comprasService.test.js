const {
    calcularDatosCompra,
    generarNumeroPartida,
    prepararDatosCompra
} = require("../../services/comprasService");


describe("Servicio de Compras", () => {


    // ========================================
    // COMPRA DE 500 LIBRAS
    // ========================================

    test(
        "debe calcular correctamente una compra de 500 libras",
        () => {

            const resultado =
                calcularDatosCompra(500);


            expect(
                resultado.pesoBruto
            ).toBe(500);


            expect(
                resultado.quintalesBrutos
            ).toBe(5);


            expect(
                resultado.tara
            ).toBe(5);


            expect(
                resultado.pesoNeto
            ).toBe(495);


            expect(
                resultado.quintalesNetos
            ).toBe(4.95);


            expect(
                resultado.precio
            ).toBe(300);


            expect(
                resultado.total
            ).toBe(1485);

        }
    );


    // ========================================
    // COMPRA MÍNIMA
    // ========================================

    test(
        "debe aceptar una compra mínima de 100 libras",
        () => {

            const resultado =
                calcularDatosCompra(100);


            expect(
                resultado.quintalesBrutos
            ).toBe(1);


            expect(
                resultado.tara
            ).toBe(1);


            expect(
                resultado.pesoNeto
            ).toBe(99);


            expect(
                resultado.quintalesNetos
            ).toBe(0.99);


            expect(
                resultado.total
            ).toBe(297);

        }
    );


    // ========================================
    // PESO DECIMAL
    // ========================================

    test(
        "debe calcular correctamente un peso decimal",
        () => {

            const resultado =
                calcularDatosCompra(250.5);


            expect(
                resultado.quintalesBrutos
            ).toBeCloseTo(2.505);


            expect(
                resultado.tara
            ).toBeCloseTo(2.505);


            expect(
                resultado.pesoNeto
            ).toBeCloseTo(247.995);


            expect(
                resultado.quintalesNetos
            ).toBeCloseTo(2.47995);


            expect(
                resultado.total
            ).toBeCloseTo(743.985);

        }
    );


    // ========================================
    // PESO MENOR AL MÍNIMO
    // ========================================

    test(
        "debe rechazar una compra menor de 100 libras",
        () => {

            expect(() => {

                calcularDatosCompra(99);

            }).toThrow(
                "El peso bruto debe ser como mínimo 100 libras"
            );

        }
    );


    // ========================================
    // PESO NO NUMÉRICO
    // ========================================

    test(
        "debe rechazar un peso no numérico",
        () => {

            expect(() => {

                calcularDatosCompra("abc");

            }).toThrow(
                "El peso bruto debe ser como mínimo 100 libras"
            );

        }
    );


    // ========================================
    // ACEPTAR NÚMERO RECIBIDO COMO STRING
    // ========================================

    test(
        "debe aceptar el peso recibido como texto numérico",
        () => {

            const resultado =
                calcularDatosCompra("500");


            expect(
                resultado.quintalesBrutos
            ).toBe(5);


            expect(
                resultado.total
            ).toBe(1485);

        }
    );

    // ========================================
// GENERAR PRIMERA PARTIDA
// ========================================

test(
    "debe generar 0001 cuando no existe una partida anterior",
    () => {

        const numero =
            generarNumeroPartida(
                null,
                "2026-10-02"
            );

        expect(numero)
            .toBe("PT-2026-0001");

    }
);


// ========================================
// GENERAR SIGUIENTE PARTIDA
// ========================================

test(
    "debe incrementar el consecutivo de la última partida",
    () => {

        const numero =
            generarNumeroPartida(
                "PT-2026-0087",
                "2026-10-02"
            );

        expect(numero)
            .toBe("PT-2026-0088");

    }
);


// ========================================
// CONSERVAR CEROS A LA IZQUIERDA
// ========================================

test(
    "debe conservar cuatro dígitos en el consecutivo",
    () => {

        const numero =
            generarNumeroPartida(
                "PT-2026-0009",
                "2026-10-02"
            );

        expect(numero)
            .toBe("PT-2026-0010");

    }
);


// ========================================
// CAMBIO DE AÑO
// ========================================

test(
    "debe reiniciar el consecutivo cuando cambia el año",
    () => {

        const numero =
            generarNumeroPartida(
                "PT-2026-0087",
                "2027-01-02"
            );

        expect(numero)
            .toBe("PT-2027-0001");

    }
);


// ========================================
// ÚLTIMA PARTIDA INVÁLIDA
// ========================================

test(
    "debe rechazar un número de partida anterior inválido",
    () => {

        expect(() => {

            generarNumeroPartida(
                "PARTIDA-87",
                "2026-10-02"
            );

        }).toThrow(
            "El número de la última partida no es válido"
        );

    }
);


// ========================================
// FECHA INVÁLIDA
// ========================================

test(
    "debe rechazar una fecha inválida",
    () => {

        expect(() => {

            generarNumeroPartida(
                "PT-2026-0087",
                "fecha-invalida"
            );

        }).toThrow(
            "La fecha debe tener un formato válido"
        );

    }
);

// ========================================
// PREPARAR COMPRA EN EFECTIVO
// ========================================

test(
    "debe preparar una compra en efectivo sin datos bancarios",
    () => {

        const resultado =
            prepararDatosCompra({

                fecha: "2026-10-02",

                cliente:
                    "Proveedor Prueba",

                pesoBruto: 500,

                tipoPago:
                    "Efectivo",

                banco:
                    "Banco Industrial",

                numeroCuenta:
                    "123456789",

                tipoCuenta:
                    "Monetaria",

                nombreTransferencia:
                    "Proveedor Prueba",

                fechaPago:
                    "2026-10-02"
            });


        expect(
            resultado.tipoPago
        ).toBe("Efectivo");


        expect(
            resultado.banco
        ).toBeNull();


        expect(
            resultado.numeroCuenta
        ).toBeNull();


        expect(
            resultado.tipoCuenta
        ).toBeNull();


        expect(
            resultado.nombreTransferencia
        ).toBeNull();


        expect(
            resultado.fechaPago
        ).toBeNull();


        expect(
            resultado.total
        ).toBe(1485);

    }
);


// ========================================
// PREPARAR COMPRA POR TRANSFERENCIA
// ========================================

test(
    "debe conservar los datos bancarios cuando el pago es transferencia",
    () => {

        const resultado =
            prepararDatosCompra({

                fecha: "2026-10-02",

                cliente:
                    "Proveedor Prueba",

                pesoBruto: 500,

                tipoPago:
                    "Transferencia",

                banco:
                    "Banco Industrial",

                numeroCuenta:
                    "123456789",

                tipoCuenta:
                    "Monetaria",

                nombreTransferencia:
                    "Proveedor Prueba",

                fechaPago:
                    "2026-10-02"
            });


        expect(
            resultado.tipoPago
        ).toBe("Transferencia");


        expect(
            resultado.banco
        ).toBe("Banco Industrial");


        expect(
            resultado.numeroCuenta
        ).toBe("123456789");


        expect(
            resultado.tipoCuenta
        ).toBe("Monetaria");


        expect(
            resultado.nombreTransferencia
        ).toBe("Proveedor Prueba");


        expect(
            resultado.fechaPago
        ).toBe("2026-10-02");

    }
);


// ========================================
// VERIFICAR CÁLCULOS
// ========================================

test(
    "debe incluir los cálculos de negocio al preparar la compra",
    () => {

        const resultado =
            prepararDatosCompra({

                fecha: "2026-10-02",
                cliente: "Proveedor",
                pesoBruto: 500,
                tipoPago: "Efectivo"

            });


        expect(
            resultado.quintalesBrutos
        ).toBe(5);


        expect(
            resultado.tara
        ).toBe(5);


        expect(
            resultado.pesoNeto
        ).toBe(495);


        expect(
            resultado.quintalesNetos
        ).toBe(4.95);


        expect(
            resultado.precio
        ).toBe(300);


        expect(
            resultado.total
        ).toBe(1485);

    }
);

});