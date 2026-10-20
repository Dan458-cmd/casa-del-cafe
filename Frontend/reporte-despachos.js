const API_URL =
    "/api/despachos/reporte/diario";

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
        "btnGenerarReporte"
    );

const tabla =
    document.getElementById(
        "tablaReporte"
    );

const resumen =
    document.getElementById(
        "resumen"
    );


// ========================================
// FECHA ACTUAL POR DEFECTO
// ========================================

const hoy =
    new Date();

const fechaLocal =
    [
        hoy.getFullYear(),
        String(
            hoy.getMonth() + 1
        ).padStart(2, "0"),
        String(
            hoy.getDate()
        ).padStart(2, "0")
    ].join("-");


fechaReporte.value =
    fechaLocal;


// ========================================
// FORMATEAR NUMERO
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

    const soloFecha =
        String(fecha).split("T")[0];

    const partes =
        soloFecha.split("-");

    if (partes.length !== 3) {
        return fecha;
    }

    const [anio, mes, dia] =
        partes;

    return `${dia}/${mes}/${anio}`;
}


// ========================================
// GENERAR REPORTE
// ========================================

async function generarReporte() {

    const fecha =
        fechaReporte.value;


    if (!fecha) {

        alert(
            "Seleccione una fecha."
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


        const contentType =
            response.headers.get(
                "content-type"
            );


        let resultado;


        if (
            contentType &&
            contentType.includes(
                "application/json"
            )
        ) {

            resultado =
                await response.json();

        } else {

            const texto =
                await response.text();

            throw new Error(
                `Error HTTP ${response.status}: ${texto}`
            );

        }


        if (!response.ok) {

            alert(
                resultado.mensaje ||
                "No se pudo generar el reporte."
            );

            return;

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
            "No se pudo obtener el reporte diario."
        );

    }

}


// ========================================
// MOSTRAR REPORTE
// ========================================

function mostrarReporte(
    resultado
) {

    tabla.innerHTML = "";


    const datos =
        resultado.datos || [];


    const totales =
        resultado.totales || {};


    // ========================================
    // RESUMEN
    // ========================================

    resumen.innerHTML = `

        <h3>
            Resumen del día
        </h3>

        <p>
            <strong>
                Fecha:
            </strong>

            ${formatearFecha(resultado.fecha)}
        </p>

        <p>
            <strong>
                Despachos:
            </strong>

            ${totales.despachos || 0}
        </p>

        <p>
            <strong>
                Total sacos:
            </strong>

            ${totales.sacos || 0}
        </p>

        <p>
            <strong>
                Peso recibido en Bodega:
            </strong>

            ${
                numero(
                    totales.peso_recibido_bodega
                )
            } lb
        </p>

        <p>
            <strong>
                Peso despachado:
            </strong>

            ${
                numero(
                    totales.peso_despachado
                )
            } lb
        </p>

    `;


    // ========================================
    // SIN RESULTADOS
    // ========================================

    if (
        datos.length === 0
    ) {

        tabla.innerHTML = `

            <tr>

                <td
                    colspan="10"
                    style="text-align:center;"
                >
                    No hay despachos
                    registrados para esta fecha.
                </td>

            </tr>

        `;

        return;

    }


    // ========================================
    // FILAS
    // ========================================

    datos.forEach(
        item => {

            tabla.innerHTML += `

                <tr>

                    <td>
                        ${
                            formatearFecha(
            item.fecha
        )
                        }
                    </td>

                    <td>
                        ${
                            item.numero_partida || ""
                        }
                    </td>

                    <td>
                        ${
                            item.tipo_proceso || ""
                        }
                    </td>

                    <td>
                        ${
                            numero(
                                item.peso_recibido_bodega
                            )
                        } lb
                    </td>

                    <td>
                        ${
                            item.numero_sacos ?? 0
                        }
                    </td>

                    <td>
                        ${
                            numero(
                                item.peso_despachado
                            )
                        } lb
                    </td>

                    <td>
                        ${
                            item.numero_lote || ""
                        }
                    </td>

                    <td>
                        ${
                            item.numero_bodega || ""
                        }
                    </td>

                    <td>
                        ${
                            item.direccion || ""
                        }
                    </td>

                    <td>
                        ${
                            item.estado || ""
                        }
                    </td>

                </tr>

            `;

        }
    );

}


// ========================================
// EVENTOS
// ========================================

btnGenerar.addEventListener(
    "click",
    generarReporte
);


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
// VOLVER A DESPACHOS
// ========================================

const btnVolverDespachos =
    document.getElementById(
        "btnVolverDespachos"
    );

if (btnVolverDespachos) {

    btnVolverDespachos.addEventListener(
        "click",
        () => {

            window.location.href =
                "despacho.html";

        }
    );

}


// ========================================
// CARGAR REPORTE DE HOY
// ========================================

generarReporte();