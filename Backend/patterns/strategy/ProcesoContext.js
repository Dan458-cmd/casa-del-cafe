class ProcesoContext {

    constructor(strategy = null) {
        this.strategy = strategy;
    }


    setStrategy(strategy) {

        if (
            !strategy ||
            typeof strategy.calcularPerdidaPorQuintal !== "function"
        ) {
            throw new Error(
                "La estrategia de proceso no es válida"
            );
        }

        this.strategy = strategy;
    }


    calcularPerdidaPorQuintal() {

        if (!this.strategy) {
            throw new Error(
                "No se ha definido una estrategia de proceso"
            );
        }

        return this.strategy
            .calcularPerdidaPorQuintal();
    }

}

module.exports = ProcesoContext;