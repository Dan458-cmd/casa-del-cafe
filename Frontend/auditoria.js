const API_URL =
    "/api/auditoria";

const token =
    localStorage.getItem("token");

let auditorias = [];


// ========================================
// VALIDAR SESIÓN
// ========================================

if (!token) {

    alert(
        "Debe iniciar sesión para acceder."
    );

    window.location.href =
        "login.html";

}


// ========================================
// ELEMENTOS
// ========================================

const tabla =
    document.getElementById(
        "tablaAuditoria"
    );

const totalRegistros =
    document.getElementById(
        "totalRegistros"
    );

const filtroUsuario =
    document.getElementById(
        "filtroUsuario"
    );

const filtroModulo =
    document.getElementById(
        "filtroModulo"
    );

const filtroAccion =
    document.getElementById(
        "filtroAccion"
    );

const filtroFecha =
    document.getElementById(
        "filtroFecha"
    );


// ========================================
// CARGAR AUDITORÍA
// ========================================

async function cargarAuditoria() {

    try {

        const response =
            await fetch(
                API_URL,
                {
                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    }
                }
            );


        if (response.status === 401) {

    alert(
        "Su sesión no es válida o ha expirado."
    );

    window.location.href =
        "login.html";

    return;
}


if (response.status === 403) {

    alert(
        "No tiene permiso para consultar el historial de auditoría."
    );

    window.location.href =
        "index.html";

    return;
}


        if (!response.ok) {

            throw new Error(
                "No se pudo obtener la auditoría"
            );

        }


        auditorias =
            await response.json();


        mostrarAuditoria(
            auditorias
        );


    } catch (error) {

        console.error(
            "Error:",
            error
        );

        tabla.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="mensaje-tabla"
                >
                    Error al cargar el historial.
                </td>
            </tr>
        `;

    }

}


// ========================================
// MOSTRAR AUDITORÍA
// ========================================

function mostrarAuditoria(datos) {

    tabla.innerHTML = "";

    totalRegistros.textContent =
        datos.length;


    if (datos.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="mensaje-tabla"
                >
                    No se encontraron registros.
                </td>
            </tr>
        `;

        return;
    }


    datos.forEach(
        registro => {

            const fila =
                document.createElement(
                    "tr"
                );


            fila.innerHTML = `
                <td>
                    ${formatearFecha(registro.fecha)}
                </td>

                <td>
                    ${escaparHTML(registro.usuario || "Sin usuario")}
                </td>

                <td>
                    ${escaparHTML(registro.correo || "-")}
                </td>

                <td>
                    ${escaparHTML(registro.modulo)}
                </td>

                <td>
                    ${escaparHTML(registro.accion)}
                </td>

                <td>
                    ${escaparHTML(registro.descripcion || "")}
                </td>
            `;


            tabla.appendChild(
                fila
            );

        }
    );

}


// ========================================
// FILTRAR
// ========================================

function aplicarFiltros() {

    const usuario =
        filtroUsuario.value
            .trim()
            .toLowerCase();

    const modulo =
        filtroModulo.value;

    const accion =
        filtroAccion.value
            .trim()
            .toLowerCase();

    const fecha =
        filtroFecha.value;


    const filtrados =
        auditorias.filter(
            registro => {

                const coincideUsuario =
                    !usuario ||
                    (
                        registro.usuario || ""
                    )
                        .toLowerCase()
                        .includes(usuario);


                const coincideModulo =
                    !modulo ||
                    registro.modulo === modulo;


                const coincideAccion =
                    !accion ||
                    (
                        registro.accion || ""
                    )
                        .toLowerCase()
                        .includes(accion);


                const fechaRegistro =
                    obtenerFechaLocal(
                        registro.fecha
                    );


                const coincideFecha =
                    !fecha ||
                    fechaRegistro === fecha;


                return (
                    coincideUsuario &&
                    coincideModulo &&
                    coincideAccion &&
                    coincideFecha
                );

            }
        );


    mostrarAuditoria(
        filtrados
    );

}


// ========================================
// FORMATEAR FECHA
// ========================================

function formatearFecha(fecha) {

    if (!fecha) {
        return "-";
    }

    return new Date(fecha)
        .toLocaleString(
            "es-GT"
        );

}


// ========================================
// OBTENER FECHA YYYY-MM-DD
// ========================================

function obtenerFechaLocal(fecha) {

    if (!fecha) {
        return "";
    }

    const date =
        new Date(fecha);

    const anio =
        date.getFullYear();

    const mes =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            date.getDate()
        ).padStart(2, "0");


    return `${anio}-${mes}-${dia}`;

}


// ========================================
// EVITAR HTML INYECTADO
// ========================================

function escaparHTML(valor) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        String(valor);

    return div.innerHTML;

}


// ========================================
// EVENTOS DE FILTROS
// ========================================

filtroUsuario.addEventListener(
    "input",
    aplicarFiltros
);

filtroModulo.addEventListener(
    "change",
    aplicarFiltros
);

filtroAccion.addEventListener(
    "input",
    aplicarFiltros
);

filtroFecha.addEventListener(
    "change",
    aplicarFiltros
);


// ========================================
// INICIAR
// ========================================

cargarAuditoria();