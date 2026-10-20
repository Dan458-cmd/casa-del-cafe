
const EstadoPartida = require("./EstadoPartida");

class EstadoEnProduccion extends EstadoPartida {

    // Transición permitida:
    // Producción → Bodega
    enviarABodega() {
        return "En Bodega";
    }

    // Nombre del estado actual
    obtenerNombre() {
        return "En Producción";
    }
}

module.exports = EstadoEnProduccion;
