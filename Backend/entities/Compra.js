class Compra {

    constructor({
        id = null,
        idPartida = null,
        numeroPartida = null,
        fecha,
        cliente,
        pesoBruto,
        tara,
        pesoNeto,
        quintales,
        tipoPago,
        precio,
        total,
        estado = "Comprado"
    }) {

        this.id = id;
        this.idPartida = idPartida;
        this.numeroPartida = numeroPartida;
        this.fecha = fecha;
        this.cliente = cliente;

        this.pesoBruto = Number(pesoBruto);
        this.tara = Number(tara);
        this.pesoNeto = Number(pesoNeto);
        this.quintales = Number(quintales);

        this.tipoPago = tipoPago;

        this.precio = Number(precio);
        this.total = Number(total);

        this.estado = estado;
    }


    // ========================================
    // VALIDAR CLIENTE
    // ========================================

    validarCliente() {

        return (
            typeof this.cliente === "string" &&
            this.cliente.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR PESO BRUTO
    // ========================================

    validarPesoBruto() {

        return (
            Number.isFinite(this.pesoBruto) &&
            this.pesoBruto >= 100
        );
    }


    // ========================================
    // VALIDAR TIPO DE PAGO
    // ========================================

    validarTipoPago() {

        const tiposValidos = [
            "Efectivo",
            "Transferencia"
        ];

        return tiposValidos.includes(
            this.tipoPago
        );
    }


    // ========================================
    // VALIDAR PRECIO
    // ========================================

    validarPrecio() {

        return (
            Number.isFinite(this.precio) &&
            this.precio >= 0
        );
    }


    // ========================================
    // VALIDAR TOTAL
    // ========================================

    validarTotal() {

        return (
            Number.isFinite(this.total) &&
            this.total >= 0
        );
    }


    // ========================================
    // VALIDAR ESTADO
    // ========================================

    validarEstado() {

        const estadosValidos = [
            "Comprado",
            "En Producción",
            "En Bodega",
            "Despachado"
        ];

        return estadosValidos.includes(
            this.estado
        );
    }


    // ========================================
    // VALIDAR ENTIDAD COMPLETA
    // ========================================

    esValida() {

        return (
            this.validarCliente() &&
            this.validarPesoBruto() &&
            this.validarTipoPago() &&
            this.validarPrecio() &&
            this.validarTotal() &&
            this.validarEstado()
        );
    }
}

module.exports = Compra;