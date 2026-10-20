class Transferencia {

    constructor({
        id = null,
        idCompra,
        banco,
        numeroCuenta,
        tipoCuenta,
        nombreTransferencia,
        fechaPago
    }) {

        this.id = id;
        this.idCompra = idCompra;

        this.banco = banco;
        this.numeroCuenta = numeroCuenta;
        this.tipoCuenta = tipoCuenta;

        this.nombreTransferencia =
            nombreTransferencia;

        this.fechaPago = fechaPago;
    }


    // ========================================
    // VALIDAR ID DE COMPRA
    // ========================================

    validarIdCompra() {

        const id = Number(this.idCompra);

        return (
            Number.isInteger(id) &&
            id > 0
        );
    }


    // ========================================
    // VALIDAR BANCO
    // ========================================

    validarBanco() {

        return (
            typeof this.banco === "string" &&
            this.banco.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR NÚMERO DE CUENTA
    // ========================================

    validarNumeroCuenta() {

        return (
            typeof this.numeroCuenta === "string" &&
            this.numeroCuenta.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR TIPO DE CUENTA
    // ========================================

    validarTipoCuenta() {

        return (
            typeof this.tipoCuenta === "string" &&
            this.tipoCuenta.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR NOMBRE DE TRANSFERENCIA
    // ========================================

    validarNombreTransferencia() {

        return (
            typeof this.nombreTransferencia === "string" &&
            this.nombreTransferencia.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR FECHA DE PAGO
    // ========================================

    validarFechaPago() {

        if (
            typeof this.fechaPago !== "string" ||
            this.fechaPago.trim().length === 0
        ) {
            return false;
        }

        const fecha =
            new Date(this.fechaPago);

        return !Number.isNaN(
            fecha.getTime()
        );
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarIdCompra() &&
            this.validarBanco() &&
            this.validarNumeroCuenta() &&
            this.validarTipoCuenta() &&
            this.validarNombreTransferencia() &&
            this.validarFechaPago()
        );
    }
}

module.exports = Transferencia;