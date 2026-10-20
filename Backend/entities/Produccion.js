class Produccion {

    constructor({
        id = null,
        idPartida = null,
        fecha,
        numeroPartida,
        tipoProceso,
        pesoBruto,
        pesoNeto,
        eliminado = false
    }) {

        this.id = id;
        this.idPartida = idPartida;
        this.fecha = fecha;
        this.numeroPartida = numeroPartida;

        this.tipoProceso = tipoProceso;

        this.pesoBruto = Number(pesoBruto);
        this.pesoNeto = Number(pesoNeto);

        this.eliminado = Boolean(eliminado);
    }


    // ========================================
    // VALIDAR NÚMERO DE PARTIDA
    // ========================================

    validarNumeroPartida() {

        return (
            typeof this.numeroPartida === "string" &&
            this.numeroPartida.trim().length > 0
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
    // VALIDAR PESO BRUTO
    // ========================================

    validarPesoBruto() {

        return (
            Number.isFinite(this.pesoBruto) &&
            this.pesoBruto >= 0
        );
    }


    // ========================================
    // VALIDAR PESO NETO
    // ========================================

    validarPesoNeto() {

        return (
            Number.isFinite(this.pesoNeto) &&
            this.pesoNeto >= 0
        );
    }


    // ========================================
    // VALIDAR RELACIÓN DE PESOS
    // ========================================

    validarRelacionPesos() {

        return (
            this.validarPesoBruto() &&
            this.validarPesoNeto() &&
            this.pesoNeto <= this.pesoBruto
        );
    }


    // ========================================
    // VERIFICAR SI ESTÁ ACTIVO
    // ========================================

    estaActivo() {

        return this.eliminado === false;
    }


    // ========================================
    // MARCAR COMO ELIMINADO
    // ========================================

    marcarEliminado() {

        this.eliminado = true;
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarNumeroPartida() &&
            this.validarTipoProceso() &&
            this.validarRelacionPesos()
        );
    }
}

module.exports = Produccion;