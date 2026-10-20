// ========================================
// NORMALIZAR TIPO DE PROCESO
// ========================================

function normalizarTipoProceso(tipoProceso) {

    const valor =
        String(tipoProceso || "")
            .trim()
            .toLowerCase();

    const procesosValidos = {
        lavado: "Lavado",
        natural: "Natural",
        honey: "Honey"
    };

    return procesosValidos[valor] || null;
}


// ========================================
// PREPARAR DATOS DE PRODUCCIÓN
// ========================================

function prepararDatosProduccion(datos) {

    if (!datos || typeof datos !== "object") {

        throw new Error(
            "Los datos de producción son obligatorios"
        );
    }


    const tipoProceso =
        normalizarTipoProceso(
            datos.tipo_proceso
        );


    if (!tipoProceso) {

        throw new Error(
            "Tipo de proceso no válido"
        );
    }


    return {

        ...datos,

        tipo_proceso:
            tipoProceso,

        peso_bruto:
            datos.peso_bruto != null
                ? Number(datos.peso_bruto)
                : null,

        peso_neto:
            datos.peso_neto != null
                ? Number(datos.peso_neto)
                : null

    };
}


// ========================================
// CALCULAR TOTALES DE PRODUCCIÓN
// ========================================

function calcularTotalesProduccion(datos) {

    if (!Array.isArray(datos)) {

        throw new Error(
            "Los datos de producción deben ser un arreglo"
        );
    }


    return {

        registros:
            datos.length,

        peso_bruto:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.peso_bruto || 0
                    ),
                0
            ),

        quintales:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.quintales || 0
                    ),
                0
            ),

        peso_neto:
            datos.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.peso_neto || 0
                    ),
                0
            )

    };
}


// ========================================
// EXPORTAR SERVICIO
// ========================================

module.exports = {
    normalizarTipoProceso,
    prepararDatosProduccion,
    calcularTotalesProduccion
};