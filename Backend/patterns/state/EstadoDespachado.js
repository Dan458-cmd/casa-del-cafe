
const EstadoPartida = require("./EstadoPartida");

class EstadoDespachado extends EstadoPartida {

    // Estado final de la partida
    obtenerNombre() {
        return "Despachado";
    }

    // No permite realizar otro despacho
    despachar() {
        throw new Error(
            "Esta partida ya fue despachada"
        );
    }
}

module.exports = EstadoDespachado;
