// ========================================
// CONSTANTES DE NEGOCIO
// ========================================

const LIBRAS_POR_QUINTAL = 100;
const TARA_POR_QUINTAL = 1;
const PRECIO_POR_QUINTAL = 300;


// ========================================
// CALCULAR DATOS DE UNA COMPRA
// ========================================

function calcularDatosCompra(pesoBruto) {

    const peso =
        Number(pesoBruto);

    // ====================================
    // VALIDAR PESO
    // ====================================

    if (
        !Number.isFinite(peso) ||
        peso < LIBRAS_POR_QUINTAL
    ) {

        throw new Error(
            "El peso bruto debe ser como mínimo 100 libras"
        );
    }


    // ====================================
    // QUINTALES BRUTOS
    // ====================================

    const quintalesBrutos =
        peso / LIBRAS_POR_QUINTAL;


    // ====================================
    // TARA
    // 1 libra por quintal
    // ====================================

    const tara =
        quintalesBrutos *
        TARA_POR_QUINTAL;


    // ====================================
    // PESO NETO
    // ====================================

    const pesoNeto =
        peso - tara;


    // ====================================
    // QUINTALES NETOS
    // ====================================

    const quintalesNetos =
        pesoNeto /
        LIBRAS_POR_QUINTAL;


    // ====================================
    // TOTAL A PAGAR
    // ====================================

    const total =
        quintalesNetos *
        PRECIO_POR_QUINTAL;


    return {

        pesoBruto,

        quintalesBrutos,

        tara,

        pesoNeto,

        quintalesNetos,

        precio:
            PRECIO_POR_QUINTAL,

        total
    };
}

// ========================================
// GENERAR NÚMERO DE PARTIDA
// ========================================

function generarNumeroPartida(
    ultimaPartida,
    fecha
) {

    // ====================================
    // VALIDAR FECHA
    // ====================================

    if (
        typeof fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {

        throw new Error(
            "La fecha debe tener un formato válido"
        );
    }


    const anio =
        fecha.substring(0, 4);


    // ====================================
    // PRIMERA PARTIDA
    // ====================================

    if (!ultimaPartida) {

        return `PT-${anio}-0001`;
    }


    // ====================================
    // VALIDAR ÚLTIMA PARTIDA
    // ====================================

    const formato =
        /^PT-(\d{4})-(\d{4})$/;

    const coincidencia =
        ultimaPartida.match(formato);


    if (!coincidencia) {

        throw new Error(
            "El número de la última partida no es válido"
        );
    }


    const anioUltimaPartida =
        coincidencia[1];

    const consecutivoAnterior =
        Number(coincidencia[2]);


    // ====================================
    // NUEVO AÑO
    // ====================================

    if (anioUltimaPartida !== anio) {

        return `PT-${anio}-0001`;
    }


    // ====================================
    // SIGUIENTE CONSECUTIVO
    // ====================================

    const nuevoConsecutivo =
        consecutivoAnterior + 1;


    return (
        `PT-${anio}-` +
        String(nuevoConsecutivo)
            .padStart(4, "0")
    );
}

// ========================================
// PREPARAR DATOS DE COMPRA
// ========================================

function prepararDatosCompra({
    fecha,
    cliente,
    pesoBruto,
    tipoPago,
    banco = null,
    numeroCuenta = null,
    tipoCuenta = null,
    nombreTransferencia = null,
    fechaPago = null
}) {

    // ====================================
    // CALCULAR DATOS DE LA COMPRA
    // ====================================

    const calculos =
        calcularDatosCompra(pesoBruto);


    // ====================================
    // DETERMINAR SI ES TRANSFERENCIA
    // ====================================

    const esTransferencia =
        tipoPago === "Transferencia";


    // ====================================
    // PREPARAR RESULTADO
    // ====================================

    return {

        fecha,
        cliente,

        pesoBruto:
            Number(pesoBruto),

        quintalesBrutos:
            calculos.quintalesBrutos,

        tara:
            calculos.tara,

        pesoNeto:
            calculos.pesoNeto,

        quintalesNetos:
            calculos.quintalesNetos,

        precio:
            calculos.precio,

        total:
            calculos.total,

        tipoPago,

        banco:
            esTransferencia
                ? banco
                : null,

        numeroCuenta:
            esTransferencia
                ? numeroCuenta
                : null,

        tipoCuenta:
            esTransferencia
                ? tipoCuenta
                : null,

        nombreTransferencia:
            esTransferencia
                ? nombreTransferencia
                : null,

        fechaPago:
            esTransferencia
                ? fechaPago
                : null
    };
}

module.exports = {

    calcularDatosCompra,
    generarNumeroPartida,
    prepararDatosCompra

};