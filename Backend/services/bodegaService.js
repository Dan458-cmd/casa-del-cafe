const {
    calcularQuintales,
    calcularMermaEsperada,
    calcularPesoEsperado,
    calcularMermaReal
} = require("../utils/calculosBodega");

const LavadoStrategy =
    require("../patterns/strategy/LavadoStrategy");

const NaturalStrategy =
    require("../patterns/strategy/NaturalStrategy");

const HoneyStrategy =
    require("../patterns/strategy/HoneyStrategy");

const ProcesoContext =
    require("../patterns/strategy/ProcesoContext");
// ========================================
// NORMALIZAR TIPO DE PROCESO
// ========================================

function normalizarProceso(tipoProceso) {

    const proceso = String(tipoProceso || "")
        .trim()
        .toLowerCase();

    const procesosValidos = {
        lavado: "Lavado",
        natural: "Natural",
        honey: "Honey"
    };

    return procesosValidos[proceso] || null;
}


// ========================================
// OBTENER PÉRDIDA POR QUINTAL
// ========================================



function obtenerPerdidaPorQuintal(tipoProceso) {

    const proceso =
        normalizarProceso(tipoProceso);

    if (!proceso) {
        throw new Error(
            "Tipo de proceso no válido"
        );
    }


    const context =
        new ProcesoContext();


    switch (proceso) {

        case "Lavado":

            context.setStrategy(
                new LavadoStrategy()
            );

            break;


        case "Natural":

            context.setStrategy(
                new NaturalStrategy()
            );

            break;


        case "Honey":

            context.setStrategy(
                new HoneyStrategy()
            );

            break;


        default:

            throw new Error(
                "Tipo de proceso no válido"
            );
    }


    return context
        .calcularPerdidaPorQuintal();
}


// ========================================
// CALCULAR DATOS ESPERADOS DE BODEGA
// ========================================

function calcularDatosEsperados(
    pesoEntrada,
    tipoProceso
) {

    const proceso =
        normalizarProceso(tipoProceso);

    if (!proceso) {
        throw new Error(
            "Tipo de proceso no válido"
        );
    }

    const perdidaPorQuintal =
        obtenerPerdidaPorQuintal(proceso);

    const quintales =
        calcularQuintales(pesoEntrada);

    const mermaEsperada =
        calcularMermaEsperada(
            pesoEntrada,
            perdidaPorQuintal
        );

    const pesoEsperado =
        calcularPesoEsperado(
            pesoEntrada,
            perdidaPorQuintal
        );

    return {
        tipoProceso: proceso,
        pesoEntrada: Number(pesoEntrada),
        quintales,
        perdidaPorQuintal,
        mermaEsperada,
        pesoEsperado
    };
}


// ========================================
// CALCULAR DISTRIBUCIÓN DE SACOS Y SALDO
// ========================================

function calcularSacosYSaldo(
    pesoRecibido,
    saldoAnterior = 0
) {

    const peso =
        Number(pesoRecibido);

    const saldo =
        Number(saldoAnterior);

    if (
        !Number.isFinite(peso) ||
        !Number.isFinite(saldo) ||
        peso < 0 ||
        saldo < 0
    ) {
        throw new Error(
            "El peso recibido y el saldo deben ser valores válidos"
        );
    }


    // Sacos completos propios de la partida
    const sacosPropios =
        Math.floor(peso / 100);


    // Libras que sobran de la partida
    const residuoLote =
        peso % 100;


    let numeroSacos =
        sacosPropios;

    let saldoUtilizado = 0;

    let saldoGenerado = 0;

    let saldoNuevo = saldo;


    // ========================================
    // ¿SE PUEDE COMPLETAR OTRO SACO?
    // ========================================

    if (
        residuoLote > 0 &&
        residuoLote + saldo >= 100
    ) {

        const necesario =
            100 - residuoLote;

        saldoUtilizado =
            necesario;

        numeroSacos++;

        saldoNuevo =
            saldo - saldoUtilizado;

    } else {

        saldoGenerado =
            residuoLote;

        saldoNuevo =
            saldo + saldoGenerado;

    }


    return {
        numeroSacos,
        sacosPropios,
        residuoLote,
        saldoAnterior: saldo,
        saldoUtilizado,
        saldoGenerado,
        saldoNuevo
    };
}


// ========================================
// CALCULAR RESULTADO DE PESAJE
// ========================================

function calcularResultadoPesaje({
    pesoEntrada,
    pesoRecibido,
    saldoAnterior = 0,
    tipoProceso
}) {

    const esperados =
        calcularDatosEsperados(
            pesoEntrada,
            tipoProceso
        );

    const mermaReal =
        calcularMermaReal(
            pesoEntrada,
            pesoRecibido
        );

    const quintalesRecibidos =
        calcularQuintales(
            pesoRecibido
        );

    const distribucion =
        calcularSacosYSaldo(
            pesoRecibido,
            saldoAnterior
        );


    return {

        tipoProceso:
            esperados.tipoProceso,

        pesoEntrada:
            Number(pesoEntrada),

        pesoEsperado:
            esperados.pesoEsperado,

        pesoRecibido:
            Number(pesoRecibido),

        mermaEsperada:
            esperados.mermaEsperada,

        mermaReal,

        quintalesRecibidos,

        numeroSacos:
            distribucion.numeroSacos,

        saldoAnterior:
            distribucion.saldoAnterior,

        saldoUtilizado:
            distribucion.saldoUtilizado,

        saldoGenerado:
            distribucion.saldoGenerado,

        saldoNuevo:
            distribucion.saldoNuevo
    };
}


// ========================================
// CALCULAR DATOS REALES DEL PESAJE
// ========================================

function calcularDatosPesaje(
    pesoEntrada,
    pesoRecibido
) {

    const merma =
        calcularMermaReal(
            pesoEntrada,
            pesoRecibido
        );

    const quintales =
        calcularQuintales(
            pesoRecibido
        );

    return {
        merma:
            Number(merma.toFixed(2)),

        quintales:
            Number(quintales.toFixed(2))
    };
}

module.exports = {
    normalizarProceso,
    obtenerPerdidaPorQuintal,
    calcularDatosEsperados,
    calcularSacosYSaldo,
    calcularResultadoPesaje,
    calcularDatosPesaje
};