const API_URL =
    "/api/produccion/reporte/diario";


const token =
    localStorage.getItem("token");


if (!token) {

    window.location.href =
        "login.html";

}


const fechaReporte =
    document.getElementById(
        "fechaReporte"
    );


const btnGenerar =
    document.getElementById(
        "btnGenerar"
    );


const btnImprimir =
    document.getElementById(
        "btnImprimir"
    );


const contenedorReporte =
    document.getElementById(
        "contenedorReporte"
    );


const tabla =
    document.getElementById(
        "tablaReporte"
    );


// ========================================
// FORMATEAR NÚMEROS
// ========================================

function numero(valor) {

    return Number(
        valor || 0
    ).toFixed(2);

}


// ========================================
// FORMATEAR FECHA
// ========================================

function formatearFecha(fecha) {

    if (!fecha) {

        return "";

    }


    return String(fecha)
        .substring(0, 10)
        .split("-")
        .reverse()
        .join("/");

}


// ========================================
// GENERAR REPORTE
// ========================================

btnGenerar.addEventListener(
    "click",

    async () => {

        const fecha =
            fechaReporte.value;


        if (!fecha) {

            alert(
                "Seleccione una fecha"
            );

            return;

        }


        try {

            const response =
                await fetch(
                    `${API_URL}?fecha=${fecha}`,
                    {

                        headers: {

                            "Authorization":
                                "Bearer " + token

                        }

                    }
                );


            const resultado =
                await response.json();


            if (!response.ok) {

                alert(
                    resultado.mensaje ||
                    "Error al generar el reporte"
                );

                return;

            }


            tabla.innerHTML = "";


            if (
                !resultado.datos ||
                resultado.datos.length === 0
            ) {

                tabla.innerHTML = `

                    <tr>

                        <td
                            colspan="8"
                            style="text-align:center;"
                        >
                            No hay producción registrada
                            para esta fecha.
                        </td>

                    </tr>

                `;

            } else {

                resultado.datos.forEach(
                    item => {

                        tabla.innerHTML += `

                            <tr>

                                <td>
                                    ${formatearFecha(
                                        item.fecha
                                    )}
                                </td>

                                <td>
                                    ${item.numero_partida || ""}
                                </td>

                                <td>
                                    ${item.cliente || ""}
                                </td>

                                <td>
                                    ${item.tipo_proceso || ""}
                                </td>

                                <td>
                                    ${numero(
                                        item.peso_bruto
                                    )} lb
                                </td>

                                <td>
                                    ${numero(
                                        item.quintales
                                    )}
                                </td>

                                <td>
                                    ${numero(
                                        item.peso_neto
                                    )} lb
                                </td>

                                <td>
                                    ${item.estado || ""}
                                </td>

                            </tr>

                        `;

                    }
                );

            }


            document.getElementById(
                "tituloFecha"
            ).textContent =
                "Producción del " +
                formatearFecha(fecha);


            document.getElementById(
                "totalRegistros"
            ).textContent =
                resultado.totales.registros;


            document.getElementById(
                "totalPesoBruto"
            ).textContent =
                numero(
                    resultado.totales.peso_bruto
                );


            document.getElementById(
                "totalQuintales"
            ).textContent =
                numero(
                    resultado.totales.quintales
                );


            document.getElementById(
                "totalPesoNeto"
            ).textContent =
                numero(
                    resultado.totales.peso_neto
                );


            contenedorReporte.style.display =
                "block";


            btnImprimir.disabled =
                false;


        } catch (error) {

            console.error(
                "Error al generar reporte diario:",
                error
            );


            alert(
                "No se pudo conectar con el servidor"
            );

        }

    }
);


// ========================================
// IMPRIMIR
// ========================================

btnImprimir.addEventListener(
    "click",

    () => {

        window.print();

    }
);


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
                "historial.html";

        }
    );