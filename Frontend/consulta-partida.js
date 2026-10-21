// ========================================
// CONFIGURACIÓN
// ========================================

const HOST_API =
    window.location.hostname;

const API_BODEGA =
    "/api/bodega/partida";

const API_CONCILIACIONES =
    "/api/conciliaciones-bodega";

const token =
    localStorage.getItem("token");


const parametros =
    new URLSearchParams(
        window.location.search
    );


const numeroPartida =
    parametros.get("partida");


// ========================================
// PARTIDA ACTUAL
// ========================================

let partidaActual = null;


// ========================================
// FORMATEAR NÚMERO
// ========================================

function numero(valor) {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {

        return "-";
    }

    return Number(valor).toFixed(2);
}


// ========================================
// MOSTRAR ERROR
// ========================================

function mostrarError(mensaje) {

    document
        .getElementById("cargando")
        .classList.add("oculto");


    const error =
        document.getElementById("error");


    error.textContent =
        mensaje;


    error.classList.remove("oculto");
}


// ========================================
// CARGAR PARTIDA
// ========================================

async function cargarPartida() {

    if (!numeroPartida) {

        mostrarError(
            "No se indicó un número de partida."
        );

        return;
    }


    if (!token) {

    const destino =
        window.location.pathname +
        window.location.search;

    window.location.replace(
        "login.html?redirect=" +
        encodeURIComponent(destino)
    );

    return;
}


    try {

        const response =
            await fetch(
                `${API_BODEGA}/${encodeURIComponent(
                    numeroPartida
                )}`,
                {
                    headers: {
                        "Authorization":
                            "Bearer " + token
                    }
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

    if (response.status === 401) {

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        localStorage.removeItem("id_sesion");

        const destino =
            window.location.pathname +
            window.location.search;

        window.location.replace(
            "login.html?redirect=" +
            encodeURIComponent(destino)
        );

        return;
    }

    mostrarError(
        data.mensaje ||
        "No se pudo consultar la partida."
    );

    return;
}


        partidaActual = data;


        mostrarPartida(data);


        await cargarHistorial();


    } catch (error) {

        console.error(
            "Error al consultar partida:",
            error
        );


        mostrarError(
            "No fue posible conectar con el sistema."
        );
    }
}


// ========================================
// MOSTRAR DATOS
// ========================================

function mostrarPartida(data) {

    document
        .getElementById("cargando")
        .classList.add("oculto");


    document
        .getElementById("fichaPartida")
        .classList.remove("oculto");


    document.getElementById(
        "numeroPartida"
    ).textContent =
        data.numero_partida || "-";


    document.getElementById(
        "estadoPartida"
    ).textContent =
        data.estado_partida || "-";


    document.getElementById(
        "cliente"
    ).textContent =
        data.nombre_partida || "-";


    document.getElementById(
        "proceso"
    ).textContent =
        data.tipo_proceso || "-";


    document.getElementById(
        "lote"
    ).textContent =
        data.numero_lote || "-";


    document.getElementById(
        "bodega"
    ).textContent =
        data.numero_bodega || "-";


    document.getElementById(
        "pesoRecibido"
    ).textContent =
        numero(
            data.peso_recibido_bodega
        ) + " lb";


    document.getElementById(
        "sacos"
    ).textContent =
        data.numero_sacos ?? "-";


    document.getElementById(
        "quintales"
    ).textContent =
        numero(data.quintales);


    document.getElementById(
        "humedad"
    ).textContent =
        data.humedad !== null &&
        data.humedad !== undefined

            ? numero(data.humedad) + "%"

            : "-";


    document.getElementById(
        "merma"
    ).textContent =
        numero(data.merma) + " lb";


    document.getElementById(
        "saldo"
    ).textContent =
        numero(
            data.saldo_generado
        ) + " lb";
}


// ========================================
// ABRIR / CERRAR CONCILIACIÓN
// ========================================

document
    .getElementById("btnConciliacion")
    .addEventListener(
        "click",
        () => {

            if (!partidaActual) {
                return;
            }


            const seccion =
                document.getElementById(
                    "seccionConciliacion"
                );


            const estaOculta =
                seccion.classList.contains(
                    "oculto"
                );


            if (estaOculta) {

                document.getElementById(
                    "sacosSistema"
                ).textContent =
                    partidaActual.numero_sacos ??
                    "-";


                document.getElementById(
                    "pesoSistema"
                ).textContent =
                    numero(
                        partidaActual
                            .peso_recibido_bodega
                    ) + " lb";


                seccion.classList.remove(
                    "oculto"
                );


                document.getElementById(
                    "btnConciliacion"
                ).textContent =
                    "✖ Cerrar conciliación";


                seccion.scrollIntoView({
                    behavior: "smooth"
                });

            } else {

                seccion.classList.add(
                    "oculto"
                );


                document.getElementById(
                    "btnConciliacion"
                ).textContent =
                    "⚖️ Realizar conciliación física";
            }
        }
    );


// ========================================
// GUARDAR CONCILIACIÓN
// ========================================

document
    .getElementById(
        "btnGuardarConciliacion"
    )
    .addEventListener(
        "click",
        guardarConciliacion
    );


async function guardarConciliacion() {

    if (!partidaActual) {
        return;
    }


    const sacosFisicos =
        Number(
            document.getElementById(
                "sacosFisicos"
            ).value
        );


    const pesoFisico =
        Number(
            document.getElementById(
                "pesoFisico"
            ).value
        );


    const observacion =
        document.getElementById(
            "observacion"
        ).value.trim();


    // ========================================
    // VALIDACIONES
    // ========================================

    if (
        !Number.isInteger(
            sacosFisicos
        ) ||
        sacosFisicos < 0
    ) {

        mostrarResultado(
            "ERROR",
            "Ingrese una cantidad válida de sacos."
        );

        return;
    }


    if (
        !Number.isFinite(
            pesoFisico
        ) ||
        pesoFisico < 0
    ) {

        mostrarResultado(
            "ERROR",
            "Ingrese un peso físico válido."
        );

        return;
    }


    const boton =
        document.getElementById(
            "btnGuardarConciliacion"
        );


    boton.disabled = true;

    boton.textContent =
        "Guardando...";


    try {

        const response =
            await fetch(
                API_CONCILIACIONES,
                {
                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            "Bearer " + token
                    },

                    body: JSON.stringify({

                        id_bodega:
                            partidaActual.id,

                        sacos_fisicos:
                            sacosFisicos,

                        peso_fisico:
                            pesoFisico,

                        observacion:
                            observacion || null
                    })
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            mostrarResultado(
                "ERROR",
                data.mensaje ||
                "No fue posible registrar la conciliación."
            );

            return;
        }


        const conciliacion =
            data.conciliacion;


        mostrarResultado(
            conciliacion.estado,
            crearTextoResultado(
                conciliacion
            )
        );


        limpiarFormulario();


        await cargarHistorial();


    } catch (error) {

        console.error(
            "Error al registrar conciliación:",
            error
        );


        mostrarResultado(
            "ERROR",
            "No fue posible conectar con el sistema."
        );

    } finally {

        boton.disabled = false;

        boton.textContent =
            "Guardar conciliación";
    }
}


// ========================================
// TEXTO DEL RESULTADO
// ========================================

function crearTextoResultado(
    conciliacion
) {

    const diferencia =
        Number(
            conciliacion.diferencia_libras
        );


    if (
        conciliacion.estado ===
        "CONCILIADO"
    ) {

        return (
            "La existencia física coincide " +
            "con la registrada en el sistema."
        );
    }


    if (
        conciliacion.estado ===
        "FALTANTE"
    ) {

        return (
            `Se detectó un faltante de ` +
            `${Math.abs(diferencia).toFixed(2)} lb.`
        );
    }


    return (
        `Se detectó un sobrante de ` +
        `${Math.abs(diferencia).toFixed(2)} lb.`
    );
}


// ========================================
// MOSTRAR RESULTADO
// ========================================

function mostrarResultado(
    estado,
    mensaje
) {

    const resultado =
        document.getElementById(
            "resultadoConciliacion"
        );


    resultado.className =
        "resultado-conciliacion";


    if (estado === "CONCILIADO") {

        resultado.classList.add(
            "resultado-ok"
        );

    } else if (
        estado === "FALTANTE"
    ) {

        resultado.classList.add(
            "resultado-faltante"
        );

    } else if (
        estado === "SOBRANTE"
    ) {

        resultado.classList.add(
            "resultado-sobrante"
        );

    } else {

        resultado.classList.add(
            "resultado-error"
        );
    }


    resultado.innerHTML = `
        <strong>${estado}</strong>
        <span>${mensaje}</span>
    `;


    resultado.classList.remove(
        "oculto"
    );
}


// ========================================
// LIMPIAR FORMULARIO
// ========================================

function limpiarFormulario() {

    document.getElementById(
        "sacosFisicos"
    ).value = "";


    document.getElementById(
        "pesoFisico"
    ).value = "";


    document.getElementById(
        "observacion"
    ).value = "";
}


// ========================================
// HISTORIAL
// ========================================

async function cargarHistorial() {

    if (!partidaActual) {
        return;
    }


    const contenedor =
        document.getElementById(
            "listaConciliaciones"
        );


    try {

        const response =
            await fetch(
                `${API_CONCILIACIONES}/partida/${partidaActual.id_partida}`,
                {
                    headers: {

                        "Authorization":
                            "Bearer " + token

                    }
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            contenedor.textContent =
                "No fue posible consultar el historial.";

            return;
        }


        mostrarHistorial(data);


    } catch (error) {

        console.error(
            "Error al consultar historial:",
            error
        );


        contenedor.textContent =
            "No fue posible consultar el historial.";
    }
}


// ========================================
// MOSTRAR HISTORIAL
// ========================================

function mostrarHistorial(
    conciliaciones
) {

    const contenedor =
        document.getElementById(
            "listaConciliaciones"
        );


    if (
        !Array.isArray(
            conciliaciones
        ) ||
        conciliaciones.length === 0
    ) {

        contenedor.textContent =
            "Sin conciliaciones registradas.";

        return;
    }


    contenedor.innerHTML = "";


    conciliaciones.forEach(
        conciliacion => {

            const elemento =
                document.createElement(
                    "div"
                );


            elemento.className =
                "item-conciliacion";


            const fecha =
                conciliacion.fecha
                    ? new Date(
                        conciliacion.fecha
                    ).toLocaleString(
                        "es-GT"
                    )
                    : "-";


            elemento.innerHTML = `

                <div class="item-cabecera">

                    <strong>
                        ${conciliacion.estado}
                    </strong>

                    <span>
                        ${fecha}
                    </span>

                </div>

                <div class="item-detalle">

                    <span>
                        Sistema:
                        ${numero(
                            conciliacion.peso_sistema
                        )} lb
                    </span>

                    <span>
                        Físico:
                        ${numero(
                            conciliacion.peso_fisico
                        )} lb
                    </span>

                    <span>
                        Diferencia:
                        ${numero(
                            conciliacion.diferencia_libras
                        )} lb
                    </span>

                    <span>
                        Usuario:
                        ${conciliacion.usuario || "-"}
                    </span>

                </div>

            `;


            contenedor.appendChild(
                elemento
            );
        }
    );
}

// ========================================
// CERRAR SESIÓN DESDE CONSULTA QR
// ========================================

const btnCerrarSesionConsulta =
    document.getElementById("btnCerrarSesionConsulta");

if (btnCerrarSesionConsulta) {

    btnCerrarSesionConsulta.addEventListener(
        "click",
        async function () {

            if (btnCerrarSesionConsulta.disabled) {
                return;
            }

            btnCerrarSesionConsulta.disabled = true;
            btnCerrarSesionConsulta.textContent =
                "Cerrando sesión...";

            const tokenActual =
                localStorage.getItem("token");

            const idSesion =
                localStorage.getItem("id_sesion");

            try {

                if (!tokenActual || !idSesion) {
                    throw new Error(
                        "No se encontraron los datos de la sesión."
                    );
                }

                const response = await fetch(
                    "/api/usuarios/logout",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization":
                                "Bearer " + tokenActual
                        },

                        body: JSON.stringify({
                            id_sesion: Number(idSesion)
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "El servidor no confirmó el cierre de sesión."
                    );
                }

                // El servidor confirmó el cierre.
                localStorage.removeItem("token");
                localStorage.removeItem("usuario");
                localStorage.removeItem("id_sesion");

                window.location.replace("login.html");

            } catch (error) {

                console.error(
                    "Error al cerrar sesión:",
                    error
                );

                alert(
                    "No se pudo confirmar el cierre de sesión. " +
                    "Intente nuevamente."
                );

                btnCerrarSesionConsulta.disabled = false;
                btnCerrarSesionConsulta.textContent =
                    "Cerrar sesión";
            }
        }
    );
}

// ========================================
// INICIAR
// ========================================

cargarPartida();