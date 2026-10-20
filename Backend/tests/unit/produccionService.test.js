const {
    normalizarTipoProceso,
    prepararDatosProduccion,
    calcularTotalesProduccion
} = require("../../services/produccionService");


describe("Servicio de Producción", () => {


    // ========================================
    // NORMALIZAR PROCESO
    // ========================================

    test(
        "debe normalizar lavado a Lavado",
        () => {

            expect(
                normalizarTipoProceso("lavado")
            ).toBe("Lavado");

        }
    );


    test(
        "debe normalizar NATURAL a Natural",
        () => {

            expect(
                normalizarTipoProceso("NATURAL")
            ).toBe("Natural");

        }
    );


    test(
        "debe eliminar espacios y normalizar Honey",
        () => {

            expect(
                normalizarTipoProceso("  honey  ")
            ).toBe("Honey");

        }
    );


    test(
        "debe devolver null para un proceso no válido",
        () => {

            expect(
                normalizarTipoProceso("Tostado")
            ).toBeNull();

        }
    );


    // ========================================
    // PREPARAR PRODUCCIÓN
    // ========================================

    test(
        "debe preparar correctamente los datos de producción",
        () => {

            const resultado =
                prepararDatosProduccion({

                    id_partida: 10,

                    fecha:
                        "2026-10-02",

                    numero_partida:
                        "PT-2026-0010",

                    tipo_proceso:
                        "lavado",

                    peso_bruto:
                        "500",

                    peso_neto:
                        "450"

                });


            expect(
                resultado.tipo_proceso
            ).toBe("Lavado");


            expect(
                resultado.peso_bruto
            ).toBe(500);


            expect(
                resultado.peso_neto
            ).toBe(450);

        }
    );


    test(
        "debe rechazar un tipo de proceso no válido",
        () => {

            expect(() => {

                prepararDatosProduccion({

                    tipo_proceso:
                        "Tostado"

                });

            }).toThrow(
                "Tipo de proceso no válido"
            );

        }
    );


    // ========================================
    // TOTALES
    // ========================================

    test(
        "debe calcular los totales de producción",
        () => {

            const datos = [

                {
                    peso_bruto: 500,
                    quintales: 5,
                    peso_neto: 450
                },

                {
                    peso_bruto: 300,
                    quintales: 3,
                    peso_neto: 270
                }

            ];


            const resultado =
                calcularTotalesProduccion(
                    datos
                );


            expect(
                resultado.registros
            ).toBe(2);


            expect(
                resultado.peso_bruto
            ).toBe(800);


            expect(
                resultado.quintales
            ).toBe(8);


            expect(
                resultado.peso_neto
            ).toBe(720);

        }
    );


    test(
        "debe tratar valores faltantes como cero al calcular totales",
        () => {

            const datos = [

                {
                    peso_bruto: 500,
                    peso_neto: 450
                },

                {}

            ];


            const resultado =
                calcularTotalesProduccion(
                    datos
                );


            expect(
                resultado.registros
            ).toBe(2);

            expect(
                resultado.peso_bruto
            ).toBe(500);

            expect(
                resultado.quintales
            ).toBe(0);

            expect(
                resultado.peso_neto
            ).toBe(450);

        }
    );


    test(
        "debe rechazar datos que no sean un arreglo",
        () => {

            expect(() => {

                calcularTotalesProduccion(
                    null
                );

            }).toThrow(
                "Los datos de producción deben ser un arreglo"
            );

        }
    );

});