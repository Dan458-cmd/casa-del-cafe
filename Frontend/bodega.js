const API_URL =
    `http://${window.location.hostname}:3001/api/bodega`;

const DESPACHOS_URL =
    `http://${window.location.hostname}:3001/api/despachos`;

const token =
    localStorage.getItem("token");


// ========================================
// VERIFICAR TOKEN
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
// ELEMENTOS
// ========================================

const tabla =
    document.getElementById(
        "tablaBodega"
    );

const formPesaje =
    document.getElementById(
        "formPesaje"
    );

const formulario =
    document.getElementById(
        "formBodega"
    );


// ========================================
// FORMATEAR NÚMEROS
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
// ESCAPAR TEXTO PARA HTML
// ========================================

function escaparHTML(valor) {

    return String(valor ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// ========================================
// CARGAR BODEGA
// ========================================

async function cargarBodega() {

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


        if (!response.ok) {

            throw new Error(
                "Error HTTP: " +
                response.status
            );

        }


        const registros =
            await response.json();


        tabla.innerHTML = "";


        registros.forEach(
            item => {

                const pesado =
                    item.peso_recibido_bodega !== null &&
                    item.peso_recibido_bodega !== undefined;


                const despachado =
                    item.estado_partida ===
                    "Despachado";


                // ========================================
                // BOTONES
                // ========================================

                let acciones = "";


                if (despachado) {

                    acciones = `
                        <span>
                            ✅ Despachado
                        </span>
                    `;

                } else if (!pesado) {

                    acciones = `
                        <button
                            type="button"
                            onclick="prepararPesaje(
                                ${item.id}
                            )"
                        >
                            ⚖️ Registrar pesaje
                        </button>
                    `;

                } else {

                    acciones = `

    <button
        type="button"
        onclick="editarBodega(
            ${item.id}
        )"
    >
        ✏️ Editar
    </button>


    <button
        type="button"
        class="btn-qr"
        onclick="mostrarQR(
            ${item.id}
        )"
    >
        📱 Ver QR
    </button>


    <button
        type="button"
        onclick="enviarADespachos(
            ${item.id}
        )"
    >
        🚚 Despachar
    </button>

`;

                }


                tabla.innerHTML += `

    <tr>

        <!-- 1. PARTIDA -->
        <td>
            ${escaparHTML(
                item.numero_partida
            )}
        </td>


        <!-- 2. CLIENTE -->
        <td>
            ${escaparHTML(
                item.nombre_partida
            )}
        </td>


        <!-- 3. PROCESO -->
        <td>
            ${escaparHTML(
                item.tipo_proceso
            )}
        </td>


        <!-- 4. PESO ENTRADA PRODUCCIÓN -->
        <td>
            ${numero(
                item.peso_entrada_produccion
            )} lb
        </td>


        <!-- 5. PESO ESPERADO -->
        <td>
            ${numero(
                item.peso_esperado_bodega
            )} lb
        </td>


        <!-- 6. PESO RECIBIDO -->
        <td>
            ${
                pesado
                    ? numero(
                        item.peso_recibido_bodega
                    ) + " lb"
                    : "Pendiente"
            }
        </td>


        <!-- 7. MERMA -->
        <td>
            ${
                pesado
                    ? numero(
                        item.merma
                    ) + " lb"
                    : "-"
            }
        </td>


        <!-- 8. QUINTALES -->
        <td>
            ${
                pesado
                    ? numero(
                        item.quintales
                    )
                    : "-"
            }
        </td>


        <!-- 9. SACOS -->
        <td>
            ${
                pesado
                    ? item.numero_sacos
                    : "-"
            }
        </td>


        <!-- 10. SALDO ANTERIOR -->
        <td>
            ${
                pesado
                    ? numero(
                        item.saldo_anterior
                    ) + " lb"
                    : "-"
            }
        </td>


        <!-- 11. SALDO UTILIZADO -->
        <td>
            ${
                pesado
                    ? numero(
                        item.saldo_utilizado
                    ) + " lb"
                    : "-"
            }
        </td>


        <!-- 12. SALDO GENERADO -->
        <td>
            ${
                pesado
                    ? numero(
                        item.saldo_generado
                    ) + " lb"
                    : "-"
            }
        </td>


        <!-- 13. NÚMERO DE LOTE -->
        <td>
            ${escaparHTML(
                item.numero_lote
            )}
        </td>


        <!-- 14. NÚMERO DE BODEGA -->
        <td>
            ${escaparHTML(
                item.numero_bodega
            )}
        </td>


        <!-- 15. HUMEDAD -->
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


        <!-- 16. ESTADO -->
        <td>
            ${escaparHTML(
                item.estado_partida
            )}
        </td>


        <!-- 17. ACCIONES -->
        <td>
            ${acciones}
        </td>

    </tr>

`;
            }
        );


    } catch (error) {

        console.error(
            "Error al cargar Bodega:",
            error
        );

    }

}

document
    .getElementById("btnReporteTotal")
    .addEventListener(
        "click",
        () => {

            window.open(
                "reporte-bodega-total.html",
                "_blank"
            );

        }
    );


// ========================================
// BUSCAR REGISTRO
// ========================================

async function obtenerRegistro(id) {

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


    if (!response.ok) {

        throw new Error(
            "No se pudo obtener Bodega"
        );

    }


    const registros =
        await response.json();


    return registros.find(
        item =>
            Number(item.id) ===
            Number(id)
    );

}


// ========================================
// PREPARAR PESAJE
// ========================================

async function prepararPesaje(id) {

    try {

        const item =
            await obtenerRegistro(id);


        if (!item) {

            alert(
                "No se encontró el registro."
            );

            return;

        }


        if (
            item.peso_recibido_bodega !== null &&
            item.peso_recibido_bodega !== undefined
        ) {

            alert(
                "Esta partida ya fue pesada."
            );

            return;

        }


        document.getElementById(
            "pesaje_id_bodega"
        ).value =
            item.id;


        document.getElementById(
            "pesaje_partida"
        ).value =
            item.numero_partida || "";


        document.getElementById(
            "pesaje_cliente"
        ).value =
            item.nombre_partida || "";


        document.getElementById(
            "pesaje_proceso"
        ).value =
            item.tipo_proceso || "";


        document.getElementById(
            "pesaje_peso_entrada"
        ).value =
            item.peso_entrada_produccion ??
            "";


        document.getElementById(
            "pesaje_peso_esperado"
        ).value =
            item.peso_esperado_bodega ??
            "";


        document.getElementById(
            "peso_recibido_bodega"
        ).value = "";


        document.getElementById(
            "pesaje_numero_lote"
        ).value =
            item.numero_lote || "";


        document.getElementById(
            "pesaje_numero_bodega"
        ).value =
            item.numero_bodega || "";


        document.getElementById(
            "pesaje_humedad"
        ).value =
            item.humedad ?? "";


        document.getElementById(
            "tituloPesaje"
        ).textContent =
            "Registrar pesaje - " +
            item.numero_partida;


        formPesaje.scrollIntoView({
            behavior: "smooth"
        });


    } catch (error) {

        console.error(
            "Error:",
            error
        );

        alert(
            "No se pudo cargar la partida."
        );

    }

}



/* ========================================
   MOSTRAR RESULTADO DEL PESAJE
======================================== */

const modalResultadoPesaje =
    document.getElementById("modalResultadoPesaje");

const btnCerrarResultadoPesaje =
    document.getElementById("btnCerrarResultadoPesaje");

let elementoAnteriorResultado = null;

function mostrarResultadoPesaje(resultado) {

    const mostrarValor = (id, valor, unidad = "") => {
        const elemento = document.getElementById(id);

        if (
            valor === null ||
            valor === undefined ||
            valor === "" ||
            !Number.isFinite(Number(valor))
        ) {
            elemento.textContent = "-";
            return;
        }

        elemento.textContent =
            Number(valor).toFixed(2) + unidad;
    };

    mostrarValor(
        "resPesoEntrada",
        resultado.peso_entrada,
        " lb"
    );

    mostrarValor(
        "resPesoRecibido",
        resultado.peso_recibido,
        " lb"
    );

    mostrarValor(
        "resMerma",
        resultado.merma,
        " lb"
    );

    mostrarValor(
        "resQuintales",
        resultado.quintales,
        " qq"
    );

   const elementoSacos =
    document.getElementById("resSacos");

const sacos = Number(resultado.sacos);

elementoSacos.textContent =
    resultado.sacos !== null &&
    resultado.sacos !== undefined &&
    Number.isInteger(sacos) &&
    sacos >= 0
        ? `${sacos} ${sacos === 1 ? "saco" : "sacos"}`
        : "-";

    mostrarValor(
        "resSaldoAnterior",
        resultado.saldo_anterior,
        " lb"
    );

    mostrarValor(
        "resSaldoUtilizado",
        resultado.saldo_utilizado,
        " lb"
    );

    mostrarValor(
        "resSaldoActual",
        resultado.saldo_nuevo,
        " lb"
    );

    elementoAnteriorResultado = document.activeElement;

    modalResultadoPesaje.classList.add("mostrar");
    modalResultadoPesaje.setAttribute(
        "aria-hidden",
        "false"
    );

    btnCerrarResultadoPesaje.focus();
}

function cerrarResultadoPesaje() {

    modalResultadoPesaje.classList.remove("mostrar");
    modalResultadoPesaje.setAttribute(
        "aria-hidden",
        "true"
    );

    if (elementoAnteriorResultado?.isConnected) {
        elementoAnteriorResultado.focus();
    }
}

btnCerrarResultadoPesaje.addEventListener(
    "click",
    cerrarResultadoPesaje
);

document.addEventListener("keydown", function(event) {
    if (
        event.key === "Escape" &&
        modalResultadoPesaje.classList.contains("mostrar")
    ) {
        cerrarResultadoPesaje();
    }
});

modalResultadoPesaje.addEventListener(
    "click",
    function(event) {
        if (event.target === modalResultadoPesaje) {
            cerrarResultadoPesaje();
        }
    }
);


// ========================================
// REGISTRAR PESAJE
// ========================================

formPesaje.addEventListener(
    "submit",

    async function(e) {

        e.preventDefault();


        const id =
            document.getElementById(
                "pesaje_id_bodega"
            ).value;


        if (!id) {

            alert(
                "Selecciona una partida."
            );

            return;

        }


        const pesoRecibido =
            Number(
                document.getElementById(
                    "peso_recibido_bodega"
                ).value
            );


        const pesoEntrada =
            Number(
                document.getElementById(
                    "pesaje_peso_entrada"
                ).value
            );


        if (
            !Number.isFinite(
                pesoRecibido
            ) ||
            pesoRecibido <= 0
        ) {

            alert(
                "Ingresa un peso recibido válido."
            );

            return;

        }


        if (
            pesoRecibido >
            pesoEntrada
        ) {

            alert(
                "El peso recibido no puede ser mayor al peso que ingresó a Producción."
            );

            return;

        }


        const datos = {

            peso_recibido_bodega:
                pesoRecibido,

            numero_lote:
                document.getElementById(
                    "pesaje_numero_lote"
                ).value.trim(),

            numero_bodega:
                document.getElementById(
                    "pesaje_numero_bodega"
                ).value.trim(),

            humedad:
                document.getElementById(
                    "pesaje_humedad"
                ).value === ""
                    ? null
                    : Number(
                        document.getElementById(
                            "pesaje_humedad"
                        ).value
                    )

        };


        if (
            !datos.numero_lote ||
            !datos.numero_bodega
        ) {

            alert(
                "Número de lote y número de bodega son obligatorios."
            );

            return;

        }


        try {

            const response =
                await fetch(
                    `${API_URL}/pesaje/${id}`,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                "Bearer " + token

                        },

                        body:
                            JSON.stringify(
                                datos
                            )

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
                    "No se pudo registrar el pesaje."
                );

                return;

            }


            mostrarResultadoPesaje(resultado);


            formPesaje.reset();


            document.getElementById(
                "pesaje_id_bodega"
            ).value = "";


            document.getElementById(
                "tituloPesaje"
            ).textContent =
                "Registrar pesaje de Bodega";


            cargarBodega();


        } catch (error) {

            console.error(
                "Error al registrar pesaje:",
                error
            );

            alert(
                "No se pudo registrar el pesaje."
            );

        }

    }
);


// ========================================
// PREPARAR EDICIÓN
// ========================================

async function editarBodega(id) {

    try {
console.log("ID recibido al editar:", id);
        const item =
            await obtenerRegistro(id);
console.log("Registro encontrado:", item);

        if (!item) {

            alert(
                "Registro no encontrado."
            );

            return;

        }


        document.getElementById(
            "id_bodega"
        ).value =
            item.id;


        document.getElementById(
            "numero_lote"
        ).value =
            item.numero_lote || "";


        document.getElementById(
            "numero_bodega"
        ).value =
            item.numero_bodega || "";


        document.getElementById(
            "humedad"
        ).value =
            item.humedad ?? "";


        document.getElementById(
            "descripcion"
        ).value =
            item.descripcion || "";


        document.getElementById(
            "tituloFormulario"
        ).textContent =
            "Editar Bodega - " +
            item.numero_partida;


        formulario.scrollIntoView({
            behavior: "smooth"
        });


    } catch (error) {

        console.error(error);

        alert(
            "No se pudo cargar el registro."
        );

    }

}


// ========================================
// ACTUALIZAR DATOS DE BODEGA
// ========================================

formulario.addEventListener(
    "submit",

    async function(e) {

        e.preventDefault();


        const id =
            document.getElementById(
                "id_bodega"
            ).value;


        if (!id) {

            alert(
                "Selecciona un registro para editar."
            );

            return;

        }


        const datos = {

            numero_lote:
                document.getElementById(
                    "numero_lote"
                ).value.trim(),

            numero_bodega:
                document.getElementById(
                    "numero_bodega"
                ).value.trim(),

            humedad:
                document.getElementById(
                    "humedad"
                ).value === ""
                    ? null
                    : Number(
                        document.getElementById(
                            "humedad"
                        ).value
                    ),

            descripcion:
                document.getElementById(
                    "descripcion"
                ).value.trim()

        };


        try {

            const response =
                await fetch(
                    `${API_URL}/${id}`,
                    {

                        method: "PUT",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                "Bearer " + token

                        },

                        body:
                            JSON.stringify(
                                datos
                            )

                    }
                );


            const resultado =
                await response.json();


            if (!response.ok) {

                alert(
                    resultado.mensaje ||
                    "Error al actualizar."
                );

                return;

            }


            alert(
                resultado.mensaje
            );


            formulario.reset();


            document.getElementById(
                "id_bodega"
            ).value = "";


            document.getElementById(
                "tituloFormulario"
            ).textContent =
                "Editar datos de Bodega";


            cargarBodega();


        } catch (error) {

            console.error(
                "Error al actualizar:",
                error
            );

            alert(
                "No se pudo actualizar el registro."
            );

        }

    }
);


// ========================================
// ENVIAR A DESPACHOS
// ========================================

// ========================================
// MODAL BODEGA → DESPACHOS
// ========================================

const modalConfirmarDespacho =
    document.getElementById("modalConfirmarDespacho");

const formConfirmarDespacho =
    document.getElementById("formConfirmarDespacho");

const btnCancelarDespacho =
    document.getElementById("btnCancelarDespacho");

const btnConfirmarDespacho =
    document.getElementById("btnConfirmarDespacho");

const errorConfirmarDespacho =
    document.getElementById("errorConfirmarDespacho");

let partidaParaDespachar = null;
let despachoEnProceso = false;
let temporizadorNotificacionDespacho;


// ========================================
// ABRIR MODAL
// ========================================

async function enviarADespachos(id) {

    if (!id || despachoEnProceso ||
        !modalConfirmarDespacho.hidden) {
        return;
    }

    try {

        const partida = await obtenerRegistro(id);

        if (!partida) {
            alert("No se encontró la partida.");
            return;
        }

        if (partida.estado_partida !== "En Bodega") {
            alert("La partida no está disponible para despacho.");
            return;
        }

        if (
            partida.peso_recibido_bodega === null ||
            partida.peso_recibido_bodega === undefined
        ) {
            alert("Debe registrar el pesaje antes de despachar.");
            return;
        }

        partidaParaDespachar = {
            id: partida.id,
            numeroPartida: partida.numero_partida
        };

        formConfirmarDespacho.reset();

        document.getElementById(
            "despachoNumeroPartida"
        ).textContent = partida.numero_partida || "-";

        errorConfirmarDespacho.hidden = true;
        errorConfirmarDespacho.textContent = "";

        // Fecha local del equipo
        const hoy = new Date();
        const fechaLocal = new Date(
            hoy.getTime() - hoy.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        document.getElementById(
            "despachoFecha"
        ).value = fechaLocal;

        modalConfirmarDespacho.hidden = false;

        document.getElementById(
            "despachoDireccion"
        ).focus();

    } catch (error) {

        console.error(
            "Error al preparar despacho:",
            error
        );

        alert("No se pudieron cargar los datos de la partida.");
    }
}


// ========================================
// CERRAR MODAL
// ========================================

function cerrarModalDespacho() {

    if (despachoEnProceso) {
        return;
    }

    modalConfirmarDespacho.hidden = true;
    partidaParaDespachar = null;

    formConfirmarDespacho.reset();
}

btnCancelarDespacho.addEventListener(
    "click",
    cerrarModalDespacho
);

modalConfirmarDespacho.addEventListener(
    "click",
    function (event) {

        if (event.target === modalConfirmarDespacho) {
            cerrarModalDespacho();
        }
    }
);

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape" &&
            !modalConfirmarDespacho.hidden
        ) {
            cerrarModalDespacho();
        }
    }
);


// ========================================
// NOTIFICACIÓN DE ÉXITO
// ========================================

function mostrarNotificacionDespacho(numeroPartida) {

    const notificacion = document.getElementById(
        "notificacionDespacho"
    );

    document.getElementById(
        "mensajeNotificacionDespacho"
    ).textContent =
        `La partida ${numeroPartida} fue despachada correctamente.`;

    clearTimeout(temporizadorNotificacionDespacho);

    notificacion.classList.add("visible");

    temporizadorNotificacionDespacho = setTimeout(
        function () {

            notificacion.classList.remove("visible");

        },
        4500
    );
}


// ========================================
// CONFIRMAR DESPACHO
// ========================================

formConfirmarDespacho.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        if (!partidaParaDespachar || despachoEnProceso) {
            return;
        }

        const fecha = document.getElementById(
            "despachoFecha"
        ).value;

        const direccion = document.getElementById(
            "despachoDireccion"
        ).value.trim();

        if (!fecha || !direccion) {
            errorConfirmarDespacho.textContent =
                "Ingrese la fecha y la dirección de entrega.";

            errorConfirmarDespacho.hidden = false;
            return;
        }

        despachoEnProceso = true;

        btnConfirmarDespacho.disabled = true;
        btnCancelarDespacho.disabled = true;

        btnConfirmarDespacho.textContent =
            "Procesando despacho...";

        errorConfirmarDespacho.hidden = true;
        errorConfirmarDespacho.textContent = "";

        const { id, numeroPartida } = partidaParaDespachar;

        try {

            // Se conserva el endpoint y el formato
            // utilizados por el sistema original.

            const response = await fetch(
                `${DESPACHOS_URL}/bodega/${id}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        fecha,
                        direccion
                    })
                }
            );

            const resultado = await response.json();

            if (!response.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No se pudo realizar el despacho."
                );
            }

            // El backend confirmó el despacho.
            modalConfirmarDespacho.hidden = true;
            partidaParaDespachar = null;

            formConfirmarDespacho.reset();

            mostrarNotificacionDespacho(numeroPartida);

            // Refrescar la tabla de Bodega.
            try {
                await cargarBodega();
            } catch (errorActualizacion) {
                console.error(
                    "Error al actualizar la tabla:",
                    errorActualizacion
                );
            }

        } catch (error) {

            console.error(
                "Error al despachar:",
                error
            );

            errorConfirmarDespacho.textContent =
                error.message ||
                "Error al enviar la partida a Despachos.";

            errorConfirmarDespacho.hidden = false;

        } finally {

            despachoEnProceso = false;

            btnConfirmarDespacho.disabled = false;
            btnCancelarDespacho.disabled = false;

            btnConfirmarDespacho.textContent =
                "Confirmar despacho";
        }
    }
);

// ========================================
// REPORTE
// ========================================

document
    .getElementById(
        "btnReporteBodega"
    )
    .addEventListener(
        "click",
        () => {

            window.open(
                "reporte-bodega.html",
                "_blank"
            );

        }
    );

    // ========================================
// MOSTRAR CÓDIGO QR
// ========================================

async function mostrarQR(id) {

    try {

        const item =
            await obtenerRegistro(id);


        if (!item) {

            alert(
                "No se encontró la partida."
            );

            return;

        }


        if (
            !item.numero_partida ||
            !item.numero_lote ||
            !item.numero_bodega
        ) {

            alert(
                "La partida debe tener lote y bodega antes de generar el QR."
            );

            return;

        }


        const modal =
            document.getElementById(
                "modalQR"
            );


        const contenedorQR =
            document.getElementById(
                "codigoQR"
            );


        // Limpiar QR anterior
        contenedorQR.innerHTML = "";


        document.getElementById(
            "qrPartida"
        ).textContent =
            item.numero_partida;


        document.getElementById(
            "qrLote"
        ).textContent =
            item.numero_lote;


        document.getElementById(
            "qrBodega"
        ).textContent =
            item.numero_bodega;


        

      // ========================================
// URL DINÁMICA PARA CÓDIGO QR
// ========================================

const FRONTEND_RED = window.location.origin;

const urlConsulta =
    `${FRONTEND_RED}/consulta-partida.html` +
    `?partida=${encodeURIComponent(
        item.numero_partida
    )}`;

console.log("URL generada para QR:", urlConsulta);


        new QRCode(
            contenedorQR,
            {
                text: urlConsulta,

                width: 220,

                height: 220,

                correctLevel:
                    QRCode.CorrectLevel.H
            }
        );


        modal.classList.add(
            "mostrar"
        );


    } catch (error) {

        console.error(
            "Error al generar QR:",
            error
        );


        alert(
            "No se pudo generar el código QR."
        );

    }

}


// ========================================
// CERRAR CÓDIGO QR
// ========================================

function cerrarQR() {

    const modal =
        document.getElementById(
            "modalQR"
        );


    modal.classList.remove(
        "mostrar"
    );

}


// ========================================
// IMPRIMIR CÓDIGO QR
// ========================================

function imprimirQR() {

    const contenidoQR =
        document.getElementById(
            "codigoQR"
        ).innerHTML;


    const partida =
        document.getElementById(
            "qrPartida"
        ).textContent;


    const lote =
        document.getElementById(
            "qrLote"
        ).textContent;


    const bodega =
        document.getElementById(
            "qrBodega"
        ).textContent;


    const ventana =
        window.open(
            "",
            "_blank",
            "width=500,height=650"
        );


    ventana.document.write(`
        <!DOCTYPE html>

        <html lang="es">

        <head>

            <meta charset="UTF-8">

            <title>
                QR ${partida}
            </title>

            <style>

                body {
                    font-family:
                        Arial,
                        sans-serif;

                    text-align: center;

                    padding: 30px;
                }

                h2 {
                    margin-bottom: 5px;
                }

                .qr {
                    display: flex;

                    justify-content: center;

                    margin: 25px 0;
                }

                .datos {
                    font-size: 16px;

                    line-height: 1.7;
                }

            </style>

        </head>

        <body>

            <h2>
                Casa del Café
            </h2>

            <h3>
                ${partida}
            </h3>

            <div class="qr">
                ${contenidoQR}
            </div>

            <div class="datos">

                <strong>Lote:</strong>
                ${lote}

                <br>

                <strong>Bodega:</strong>
                ${bodega}

            </div>

        </body>

        </html>
    `);


    ventana.document.close();


    setTimeout(
        () => {

            ventana.print();

        },
        300
    );

}

// ========================================
// FUNCIONES GLOBALES
// ========================================

window.prepararPesaje =
    prepararPesaje;

window.editarBodega =
    editarBodega;

window.enviarADespachos =
    enviarADespachos;

window.cargarBodega =
    cargarBodega;

window.mostrarQR =
    mostrarQR;

window.cerrarQR =
    cerrarQR;

window.imprimirQR =
    imprimirQR;    

    // ========================================
// BUSCADOR DE BODEGA
// ========================================

const inputBuscarBodega =
    document.getElementById(
        "buscarBodega"
    );

const btnLimpiarBusqueda =
    document.getElementById(
        "btnLimpiarBusqueda"
    );


if (inputBuscarBodega) {

    inputBuscarBodega.addEventListener(
        "input",
        function () {

            const busqueda =
                this.value
                    .trim()
                    .toLowerCase();

            const filas =
                document.querySelectorAll(
                    "#tablaBodega tr"
                );


            filas.forEach(fila => {

                // Primera columna = partida
                const partida =
                    fila.cells[0]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";

                // Segunda columna = cliente
                const cliente =
                    fila.cells[1]
                        ?.textContent
                        .trim()
                        .toLowerCase() || "";


                const coincide =
                    partida.includes(busqueda) ||
                    cliente.includes(busqueda);


                fila.style.display =
                    coincide ? "" : "none";

            });

        }
    );

}


// ========================================
// LIMPIAR BÚSQUEDA
// ========================================

if (btnLimpiarBusqueda) {

    btnLimpiarBusqueda.addEventListener(
        "click",
        function () {

            inputBuscarBodega.value = "";

            const filas =
                document.querySelectorAll(
                    "#tablaBodega tr"
                );

            filas.forEach(fila => {

                fila.style.display = "";

            });


            inputBuscarBodega.focus();

        }
    );

}

// ========================================
// CERRAR SESIÓN - BODEGA
// ========================================

async function cerrarSesionBodega() {

    const btn = document.getElementById(
        "btnCerrarSesionBodega"
    );

    if (btn.disabled) {
        return;
    }

    btn.disabled = true;
    btn.textContent = "Cerrando sesión...";

    const tokenActual = localStorage.getItem("token");
    const idSesion = localStorage.getItem("id_sesion");

    try {

        if (tokenActual && idSesion) {

            const response = await fetch(
                "/api/usuarios/logout",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + tokenActual
                    },
                    body: JSON.stringify({
                        id_sesion: Number(idSesion)
                    })
                }
            );

            if (!response.ok) {
                console.warn(
                    "El servidor no confirmó el cierre de sesión:",
                    response.status
                );
            }
        }

    } catch (error) {

        console.error(
            "Error al registrar el cierre de sesión:",
            error
        );

    } finally {

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        localStorage.removeItem("id_sesion");

        window.location.replace("login.html");
    }
}

// ========================================
// INICIAR
// ========================================

cargarBodega();