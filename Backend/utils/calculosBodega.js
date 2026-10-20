// ========================================
// UTILIDADES DE CÁLCULO PARA BODEGA
// ========================================

/**
 * Convierte libras a quintales.
 * 1 quintal = 100 libras.
 */
function calcularQuintales(peso) {

    const pesoNumerico = Number(peso);

    if (!Number.isFinite(pesoNumerico) || pesoNumerico < 0) {
        throw new Error("El peso debe ser un número válido mayor o igual a cero");
    }

    return pesoNumerico / 100;
}


/**
 * Calcula la merma esperada según la cantidad
 * de quintales y la pérdida por quintal.
 */
function calcularMermaEsperada(
    pesoEntrada,
    perdidaPorQuintal
) {

    const quintales =
        calcularQuintales(pesoEntrada);

    return quintales *
        Number(perdidaPorQuintal);
}


/**
 * Calcula el peso que se espera recibir
 * después del proceso.
 */
function calcularPesoEsperado(
    pesoEntrada,
    perdidaPorQuintal
) {

    const merma =
        calcularMermaEsperada(
            pesoEntrada,
            perdidaPorQuintal
        );

    return Number(pesoEntrada) - merma;
}


/**
 * Calcula la merma real después del pesaje.
 */
function calcularMermaReal(
    pesoEntrada,
    pesoRecibido
) {

    const entrada = Number(pesoEntrada);
    const recibido = Number(pesoRecibido);

    if (
        !Number.isFinite(entrada) ||
        !Number.isFinite(recibido) ||
        entrada < 0 ||
        recibido < 0
    ) {
        throw new Error("Los pesos deben ser valores válidos");
    }

    return entrada - recibido;
}


module.exports = {
    calcularQuintales,
    calcularMermaEsperada,
    calcularPesoEsperado,
    calcularMermaReal
};