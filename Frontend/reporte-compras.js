const API_URL =
    "/api/compras";

const token =
    localStorage.getItem("token");


// ========================================
// Verificar sesión
// ========================================

if (!token) {

    window.location.href =
        "login.html";

}


// ========================================
// Elementos
// ========================================

const fechaReporte =
    document.getElementById(
        "fechaReporte"
    );

const tablaReporte =
    document.getElementById(
        "tablaReporte"
    );

const btnGenerar =
    document.getElementById(
        "btnGenerar"
    );

const btnImprimir =
    document.getElementById(
        "btnImprimir"
    );


// ========================================
// Fecha actual
// ========================================

function obtenerFechaActual() {

    const fecha = new Date();

    const anio =
        fecha.getFullYear();

    const mes =
        String(
            fecha.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            fecha.getDate()
        ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}


fechaReporte.value =
    obtenerFechaActual();


// ========================================
// Generar reporte
// ========================================

async function generarReporte() {

    try {

        const fecha =
            fechaReporte.value;


        if (!fecha) {

            alert(
                "Seleccione una fecha."
            );

            return;
        }


        const response =
            await fetch(
                `${API_URL}/reporte/diario?fecha=${fecha}`,
                {

                    method: "GET",

                    headers: {

                        "Authorization":
                            "Bearer " + token

                    }

                }
            );


        const resultado =
            await response.json();


        console.log(
            "Respuesta reporte diario:",
            resultado
        );


        if (!response.ok) {

            throw new Error(
                resultado.mensaje ||
                "No se pudo generar el reporte."
            );

        }


        mostrarReporte(
            resultado
        );


    } catch (error) {

        console.error(
            "Error al generar reporte:",
            error
        );


        alert(
            error.message ||
            "No se pudo generar el reporte."
        );

    }

}


// ========================================
// Mostrar reporte
// ========================================

function mostrarReporte(resultado) {

    console.log(
        "RESULTADO DEL REPORTE:",
        resultado
    );


    const datos =
        Array.isArray(resultado.datos)
            ? resultado.datos
            : [];


    const totales =
        resultado.totales || {};


    // Limpiar tabla
    tablaReporte.innerHTML =
        "";


    // ========================================
    // Título
    // ========================================

    const titulo =
        document.getElementById(
            "tituloReporte"
        );


    if (titulo) {

        titulo.textContent =
            `Compras realizadas el ${formatearFecha(
                resultado.fecha
            )}`;

    }


    // ========================================
    // Sin registros
    // ========================================

    if (datos.length === 0) {

        tablaReporte.innerHTML = `

            <tr>

                <td colspan="10">

                    No hay compras registradas
                    para esta fecha.

                </td>

            </tr>

        `;

    }

    else {

        // ========================================
        // Mostrar compras
        // ========================================

        datos.forEach(item => {

            const fila =
                document.createElement(
                    "tr"
                );


            fila.innerHTML = `

                <td>
                    ${item.numero_partida || ""}
                </td>

                <td>
                    ${item.cliente || ""}
                </td>

                <td>
                    ${Number(
                        item.peso_bruto || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${Number(
                        item.quintales || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${Number(
                        item.tara || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${Number(
                        item.peso_neto || 0
                    ).toFixed(2)}
                </td>

                <td>
                    Q${Number(
                        item.precio || 0
                    ).toFixed(2)}
                </td>

                <td>
                    Q${Number(
                        item.total || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${item.tipo_pago || ""}
                </td>

                <td>
                    ${item.estado || ""}
                </td>

            `;


            tablaReporte.appendChild(
                fila
            );

        });

    }


    // ========================================
    // Totales
    // ========================================

    actualizarTotales(
        totales
    );

}


// ========================================
// Actualizar resumen
// ========================================

function actualizarTotales(
    totales
) {

    const totalCompras =
        document.getElementById(
            "totalCompras"
        );

    const totalQuintales =
        document.getElementById(
            "totalQuintales"
        );

    const totalPesoBruto =
        document.getElementById(
            "totalPesoBruto"
        );

    const totalTara =
        document.getElementById(
            "totalTara"
        );

    const totalPesoNeto =
        document.getElementById(
            "totalPesoNeto"
        );

    const totalDinero =
        document.getElementById(
            "totalDinero"
        );


    // ========================================
    // Cantidad de compras
    // ========================================

    if (totalCompras) {

        totalCompras.textContent =
            Number(
                totales.compras || 0
            );

    }


    // ========================================
    // Quintales
    // ========================================

    if (totalQuintales) {

        totalQuintales.textContent =
            Number(
                totales.quintales || 0
            ).toFixed(2);

    }


    // ========================================
    // Peso bruto
    // ========================================

    if (totalPesoBruto) {

        totalPesoBruto.textContent =
            Number(
                totales.peso_bruto || 0
            ).toFixed(2) +
            " lb";

    }


    // ========================================
    // Tara
    // ========================================

    if (totalTara) {

        totalTara.textContent =
            Number(
                totales.tara || 0
            ).toFixed(2) +
            " lb";

    }


    // ========================================
    // Peso neto
    // ========================================

    if (totalPesoNeto) {

        totalPesoNeto.textContent =
            Number(
                totales.peso_neto || 0
            ).toFixed(2) +
            " lb";

    }


    // ========================================
    // Total comprado
    // ========================================

    if (totalDinero) {

        totalDinero.textContent =
            "Q" +
            Number(
                totales.total || 0
            ).toFixed(2);

    }

}


// ========================================
// Formatear fecha
// ========================================

function formatearFecha(
    fecha
) {

    if (!fecha) {
        return "";
    }


    const fechaTexto =
        String(fecha)
            .split("T")[0];


    const partes =
        fechaTexto.split("-");


    if (partes.length !== 3) {

        return fechaTexto;

    }


    return (
        partes[2] +
        "/" +
        partes[1] +
        "/" +
        partes[0]
    );

}


// ========================================
// Generar reporte
// ========================================

if (btnGenerar) {

    btnGenerar.addEventListener(
        "click",
        generarReporte
    );

}


// ========================================
// Imprimir
// ========================================

if (btnImprimir) {

    btnImprimir.addEventListener(
        "click",
        () => {

            window.print();

        }
    );

}


// ========================================
// Cambiar fecha
// ========================================

if (fechaReporte) {

    fechaReporte.addEventListener(
        "change",
        generarReporte
    );

}


// ========================================
// Generar automáticamente al abrir
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    generarReporte
);

// ========================================
// Volver al formulario de compras
// ========================================

const btnVolverCompras =
    document.getElementById(
        "btnVolverCompras"
    );


if (btnVolverCompras) {

    btnVolverCompras.addEventListener(
        "click",
        () => {

            window.location.href =
                "compras.html";

        }
    );

}

