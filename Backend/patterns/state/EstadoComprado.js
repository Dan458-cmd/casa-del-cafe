
const EstadoPartida = require("./EstadoPartida");

class EstadoComprado extends EstadoPartida {

    // Transición permitida
    enviarAProduccion() {
        return "En Producción";
    }

    // Nombre del estado actual
    obtenerNombre() {
        return "Comprado";
    }
}

module.exports = EstadoComprado;
