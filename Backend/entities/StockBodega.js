class StockBodega {

    constructor({
        id = null,
        tipoProceso,
        saldoLibras = 0
    }) {

        this.id = id;
        this.tipoProceso = tipoProceso;
        this.saldoLibras = Number(saldoLibras);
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
    // VALIDAR SALDO
    // ========================================

    validarSaldo() {

        return (
            Number.isFinite(this.saldoLibras) &&
            this.saldoLibras >= 0
        );
    }


    // ========================================
    // AGREGAR SALDO
    // ========================================

    agregarSaldo(libras) {

        const cantidad = Number(libras);

        if (
            !Number.isFinite(cantidad) ||
            cantidad <= 0
        ) {
            throw new Error(
                "La cantidad a agregar debe ser mayor a cero"
            );
        }

        this.saldoLibras += cantidad;

        return this.saldoLibras;
    }


    // ========================================
    // UTILIZAR SALDO
    // ========================================

    utilizarSaldo(libras) {

        const cantidad = Number(libras);

        if (
            !Number.isFinite(cantidad) ||
            cantidad <= 0
        ) {
            throw new Error(
                "La cantidad a utilizar debe ser mayor a cero"
            );
        }

        if (cantidad > this.saldoLibras) {

            throw new Error(
                "Saldo insuficiente en Bodega"
            );
        }

        this.saldoLibras -= cantidad;

        return this.saldoLibras;
    }


    // ========================================
    // ACTUALIZAR SALDO
    // ========================================

    actualizarSaldo(nuevoSaldo) {

        const saldo = Number(nuevoSaldo);

        if (
            !Number.isFinite(saldo) ||
            saldo < 0
        ) {
            throw new Error(
                "El saldo debe ser un valor válido mayor o igual a cero"
            );
        }

        this.saldoLibras = saldo;

        return this.saldoLibras;
    }


    // ========================================
    // VALIDAR ENTIDAD
    // ========================================

    esValida() {

        return (
            this.validarTipoProceso() &&
            this.validarSaldo()
        );
    }
}

module.exports = StockBodega;