
const EstadoComprado = require("../patterns/state/EstadoComprado");
const EstadoEnProduccion = require("../patterns/state/EstadoEnProduccion");
const EstadoEnBodega = require("../patterns/state/EstadoEnBodega");
const EstadoDespachado = require("../patterns/state/EstadoDespachado");

class Partida {

    constructor({
        id = null,
        numeroPartida,
        estado = "Comprado"
    }) {

        this.id = id;
        this.numeroPartida = numeroPartida;

        // Objetos que representan los estados
        this.estados = {
            "Comprado": new EstadoComprado(),
            "En Producción": new EstadoEnProduccion(),
            "En Bodega": new EstadoEnBodega(),
            "Despachado": new EstadoDespachado()
        };

        this.cambiarEstado(estado);
    }

    // ========================================
    // VALIDAR NÚMERO DE PARTIDA
    // ========================================

    validarNumeroPartida() {

        if (typeof this.numeroPartida !== "string") {
            return false;
        }

        const formato = /^PT-\d{4}-\d{4}$/;

        return formato.test(this.numeroPartida);
    }

    // ========================================
    // VALIDAR ESTADO
    // ========================================

    validarEstado() {

        return Object.prototype.hasOwnProperty.call(
            this.estados,
            this.estado
        );
    }

    // ========================================
    // CAMBIAR ESTADO
    // ========================================

    cambiarEstado(nuevoEstado) {

        if (!Object.prototype.hasOwnProperty.call(
            this.estados,
            nuevoEstado
        )) {
            throw new Error(
                "Estado de partida no válido"
            );
        }

        this.estadoActual = this.estados[nuevoEstado];

        // Mantener compatibilidad con el código
        // que utiliza la propiedad estado
        this.estado = this.estadoActual.obtenerNombre();
    }

    // ========================================
    // CONSULTAR ESTADO
    // ========================================

    obtenerEstado() {
        return this.estadoActual.obtenerNombre();
    }

    // ========================================
    // ENVIAR A PRODUCCIÓN
    // ========================================

    enviarAProduccion() {

        const siguienteEstado =
            this.estadoActual.enviarAProduccion();

        this.cambiarEstado(siguienteEstado);

        return this.estado;
    }

    // ========================================
    // ENVIAR A BODEGA
    // ========================================

    enviarABodega() {

        const siguienteEstado =
            this.estadoActual.enviarABodega();

        this.cambiarEstado(siguienteEstado);

        return this.estado;
    }

    // ========================================
    // DESPACHAR
    // ========================================

    despachar() {

        const siguienteEstado =
            this.estadoActual.despachar();

        this.cambiarEstado(siguienteEstado);

        return this.estado;
    }

    // ========================================
    // VALIDAR ENTIDAD
    // ========================================

    esValida() {

        return (
            this.validarNumeroPartida() &&
            this.validarEstado()
        );
    }
}

module.exports = Partida;
