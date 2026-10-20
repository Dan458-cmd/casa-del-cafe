const EventManager =
    require("../../patterns/observer/EventManager");

describe("EventManager - Patrón Observer", () => {

    let eventManager;
    let observador;


    beforeEach(() => {

        eventManager =
            new EventManager();

        observador = {
            actualizar: jest.fn()
        };

    });


    test(
        "debe notificar a un observador suscrito",
        () => {

            // Arrange
            eventManager.suscribir(
                observador
            );

            const evento = {
                accion: "CREAR",
                modulo: "COMPRAS",
                descripcion:
                    "Prueba de auditoría"
            };


            // Act
            eventManager.notificar(
                evento
            );


            // Assert
            expect(
                observador.actualizar
            ).toHaveBeenCalledTimes(1);

            expect(
                observador.actualizar
            ).toHaveBeenCalledWith(
                evento
            );

        }
    );


    test(
        "no debe notificar a un observador desuscrito",
        () => {

            // Arrange
            eventManager.suscribir(
                observador
            );

            eventManager.desuscribir(
                observador
            );

            const evento = {
                accion: "EDITAR",
                modulo: "BODEGA"
            };


            // Act
            eventManager.notificar(
                evento
            );


            // Assert
            expect(
                observador.actualizar
            ).not.toHaveBeenCalled();

        }
    );

});