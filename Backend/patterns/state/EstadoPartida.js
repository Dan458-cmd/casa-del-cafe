
class EstadoPartida {

    enviarAProduccion() {
        throw new Error(
            "No se puede enviar a Producción desde este estado"
        );
    }

    enviarABodega() {
        throw new Error(
            "No se puede enviar a Bodega desde este estado"
        );
    }

    despachar() {
        throw new Error(
            "No se puede despachar desde este estado"
        );
    }

    obtenerNombre() {
        throw new Error(
            "El estado debe implementar obtenerNombre()"
        );
    }
}

module.exports = EstadoPartida;
