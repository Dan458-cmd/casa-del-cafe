class ConciliacionBodega {

    constructor({
        id = null,
        idBodega,
        idPartida,
        idUsuario,
        sacosSistema,
        sacosFisicos,
        pesoSistema,
        pesoFisico,
        observacion = null
    }) {

        this.id = id;

        this.idBodega = idBodega;
        this.idPartida = idPartida;
        this.idUsuario = idUsuario;

        this.sacosSistema =
            Number(sacosSistema);

        this.sacosFisicos =
            Number(sacosFisicos);

        this.pesoSistema =
            Number(pesoSistema);

        this.pesoFisico =
            Number(pesoFisico);

        this.observacion =
            observacion;
    }


    // ========================================
    // VALIDACIONES
    // ========================================

    validarIds() {

        return (
            Number.isInteger(
                Number(this.idBodega)
            ) &&
            Number(this.idBodega) > 0 &&

            Number.isInteger(
                Number(this.idPartida)
            ) &&
            Number(this.idPartida) > 0 &&

            Number.isInteger(
                Number(this.idUsuario)
            ) &&
            Number(this.idUsuario) > 0
        );
    }


    validarSacos() {

        return (
            Number.isInteger(
                this.sacosSistema
            ) &&
            this.sacosSistema >= 0 &&

            Number.isInteger(
                this.sacosFisicos
            ) &&
            this.sacosFisicos >= 0
        );
    }


    validarPesos() {

        return (
            Number.isFinite(
                this.pesoSistema
            ) &&
            this.pesoSistema >= 0 &&

            Number.isFinite(
                this.pesoFisico
            ) &&
            this.pesoFisico >= 0
        );
    }


    // ========================================
    // DIFERENCIA
    // ========================================

    calcularDiferencia() {

        return Number(
            (
                this.pesoFisico -
                this.pesoSistema
            ).toFixed(2)
        );
    }


    // ========================================
    // ESTADO
    // ========================================

    determinarEstado() {

        const diferencia =
            this.calcularDiferencia();

        if (diferencia === 0) {
            return "CONCILIADO";
        }

        if (diferencia < 0) {
            return "FALTANTE";
        }

        return "SOBRANTE";
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarIds() &&
            this.validarSacos() &&
            this.validarPesos()
        );
    }

}

module.exports = ConciliacionBodega;