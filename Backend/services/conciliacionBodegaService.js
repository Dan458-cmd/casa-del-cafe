const ConciliacionBodega =
    require("../entities/ConciliacionBodega");


const ConciliacionBodegaService = {

    prepararConciliacion: (datos) => {

        const conciliacion =
            new ConciliacionBodega(datos);


        if (!conciliacion.esValida()) {

            throw new Error(
                "Los datos de conciliación no son válidos"
            );
        }


        const diferencia =
            conciliacion.calcularDiferencia();

        const estado =
            conciliacion.determinarEstado();


        return {

            id_bodega:
                conciliacion.idBodega,

            id_partida:
                conciliacion.idPartida,

            id_usuario:
                conciliacion.idUsuario,

            sacos_sistema:
                conciliacion.sacosSistema,

            sacos_fisicos:
                conciliacion.sacosFisicos,

            peso_sistema:
                conciliacion.pesoSistema,

            peso_fisico:
                conciliacion.pesoFisico,

            diferencia_libras:
                diferencia,

            estado,

            observacion:
                conciliacion.observacion
        };

    }

};


module.exports =
    ConciliacionBodegaService;