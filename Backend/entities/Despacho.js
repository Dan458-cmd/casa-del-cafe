class Despacho {

    constructor({
        id = null,
        idPartida = null,
        fecha,
        pesoRecibidoBodega,
        pesoDespachado,
        numeroSacos,
        direccion,
        tipoProceso,
        numeroLote = null,
        numeroBodega = null
    }) {

        this.id = id;
        this.idPartida = idPartida;
        this.fecha = fecha;

        this.pesoRecibidoBodega =
            Number(pesoRecibidoBodega);

        this.pesoDespachado =
            Number(pesoDespachado);

        this.numeroSacos =
            Number(numeroSacos);

        this.direccion = direccion;
        this.tipoProceso = tipoProceso;

        this.numeroLote = numeroLote;
        this.numeroBodega = numeroBodega;
    }


    // ========================================
    // VALIDAR PESO RECIBIDO EN BODEGA
    // ========================================

    validarPesoRecibido() {

        return (
            Number.isFinite(this.pesoRecibidoBodega) &&
            this.pesoRecibidoBodega >= 0
        );
    }


    // ========================================
    // VALIDAR PESO DESPACHADO
    // ========================================

    validarPesoDespachado() {

        return (
            Number.isFinite(this.pesoDespachado) &&
            this.pesoDespachado >= 0
        );
    }


    // ========================================
    // VALIDAR RELACIÓN ENTRE PESOS
    // ========================================

    validarRelacionPesos() {

        return (
            this.validarPesoRecibido() &&
            this.validarPesoDespachado() &&
            this.pesoDespachado <=
                this.pesoRecibidoBodega
        );
    }


    // ========================================
    // VALIDAR NÚMERO DE SACOS
    // ========================================

    validarNumeroSacos() {

        return (
            Number.isInteger(this.numeroSacos) &&
            this.numeroSacos >= 0
        );
    }


    // ========================================
    // VALIDAR DIRECCIÓN
    // ========================================

    validarDireccion() {

        return (
            typeof this.direccion === "string" &&
            this.direccion.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR TIPO DE PROCESO
    // ========================================

    validarTipoProceso() {

        const procesosValidos = [
            "Lavado",
            "Natural",
            "Honey"
        ];

        return procesosValidos.includes(
            this.tipoProceso
        );
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarRelacionPesos() &&
            this.validarNumeroSacos() &&
            this.validarDireccion() &&
            this.validarTipoProceso()
        );
    }
}

module.exports = Despacho;