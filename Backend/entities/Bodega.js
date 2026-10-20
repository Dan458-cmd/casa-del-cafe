class Bodega {

    constructor({
        id = null,
        idPartida,
        numeroPartida,
        pesoEntrada,
        pesoRecibido = null,
        numeroSacos = 0,
        tipoProceso,
        humedad = null,
        descripcion = null,
        numeroLote = null,
        numeroBodega = null
    }) {
        this.id = id;
        this.idPartida = idPartida;
        this.numeroPartida = numeroPartida;
        this.pesoEntrada = Number(pesoEntrada);
        this.pesoRecibido =
            pesoRecibido !== null ? Number(pesoRecibido) : null;
        this.numeroSacos = Number(numeroSacos);
        this.tipoProceso = tipoProceso;
        this.humedad =
            humedad !== null ? Number(humedad) : null;
        this.descripcion = descripcion;
        this.numeroLote = numeroLote;
        this.numeroBodega = numeroBodega;
    }

    validarPesoEntrada() {
        return (
            Number.isFinite(this.pesoEntrada) &&
            this.pesoEntrada >= 0
        );
    }

    validarPesoRecibido() {
        if (this.pesoRecibido === null) {
            return true;
        }

        return (
            Number.isFinite(this.pesoRecibido) &&
            this.pesoRecibido >= 0
        );
    }

    validarTipoProceso() {
        const procesosValidos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        return procesosValidos.includes(this.tipoProceso);
    }

    esValida() {
        return (
            this.validarPesoEntrada() &&
            this.validarPesoRecibido() &&
            this.validarTipoProceso()
        );
    }
}

module.exports = Bodega;