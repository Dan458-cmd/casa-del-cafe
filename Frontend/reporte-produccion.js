const datosGuardados =
    localStorage.getItem(
        "reporteProduccionActual"
    );


if (!datosGuardados) {

    alert(
        "No hay una producción seleccionada para el reporte."
    );

    window.location.href =
        "produccion.html";

}


const produccion =
    JSON.parse(
        datosGuardados
    );


function formatearFecha(fecha) {

    if (!fecha) {
        return "";
    }

    const partes =
        fecha.split("-");

    if (partes.length !== 3) {
        return fecha;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;

}


document.getElementById(
    "fecha"
).textContent =
    formatearFecha(
        produccion.fecha
    );


document.getElementById(
    "numeroPartida"
).textContent =
    produccion.numero_partida || "";


document.getElementById(
    "tipoProceso"
).textContent =
    produccion.tipo_proceso || "";


document.getElementById(
    "pesoBruto"
).textContent =
    Number(
        produccion.peso_bruto || 0
    ).toFixed(2);


document.getElementById(
    "quintales"
).textContent =
    Number(
        produccion.quintales || 0
    ).toFixed(2);


document.getElementById(
    "pesoNeto"
).textContent =
    Number(
        produccion.peso_neto || 0
    ).toFixed(2);


// ========================================
// REGRESAR
// ========================================

document
    .getElementById(
        "btnRegresar"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "produccion.html";

        }
    );


// ========================================
// IMPRIMIR
// ========================================

document
    .getElementById(
        "btnImprimir"
    )
    .addEventListener(
        "click",
        () => {

            window.print();

        }
    );


// ========================================
// IMPRESIÓN AUTOMÁTICA
// ========================================

const parametros =
    new URLSearchParams(
        window.location.search
    );


if (
    parametros.get("imprimir") === "1"
) {

    setTimeout(
        () => {

            window.print();

        },
        300
    );

}