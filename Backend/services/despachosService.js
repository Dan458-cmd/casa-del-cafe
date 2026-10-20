// ========================================
// VALIDAR DISPONIBILIDAD EN BODEGA
// ========================================

function validarDisponibilidadBodega(bodega) {

    if (!bodega || typeof bodega !== "object") {

        throw new Error(
            "El registro de Bodega es obligatorio"
        );
    }


    if (
        bodega.peso_recibido_bodega === null ||
        bodega.peso_recibido_bodega === undefined
    ) {

        throw new Error(
            "La partida debe registrar su pesaje en Bodega antes de ser despachada"
        );
    }


    const numeroSacos =
        Number(
            bodega.numero_sacos || 0
        );


    if (numeroSacos <= 0) {

        throw new Error(
            "La partida no tiene sacos completos disponibles para despacho"
        );
    }


    if (!bodega.id_partida) {

        throw new Error(
            "El registro de Bodega no tiene una partida asociada"
        );
    }


    return true;
}


// ========================================
// CALCULAR PESO DESPACHADO
// ========================================

function calcularPesoDespachado(
    numeroSacos
) {

    const sacos =
        Number(numeroSacos);


    if (
        !Number.isInteger(sacos) ||
        sacos <= 0
    ) {

        throw new Error(
            "El número de sacos debe ser un entero mayor que cero"
        );
    }


    // Cada saco completo representa 100 lb
    return sacos * 100;
}


// ========================================
// VALIDAR ESTADO DE PARTIDA
// ========================================

function validarEstadoPartida(partida) {

    if (!partida || typeof partida !== "object") {

        throw new Error(
            "La partida es obligatoria"
        );
    }


    if (partida.estado === "Despachado") {

        throw new Error(
            "Esta partida ya fue despachada"
        );
    }


    if (partida.estado !== "En Bodega") {

        throw new Error(
            "La partida no se encuentra disponible en Bodega"
        );
    }


    return true;
}


// ========================================
// PREPARAR DATOS DEL DESPACHO
// ========================================

function prepararDatosDespacho({
    fecha,
    direccion,
    bodega
}) {

    validarDisponibilidadBodega(
        bodega
    );


    const numeroSacos =
        Number(
            bodega.numero_sacos
        );


    const pesoDespachado =
        calcularPesoDespachado(
            numeroSacos
        );


    return {

        fecha,

        direccion,

        peso_recibido_bodega:
            Number(
                bodega.peso_recibido_bodega
            ),

        peso_despachado:
            pesoDespachado,

        numero_sacos:
            numeroSacos,

        tipo_proceso:
            bodega.tipo_proceso,

        numero_lote:
            bodega.numero_lote,

        numero_bodega:
            bodega.numero_bodega,

        id_partida:
            bodega.id_partida

    };
}


// ========================================
// CALCULAR TOTALES DE DESPACHOS
// ========================================

function calcularTotalesDespachos(
    datos
) {

    if (!Array.isArray(datos)) {

        throw new Error(
            "Los datos de despachos deben ser un arreglo"
        );
    }


    return {

        despachos:
            datos.length,

        sacos:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.numero_sacos || 0
                    ),
                0
            ),

        peso_recibido_bodega:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.peso_recibido_bodega || 0
                    ),
                0
            ),

        peso_despachado:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.peso_despachado || 0
                    ),
                0
            )

    };
}


// ========================================
// EXPORTAR SERVICIO
// ========================================

module.exports = {
    validarDisponibilidadBodega,
    calcularPesoDespachado,
    validarEstadoPartida,
    prepararDatosDespacho,
    calcularTotalesDespachos
};