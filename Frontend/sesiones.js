const API_SESIONES =
    "/api/sesiones";


let sesiones = [];


// ========================================
// ESCAPAR HTML
// ========================================

function escaparHTML(valor) {

    if (
        valor === null ||
        valor === undefined
    ) {
        return "";
    }


    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// ========================================
// FORMATEAR FECHA
// ========================================

function formatearFecha(fecha) {

    if (!fecha) {
        return "—";
    }


    return new Date(
        fecha
    ).toLocaleString(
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


    const valor =
        new Date(fecha);


    const anio =
        valor.getFullYear();

    const mes =
        String(
            valor.getMonth() + 1
        ).padStart(
            2,
            "0"
        );

    const dia =
        String(
            valor.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${anio}-${mes}-${dia}`;
}


// ========================================
// CARGAR SESIONES
// ========================================

async function cargarSesiones() {

    const token =
        localStorage.getItem(
            "token"
        );


    if (!token) {

        window.location.href =
            "login.html";

        return;
    }


    try {

        const response =
            await fetch(
                API_SESIONES,
                {
                    headers: {
                        "Authorization":
                            "Bearer " +
                            token
                    }
                }
            );


        // Sesión inválida
        if (response.status === 401) {

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "usuario"
            );

            localStorage.removeItem(
                "id_sesion"
            );

            alert(
                "Su sesión no es válida o ha expirado."
            );

            window.location.href =
                "login.html";

            return;
        }


        // Usuario autenticado pero sin permiso
        if (response.status === 403) {

            alert(
                "No tiene permiso para consultar el historial de sesiones."
            );

            window.location.href =
                "index.html";

            return;
        }


        if (!response.ok) {

            throw new Error(
                "No fue posible obtener las sesiones"
            );

        }


        sesiones =
            await response.json();


        aplicarFiltros();


    } catch (error) {

        console.error(
            "Error al cargar sesiones:",
            error
        );


        document.getElementById(
            "tablaSesiones"
        ).innerHTML = `
            <tr>
                <td
                    colspan="5"
                    class="sin-registros"
                >
                    Error al cargar las sesiones.
                </td>
            </tr>
        `;

    }

}


// ========================================
// APLICAR FILTROS
// ========================================

function aplicarFiltros() {

    const usuario =
        document.getElementById(
            "filtroUsuario"
        )
        .value
        .trim()
        .toLowerCase();


    const estado =
        document.getElementById(
            "filtroEstado"
        ).value;


    const fecha =
        document.getElementById(
            "filtroFecha"
        ).value;


    const filtradas =
        sesiones.filter(
            sesion => {

                const coincideUsuario =
                    !usuario ||
                    String(
                        sesion.usuario || ""
                    )
                    .toLowerCase()
                    .includes(usuario) ||
                    String(
                        sesion.correo || ""
                    )
                    .toLowerCase()
                    .includes(usuario);


                const coincideEstado =
                    estado === "" ||
                    String(
                        Number(sesion.activa)
                    ) === estado;


                const coincideFecha =
                    !fecha ||
                    obtenerFechaLocal(
                        sesion.fecha_inicio
                    ) === fecha;


                return (
                    coincideUsuario &&
                    coincideEstado &&
                    coincideFecha
                );

            }
        );


    mostrarSesiones(
        filtradas
    );

}


// ========================================
// MOSTRAR SESIONES
// ========================================

function mostrarSesiones(datos) {

    const tbody =
        document.getElementById(
            "tablaSesiones"
        );


    document.getElementById(
        "totalRegistros"
    ).textContent =
        datos.length;


    if (
        datos.length === 0
    ) {

        tbody.innerHTML = `
            <tr>
                <td
                    colspan="5"
                    class="sin-registros"
                >
                    No se encontraron sesiones.
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        datos.map(
            sesion => {

                const activa =
                    Number(
                        sesion.activa
                    ) === 1;


                const estadoHTML =
                    activa
                    ? `
                        <span
                            class="estado estado-activa"
                        >
                            🟢 Activa
                        </span>
                    `
                    : `
                        <span
                            class="estado estado-cerrada"
                        >
                            Cerrada
                        </span>
                    `;


                return `
                    <tr>

                        <td>
                            ${escaparHTML(
                                sesion.usuario
                            )}
                        </td>

                        <td>
                            ${escaparHTML(
                                sesion.correo
                            )}
                        </td>

                        <td>
                            ${escaparHTML(
                                formatearFecha(
                                    sesion.fecha_inicio
                                )
                            )}
                        </td>

                        <td>
                            ${escaparHTML(
                                formatearFecha(
                                    sesion.fecha_fin
                                )
                            )}
                        </td>

                        <td>
                            ${estadoHTML}
                        </td>

                    </tr>
                `;

            }
        )
        .join("");

}


// ========================================
// EVENTOS DE FILTROS
// ========================================

document.getElementById(
    "filtroUsuario"
).addEventListener(
    "input",
    aplicarFiltros
);


document.getElementById(
    "filtroEstado"
).addEventListener(
    "change",
    aplicarFiltros
);


document.getElementById(
    "filtroFecha"
).addEventListener(
    "change",
    aplicarFiltros
);


// ========================================
// INICIAR
// ========================================

cargarSesiones();