const API_URL =
    "/api/bodega/reporte/total";


const token =
    localStorage.getItem("token");


if (!token) {

    window.location.href =
        "login.html";

}


const tabla =
    document.getElementById(
        "tablaReporte"
    );


function numero(valor) {

    return Number(
        valor || 0
    ).toFixed(2);

}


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


async function cargarReporte() {

    try {

        const response =
            await fetch(
                API_URL,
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
                "Error al obtener reporte"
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
                        colspan="17"
                        style="text-align:center;"
                    >
                        No existen registros de Bodega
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
                                    item.fecha_registro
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
                                    item.peso_entrada_produccion
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.peso_esperado_bodega
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.peso_recibido_bodega
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.merma
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.quintales
                                )}
                            </td>

                            <td>
                                ${item.numero_sacos || 0}
                            </td>

                            <td>
                                ${numero(
                                    item.saldo_anterior
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.saldo_utilizado
                                )}
                            </td>

                            <td>
                                ${numero(
                                    item.saldo_generado
                                )}
                            </td>

                            <td>
                                ${item.numero_lote || ""}
                            </td>

                            <td>
                                ${item.numero_bodega || ""}
                            </td>

                            <td>
                                ${numero(
                                    item.humedad
                                )}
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
            "totalPartidas"
        ).textContent =
            resultado.totales.partidas;


        document.getElementById(
            "totalSacos"
        ).textContent =
            resultado.totales.sacos;


        document.getElementById(
            "totalEntrada"
        ).textContent =
            numero(
                resultado.totales.pesoEntrada
            );


        document.getElementById(
            "totalEsperado"
        ).textContent =
            numero(
                resultado.totales.pesoEsperado
            );


        document.getElementById(
            "totalRecibido"
        ).textContent =
            numero(
                resultado.totales.pesoRecibido
            );


        document.getElementById(
            "totalMerma"
        ).textContent =
            numero(
                resultado.totales.merma
            );


        document.getElementById(
            "totalQuintales"
        ).textContent =
            numero(
                resultado.totales.quintales
            );


    } catch (error) {

        console.error(
            "Error reporte total de Bodega:",
            error
        );

    }

}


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


document
    .getElementById(
        "btnRegresar"
    )
    .addEventListener(
        "click",
        () => {

            window.location.href =
                "bodega.html";

        }
    );


cargarReporte();