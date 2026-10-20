class EventManager {

    constructor() {

        // Lista de observadores registrados
        this.observadores = [];

    }


    // ========================================
    // SUSCRIBIR OBSERVADOR
    // ========================================
    suscribir(observador) {

        this.observadores.push(observador);

    }


    // ========================================
    // ELIMINAR OBSERVADOR
    // ========================================
    desuscribir(observador) {

        this.observadores =
            this.observadores.filter(
                obs => obs !== observador
            );

    }


    // ========================================
    // NOTIFICAR OBSERVADORES
    // ========================================
    notificar(evento) {

        this.observadores.forEach(
            observador => {

                observador.actualizar(evento);

            }
        );

    }

}

module.exports = EventManager;