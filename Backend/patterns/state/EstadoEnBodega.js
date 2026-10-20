
const EstadoPartida = require("./EstadoPartida");

class EstadoEnBodega extends EstadoPartida {

    // Transición permitida:
    // Bodega → Despachos
    despachar() {
        return "Despachado";
    }

    // Nombre del estado actual
    obtenerNombre() {
        return "En Bodega";
    }
}

module.exports = EstadoEnBodega;
