const {
    validarDisponibilidadBodega,
    calcularPesoDespachado,
    validarEstadoPartida,
    prepararDatosDespacho,
    calcularTotalesDespachos
} = require("../../services/despachosService");


describe("Servicio de Despachos", () => {


    // ========================================
    // DISPONIBILIDAD DE BODEGA
    // ========================================

    test(
        "debe aceptar una partida disponible en Bodega",
        () => {

            const bodega = {
                id_partida: 10,
                peso_recibido_bodega: 495,
                numero_sacos: 4
            };

            expect(
                validarDisponibilidadBodega(
                    bodega
                )
            ).toBe(true);

        }
    );


    test(
        "debe rechazar una partida sin pesaje",
        () => {

            const bodega = {
                id_partida: 10,
                peso_recibido_bodega: null,
                numero_sacos: 4
            };


            expect(() => {

                validarDisponibilidadBodega(
                    bodega
                );

            }).toThrow(
                "La partida debe registrar su pesaje en Bodega antes de ser despachada"
            );

        }
    );


    test(
        "debe rechazar una partida sin sacos completos",
        () => {

            const bodega = {
                id_partida: 10,
                peso_recibido_bodega: 95,
                numero_sacos: 0
            };


            expect(() => {

                validarDisponibilidadBodega(
                    bodega
                );

            }).toThrow(
                "La partida no tiene sacos completos disponibles para despacho"
            );

        }
    );


    test(
        "debe rechazar Bodega sin partida asociada",
        () => {

            const bodega = {
                peso_recibido_bodega: 495,
                numero_sacos: 4
            };


            expect(() => {

                validarDisponibilidadBodega(
                    bodega
                );

            }).toThrow(
                "El registro de Bodega no tiene una partida asociada"
            );

        }
    );


    // ========================================
    // PESO DESPACHADO
    // ========================================

    test(
        "debe calcular 400 libras para 4 sacos",
        () => {

            expect(
                calcularPesoDespachado(4)
            ).toBe(400);

        }
    );


    test(
        "debe rechazar cero sacos",
        () => {

            expect(() => {

                calcularPesoDespachado(0);

            }).toThrow(
                "El número de sacos debe ser un entero mayor que cero"
            );

        }
    );


    // ========================================
    // ESTADO DE PARTIDA
    // ========================================

    test(
        "debe aceptar una partida En Bodega",
        () => {

            expect(
                validarEstadoPartida({
                    estado: "En Bodega"
                })
            ).toBe(true);

        }
    );


    test(
        "debe impedir un doble despacho",
        () => {

            expect(() => {

                validarEstadoPartida({
                    estado: "Despachado"
                });

            }).toThrow(
                "Esta partida ya fue despachada"
            );

        }
    );


    test(
        "debe rechazar una partida que no esté En Bodega",
        () => {

            expect(() => {

                validarEstadoPartida({
                    estado: "En Producción"
                });

            }).toThrow(
                "La partida no se encuentra disponible en Bodega"
            );

        }
    );


    // ========================================
    // PREPARAR DESPACHO
    // ========================================

    test(
        "debe preparar correctamente los datos del despacho",
        () => {

            const resultado =
                prepararDatosDespacho({

                    fecha:
                        "2026-10-02",

                    direccion:
                        "Antigua Guatemala",

                    bodega: {

                        id_partida: 10,

                        peso_recibido_bodega:
                            495,

                        numero_sacos:
                            4,

                        tipo_proceso:
                            "Lavado",

                        numero_lote:
                            "L-001",

                        numero_bodega:
                            "B-01"
                    }

                });


            expect(
                resultado.peso_despachado
            ).toBe(400);


            expect(
                resultado.numero_sacos
            ).toBe(4);


            expect(
                resultado.id_partida
            ).toBe(10);


            expect(
                resultado.tipo_proceso
            ).toBe("Lavado");

        }
    );


    // ========================================
    // TOTALES DE REPORTE
    // ========================================

    test(
        "debe calcular los totales de despachos",
        () => {

            const datos = [

                {
                    numero_sacos: 4,
                    peso_recibido_bodega: 495,
                    peso_despachado: 400
                },

                {
                    numero_sacos: 2,
                    peso_recibido_bodega: 250,
                    peso_despachado: 200
                }

            ];


            const resultado =
                calcularTotalesDespachos(
                    datos
                );


            expect(
                resultado.despachos
            ).toBe(2);

            expect(
                resultado.sacos
            ).toBe(6);

            expect(
                resultado.peso_recibido_bodega
            ).toBe(745);

            expect(
                resultado.peso_despachado
            ).toBe(600);

        }
    );


    test(
        "debe rechazar datos de reporte que no sean un arreglo",
        () => {

            expect(() => {

                calcularTotalesDespachos(
                    null
                );

            }).toThrow(
                "Los datos de despachos deben ser un arreglo"
            );

        }
    );

});