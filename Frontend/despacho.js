const API_URL =
    "/api/despachos";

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
// NAVEGACIÓN SEGÚN ROL
// ========================================

const usuarioSesion =
    JSON.parse(
        localStorage.getItem("usuario") ||
        "null"
    );

const adminNav =
    document.getElementById(
        "adminNav"
    );

if (adminNav) {

    const esAdministrador =
        usuarioSesion &&
        Array.isArray(
            usuarioSesion.roles
        ) &&
        usuarioSesion.roles.includes(
            "Administrador"
        );

    if (!esAdministrador) {

        adminNav.style.display =
            "none";

    }

}

// ========================================
// Tabla
// ========================================

const tabla =
    document.getElementById(
        "tablaDespachos"
    );


// ========================================
// Cargar despachos
// ========================================

async function cargarDespachos() {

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


        console.log(
            "Status:",
            response.status
        );


        if (!response.ok) {

            throw new Error(
                "Error HTTP: " +
                response.status
            );

        }


        const despachos =
            await response.json();


        console.log(
            "Despachos recibidos:",
            despachos
        );


        tabla.innerHTML = "";


        // ========================================
        // Si no hay despachos
        // ========================================

        if (despachos.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="11">
                        No hay despachos registrados
                    </td>
                </tr>
            `;

            return;

        }


        // ========================================
        // Mostrar despachos
        // ========================================

        despachos.forEach(item => {

            tabla.innerHTML += `

    <tr>

        <td>
            ${item.id}
        </td>

        <td>
    ${formatearFecha(item.fecha)}
</td>

        <td>
            ${item.numero_partida || ""}
        </td>

        <td>
            ${item.tipo_proceso || ""}
        </td>

        <td>
            ${
                item.peso_recibido_bodega !== null
                    ? Number(
                        item.peso_recibido_bodega
                      ).toFixed(2) + " lb"
                    : "-"
            }
        </td>

        <td>
            ${item.numero_sacos ?? 0}
        </td>

        <td>
            ${
                item.peso_despachado !== null
                    ? Number(
                        item.peso_despachado
                      ).toFixed(2) + " lb"
                    : "-"
            }
        </td>

        <td>
            ${item.numero_lote || ""}
        </td>

        <td>
            ${item.numero_bodega || ""}
        </td>

        <td>
            ${item.direccion || ""}
        </td>

        <td>
            ${item.estado || ""}
        </td>

    </tr>

`;

        });


    } catch (error) {

        console.error(
            "Error al cargar despachos:",
            error
        );

    }

}


// ========================================
// Ejecutar al cargar la página
// ========================================

cargarDespachos();

// ========================================
// Abrir reporte diario de Despachos
// ========================================

document
    .getElementById("btnReporteDespachos")
    .addEventListener("click", () => {

        window.open(
            "reporte-despachos.html",
            "_blank"
        );

    });

    // ========================================
// BUSCADOR DE DESPACHOS
// ========================================

const inputBuscarDespacho =
    document.getElementById(
        "buscarDespacho"
    );

const btnLimpiarBusquedaDespacho =
    document.getElementById(
        "btnLimpiarBusquedaDespacho"
    );


if (inputBuscarDespacho) {

    inputBuscarDespacho.addEventListener(
        "input",
        function () {

            const busqueda =
                this.value
                    .trim()
                    .toLowerCase();

            const filas =
                document.querySelectorAll(
                    "#tablaDespachos tr"
                );


            filas.forEach(fila => {

                /*
                    Según tu tabla:

                    0 = ID
                    1 = Fecha
                    2 = Partida
                    3 = Proceso
                    4 = Peso recibido
                    5 = Sacos
                    6 = Peso despachado
                    7 = Lote
                    8 = Bodega
                    9 = Dirección
                    10 = Estado
                */

                const partida =
                    fila.cells[2]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";

                const proceso =
                    fila.cells[3]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";

                const lote =
                    fila.cells[7]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";

                const bodega =
                    fila.cells[8]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";

                const direccion =
                    fila.cells[9]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";


                const coincide =
                    partida.includes(busqueda) ||
                    proceso.includes(busqueda) ||
                    lote.includes(busqueda) ||
                    bodega.includes(busqueda) ||
                    direccion.includes(busqueda);


                fila.style.display =
                    coincide ? "" : "none";

            });

        }
    );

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
// LIMPIAR BÚSQUEDA
// ========================================

if (btnLimpiarBusquedaDespacho) {

    btnLimpiarBusquedaDespacho.addEventListener(
        "click",
        function () {

            if (!inputBuscarDespacho) {
                return;
            }

            inputBuscarDespacho.value = "";

            const filas =
                document.querySelectorAll(
                    "#tablaDespachos tr"
                );

            filas.forEach(fila => {

                fila.style.display = "";

            });

            inputBuscarDespacho.focus();

        }
    );

}