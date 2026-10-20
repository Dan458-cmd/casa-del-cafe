const API_URL =
    "/api/produccion/reporte/general";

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
                "Error al generar reporte"
            );

            return;

        }


        tabla.innerHTML = "";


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


    } catch (error) {

        console.error(error);

    }

}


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


cargarReporte();