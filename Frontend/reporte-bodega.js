const API_URL =
    "/api/bodega";

const token =
    localStorage.getItem("token");


// ========================================
// VERIFICAR SESIÓN
// ========================================

if (!token) {

    window.location.href =
        "login.html";

}


// ========================================
// ELEMENTOS
// ========================================

const fechaReporte =
    document.getElementById(
        "fechaReporte"
    );

const tablaReporte =
    document.getElementById(
        "tablaReporte"
    );


// ========================================
// FECHA ACTUAL
// ========================================

const ahora =
    new Date();


const hoy =
    ahora.getFullYear() +
    "-" +
    String(
        ahora.getMonth() + 1
    ).padStart(2, "0") +
    "-" +
    String(
        ahora.getDate()
    ).padStart(2, "0");


fechaReporte.value =
    hoy;


// ========================================
// FORMATEAR NÚMERO
// ========================================

function numero(valor) {

    return Number(
        valor || 0
    ).toFixed(2);

}


// ========================================
// FORMATEAR FECHA
// ========================================

function formatearFecha(valor) {

    if (!valor) {
        return "";
    }

    const fecha =
        new Date(valor);

    return fecha.toLocaleDateString(
        "es-GT"
    );

}


// ========================================
// GENERAR REPORTE
// ========================================

async function generarReporte() {

    try {

        const fecha =
            fechaReporte.value;


        if (!fecha) {

            alert(
                "Seleccione una fecha"
            );

            return;

        }


        const response =
            await fetch(
                `${API_URL}/reporte/diario?fecha=${fecha}`,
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
                "No se pudo generar el reporte"
            );

            return;

        }


        mostrarReporte(
            resultado
        );


    } catch (error) {

        console.error(
            "Error al generar reporte de Bodega:",
            error
        );

        alert(
            "No se pudo generar el reporte"
        );

    }

}


// ========================================
// MOSTRAR REPORTE
// ========================================

function mostrarReporte(resultado) {

    const datos =
        resultado.datos || [];

    const totales =
        resultado.totales || {};


    tablaReporte.innerHTML =
        "";


    document.getElementById(
    "tituloReporte"
).textContent =
    `Bodega - ${formatearFechaLocal(resultado.fecha)}`;


    function formatearFechaLocal(fecha) {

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


    // ========================================
    // SIN REGISTROS
    // ========================================

    if (
        datos.length === 0
    ) {

        tablaReporte.innerHTML = `

            <tr>

                <td
                    colspan="17"
                    style="text-align:center;"
                >
                    No hay registros de Bodega
                    para esta fecha.
                </td>

            </tr>

        `;

    }


    // ========================================
    // REGISTROS
    // ========================================

    datos.forEach(
        item => {

            const pesado =
                item.peso_recibido_bodega !== null &&
                item.peso_recibido_bodega !== undefined;


            tablaReporte.innerHTML += `

                <tr>

                    <td>
                        ${
                            formatearFecha(
                                item.fecha_registro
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
                            item.nombre_partida || ""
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
                                item.peso_entrada_produccion
                            )
                        } lb
                    </td>


                    <td>
                        ${
                            numero(
                                item.peso_esperado_bodega
                            )
                        } lb
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.peso_recibido_bodega
                                  ) + " lb"

                                : "Pendiente"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.merma
                                  ) + " lb"

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.quintales
                                  )

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? item.numero_sacos

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.saldo_anterior
                                  ) + " lb"

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.saldo_utilizado
                                  ) + " lb"

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            pesado
                                ? numero(
                                    item.saldo_generado
                                  ) + " lb"

                                : "-"
                        }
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
                            item.humedad !== null &&
                            item.humedad !== undefined

                                ? numero(
                                    item.humedad
                                  ) + "%"

                                : "-"
                        }
                    </td>


                    <td>
                        ${
                            item.estado_partida || ""
                        }
                    </td>

                </tr>

            `;

        }
    );


    // ========================================
    // TOTALES
    // ========================================

    document.getElementById(
        "totalPartidas"
    ).textContent =
        totales.partidas || 0;


    document.getElementById(
        "totalSacos"
    ).textContent =
        totales.sacos || 0;


    document.getElementById(
        "totalPesoEntrada"
    ).textContent =
        numero(
            totales.peso_entrada_produccion
        );


    document.getElementById(
        "totalPesoEsperado"
    ).textContent =
        numero(
            totales.peso_esperado_bodega
        );


    document.getElementById(
        "totalPesoRecibido"
    ).textContent =
        numero(
            totales.peso_recibido_bodega
        );


    document.getElementById(
        "totalMerma"
    ).textContent =
        numero(
            totales.merma
        );

}


// ========================================
// EVENTOS
// ========================================

document
    .getElementById(
        "btnGenerar"
    )
    .addEventListener(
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
// CARGAR SALDO ACTUAL POR PROCESO
// ========================================

async function cargarStock() {

    try {

        const response =
            await fetch(
                `${API_URL}/stock`,
                {
                    headers: {
                        "Authorization":
                            "Bearer " + token
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                "Error HTTP: " +
                response.status
            );

        }


        const stock =
            await response.json();


        let lavado = 0;
        let natural = 0;
        let honey = 0;


        stock.forEach(item => {

            const saldo =
                Number(
                    item.saldo_libras || 0
                );


            if (
                item.tipo_proceso ===
                "Lavado"
            ) {

                lavado =
                    saldo;

            }


            if (
                item.tipo_proceso ===
                "Natural"
            ) {

                natural =
                    saldo;

            }


            if (
                item.tipo_proceso ===
                "Honey"
            ) {

                honey =
                    saldo;

            }

        });


        document.getElementById(
            "saldoLavado"
        ).textContent =
            lavado.toFixed(2);


        document.getElementById(
            "saldoNatural"
        ).textContent =
            natural.toFixed(2);


        document.getElementById(
            "saldoHoney"
        ).textContent =
            honey.toFixed(2);


    } catch (error) {

        console.error(
            "Error al obtener stock:",
            error
        );

    }

}

// ========================================
// REGRESAR A BODEGA
// ========================================

document
    .getElementById("btnRegresar")
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "bodega.html";

        }
    );


// ========================================
// GENERAR AUTOMÁTICAMENTE
// ========================================

generarReporte();
cargarStock();

