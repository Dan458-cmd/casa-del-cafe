const LavadoStrategy =
    require("../../patterns/strategy/LavadoStrategy");

const NaturalStrategy =
    require("../../patterns/strategy/NaturalStrategy");

const HoneyStrategy =
    require("../../patterns/strategy/HoneyStrategy");

const ProcesoContext =
    require("../../patterns/strategy/ProcesoContext");


describe(
    "Patrón Strategy para procesos de café",
    () => {

        test(
            "Lavado debe utilizar una pérdida de 78 lb por quintal",
            () => {

                const context =
                    new ProcesoContext();

                context.setStrategy(
                    new LavadoStrategy()
                );

                expect(
                    context.calcularPerdidaPorQuintal()
                ).toBe(78);

            }
        );


        test(
            "Natural debe utilizar una pérdida de 65 lb por quintal",
            () => {

                const context =
                    new ProcesoContext();

                context.setStrategy(
                    new NaturalStrategy()
                );

                expect(
                    context.calcularPerdidaPorQuintal()
                ).toBe(65);

            }
        );


        test(
            "Honey debe utilizar una pérdida de 76 lb por quintal",
            () => {

                const context =
                    new ProcesoContext();

                context.setStrategy(
                    new HoneyStrategy()
                );

                expect(
                    context.calcularPerdidaPorQuintal()
                ).toBe(76);

            }
        );


        test(
            "Debe lanzar error si no se define una estrategia",
            () => {

                const context =
                    new ProcesoContext();

                expect(
                    () =>
                        context
                            .calcularPerdidaPorQuintal()
                ).toThrow(
                    "No se ha definido una estrategia de proceso"
                );

            }
        );

    }
);