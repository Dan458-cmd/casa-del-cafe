const bodegaService =
    require("../../services/bodegaService");


describe("Pruebas unitarias - BodegaService", () => {

    test(
        "debe calcular correctamente los datos esperados para proceso Lavado",
        () => {

            const resultado =
                bodegaService.calcularDatosEsperados(
                    4000,
                    "Lavado"
                );

            expect(resultado.tipoProceso)
                .toBe("Lavado");

            expect(resultado.quintales)
                .toBe(40);

            expect(resultado.perdidaPorQuintal)
                .toBe(78);

            expect(resultado.mermaEsperada)
                .toBe(3120);

            expect(resultado.pesoEsperado)
                .toBe(880);

        }
    );


    test(
        "debe normalizar correctamente el tipo de proceso",
        () => {

            expect(
                bodegaService.normalizarProceso(
                    " lavado "
                )
            ).toBe("Lavado");

            expect(
                bodegaService.normalizarProceso(
                    "NATURAL"
                )
            ).toBe("Natural");

            expect(
                bodegaService.normalizarProceso(
                    "honey"
                )
            ).toBe("Honey");

        }
    );


    test(
        "debe calcular correctamente sacos y saldo",
        () => {

            const resultado =
                bodegaService.calcularSacosYSaldo(
                    950,
                    60
                );

            expect(resultado.numeroSacos)
                .toBe(10);

            expect(resultado.sacosPropios)
                .toBe(9);

            expect(resultado.residuoLote)
                .toBe(50);

            expect(resultado.saldoUtilizado)
                .toBe(50);

            expect(resultado.saldoGenerado)
                .toBe(0);

            expect(resultado.saldoNuevo)
                .toBe(10);

        }
    );


    test(
        "debe generar saldo cuando no alcanza para completar otro saco",
        () => {

            const resultado =
                bodegaService.calcularSacosYSaldo(
                    930,
                    40
                );

            expect(resultado.numeroSacos)
                .toBe(9);

            expect(resultado.residuoLote)
                .toBe(30);

            expect(resultado.saldoUtilizado)
                .toBe(0);

            expect(resultado.saldoGenerado)
                .toBe(30);

            expect(resultado.saldoNuevo)
                .toBe(70);

        }
    );


    test(
        "debe rechazar un tipo de proceso inválido",
        () => {

            expect(() => {

                bodegaService.calcularDatosEsperados(
                    4000,
                    "Tostado"
                );

            }).toThrow(
                "Tipo de proceso no válido"
            );

        }
    );


    test(
        "debe rechazar pesos negativos",
        () => {

            expect(() => {

                bodegaService.calcularSacosYSaldo(
                    -100,
                    0
                );

            }).toThrow();

        }
    );

});

test(
    "debe calcular correctamente merma y quintales del pesaje",
    () => {

        const resultado =
            bodegaService.calcularDatosPesaje(
                1000,
                850
            );

        expect(resultado.merma)
            .toBe(150);

        expect(resultado.quintales)
            .toBe(8.5);

    }
);