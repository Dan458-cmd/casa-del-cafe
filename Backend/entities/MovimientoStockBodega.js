class MovimientoStockBodega {

    constructor({
        id = null,
        idPartida,
        numeroPartida,
        tipoProceso,
        tipoMovimiento,
        libras,
        saldoAnterior,
        saldoNuevo
    }) {

        this.id = id;

        this.idPartida = Number(idPartida);
        this.numeroPartida = numeroPartida;

        this.tipoProceso = tipoProceso;
        this.tipoMovimiento = tipoMovimiento;

        this.libras = Number(libras);
        this.saldoAnterior = Number(saldoAnterior);
        this.saldoNuevo = Number(saldoNuevo);
    }


    // ========================================
    // VALIDAR ID DE PARTIDA
    // ========================================

    validarIdPartida() {

        return (
            Number.isInteger(this.idPartida) &&
            this.idPartida > 0
        );
    }


    // ========================================
    // VALIDAR NÚMERO DE PARTIDA
    // ========================================

    validarNumeroPartida() {

        if (
            typeof this.numeroPartida !== "string"
        ) {
            return false;
        }

        const formato =
            /^PT-\d{4}-\d{4}$/;

        return formato.test(
            this.numeroPartida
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
    // VALIDAR TIPO DE MOVIMIENTO
    // ========================================

    validarTipoMovimiento() {

        const movimientosValidos = [
            "ENTRADA_SALDO",
            "USO_SALDO"
        ];

        return movimientosValidos.includes(
            this.tipoMovimiento
        );
    }


    // ========================================
    // VALIDAR LIBRAS
    // ========================================

    validarLibras() {

        return (
            Number.isFinite(this.libras) &&
            this.libras > 0
        );
    }


    // ========================================
    // VALIDAR SALDOS
    // ========================================

    validarSaldos() {

        return (
            Number.isFinite(this.saldoAnterior) &&
            Number.isFinite(this.saldoNuevo) &&
            this.saldoAnterior >= 0 &&
            this.saldoNuevo >= 0
        );
    }


    // ========================================
    // VALIDAR COHERENCIA DEL MOVIMIENTO
    // ========================================

    validarCoherenciaMovimiento() {

        if (
            !this.validarTipoMovimiento() ||
            !this.validarLibras() ||
            !this.validarSaldos()
        ) {
            return false;
        }

        if (
            this.tipoMovimiento ===
            "ENTRADA_SALDO"
        ) {

            return (
                this.saldoNuevo ===
                this.saldoAnterior + this.libras
            );
        }

        if (
            this.tipoMovimiento ===
            "USO_SALDO"
        ) {

            return (
                this.saldoNuevo ===
                this.saldoAnterior - this.libras
            );
        }

        return false;
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarIdPartida() &&
            this.validarNumeroPartida() &&
            this.validarTipoProceso() &&
            this.validarTipoMovimiento() &&
            this.validarLibras() &&
            this.validarSaldos() &&
            this.validarCoherenciaMovimiento()
        );
    }
}

module.exports = MovimientoStockBodega;