const API_URL =
    "/api/produccion";

const BODEGA_URL =
    "/api/bodega";


const token =
    localStorage.getItem("token");


if (!token) {

    window.location.href =
        "login.html";

}


const tabla =
    document.getElementById(
        "tablaProduccion"
    );

const formEditar =
    document.getElementById(
        "formEditar"
    );


// ==========================================
// CARGAR HISTORIAL
// ==========================================

async function cargarProduccion() {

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
                `Error HTTP: ${response.status}`
            );

        }


        const registros =
            await response.json();


        tabla.innerHTML = "";


        if (registros.length === 0) {

            tabla.innerHTML = `

                <tr>

                    <td colspan="9">

                        No hay registros
                        pendientes en Producción

                    </td>

                </tr>

            `;

            return;

        }


        registros.forEach(item => {

            const fecha =
                item.fecha
                    ? item.fecha.split("T")[0]
                    : "";


            const pesoBruto =
                Number(
                    item.peso_bruto || 0
                );


            const pesoNeto =
                Number(
                    item.peso_neto || 0
                );


            const quintales =
                pesoBruto / 100;


            tabla.innerHTML += `

                <tr>

                    <td>
                        ${fecha}
                    </td>


                    <td>
                        ${item.numero_partida}
                    </td>


                    <td>
                        ${item.cliente || ""}
                    </td>


                    <td>
                        ${item.estado || ""}
                    </td>


                    <td>
                        ${item.tipo_proceso || ""}
                    </td>


                    <td>
                        ${pesoBruto.toFixed(2)}
                    </td>


                    <td>
                        ${quintales.toFixed(2)}
                    </td>


                    <td>
                        ${pesoNeto.toFixed(2)}
                    </td>


                    <td>

                        <button
                            class="btn-editar"
                            onclick="editar(
                                ${item.id},
                                '${fecha}',
                                '${item.numero_partida}',
                                '${item.tipo_proceso}',
                                '${pesoBruto}',
                                '${pesoNeto}'
                            )"
                        >

                            ✏️ Editar

                        </button>


                        <button
                            class="btn-eliminar"
                            onclick="eliminar(
                                ${item.id}
                            )"
                        >

                            🗑️ Eliminar

                        </button>


                        <button
    type="button"
    class="btn-enviar"
    data-id-partida="${item.id_partida}"
    onclick="enviarBodega(${item.id_partida})"
>
    📦 Enviar a Bodega
</button>

                    </td>

                </tr>

            `;

        });

        tabla.querySelectorAll(".btn-enviar").forEach(boton => {

    const id = Number(boton.dataset.idPartida);

    const registro = registros.find(
        item => Number(item.id_partida) === id
    );

    if (registro) {
        boton.dataset.numeroPartida =
            registro.numero_partida;
    }
});


    } catch (error) {

        console.error(
            "Error al cargar producción:",
            error
        );

    }

}



// ==========================================
// EDITAR
// ==========================================

function editar(
    id,
    fecha,
    numeroPartida,
    tipoProceso,
    pesoBruto,
    pesoNeto
) {

    document.getElementById(
        "editId"
    ).value = id;


    document.getElementById(
        "editFecha"
    ).value = fecha;


    document.getElementById(
        "editNumeroPartida"
    ).value = numeroPartida;


    document.getElementById(
        "editTipoProceso"
    ).value = tipoProceso;


    document.getElementById(
        "editPesoBruto"
    ).value =
        Number(
            pesoBruto
        ).toFixed(2);


    document.getElementById(
        "editQuintales"
    ).value =
        (
            Number(pesoBruto) / 100
        ).toFixed(2);


    document.getElementById(
        "editPesoNeto"
    ).value =
        Number(
            pesoNeto
        ).toFixed(2);

}



// ==========================================
// ACTUALIZAR PRODUCCIÓN
// ==========================================

formEditar.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        const id =
            document.getElementById(
                "editId"
            ).value;


        if (!id) {

            alert(
                "Primero seleccione un registro para editar"
            );

            return;

        }


        const datos = {

            fecha:
                document.getElementById(
                    "editFecha"
                ).value,

            numero_partida:
                document.getElementById(
                    "editNumeroPartida"
                ).value,

            tipo_proceso:
                document.getElementById(
                    "editTipoProceso"
                ).value,

            peso_bruto:
                document.getElementById(
                    "editPesoBruto"
                ).value,

            numero_sacos: 0,

            peso_neto:
                document.getElementById(
                    "editPesoNeto"
                ).value,

            tipo_grano: null,

            descripcion: null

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

                throw new Error(
                    resultado.mensaje ||
                    "Error al actualizar producción"
                );

            }


            alert(
                "Producción actualizada correctamente"
            );


            formEditar.reset();


            await cargarProduccion();


        } catch (error) {

            console.error(
                "Error al actualizar:",
                error
            );


            alert(
                error.message ||
                "No se pudo actualizar el registro"
            );

        }

    }
);



// ==========================================
// ELIMINAR
// ==========================================

async function eliminar(id) {

    const confirmar =
        confirm(
            "¿Está seguro de eliminar este registro?"
        );


    if (!confirmar) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {

                    method: "DELETE",

                    headers: {

                        "Authorization":
                            "Bearer " + token

                    }

                }
            );


        const resultado =
            await response.json();


        if (!response.ok) {

            throw new Error(
                resultado.mensaje ||
                "Error al eliminar"
            );

        }


        alert(
            "Registro eliminado correctamente"
        );


        await cargarProduccion();


    } catch (error) {

        console.error(
            "Error al eliminar:",
            error
        );


        alert(
            error.message ||
            "No se pudo eliminar el registro"
        );

    }

}



// ==========================================
// ENVIAR A BODEGA
// ==========================================

// ==========================================
// CONFIRMAR TRASLADO A BODEGA
// ==========================================

let partidaPendienteTraslado = null;
let trasladoEnProceso = false;

const modalConfirmarBodega =
    document.getElementById("modalConfirmarBodega");

const btnConfirmarTraslado =
    document.getElementById("btnConfirmarTraslado");

const btnCancelarTraslado =
    document.getElementById("btnCancelarTraslado");

const errorTrasladoBodega =
    document.getElementById("errorTrasladoBodega");

// ==========================================
// MOSTRAR NOTIFICACIÓN DE ÉXITO
// ==========================================

let temporizadorNotificacion;

function mostrarNotificacionTraslado(numeroPartida) {

    const notificacion =
        document.getElementById("notificacionTraslado");

    const mensaje =
        document.getElementById("mensajeNotificacionTraslado");

    mensaje.textContent =
        `La partida ${numeroPartida} fue enviada a Bodega y está disponible para registrar su pesaje.`;

    clearTimeout(temporizadorNotificacion);

    notificacion.classList.add("visible");

    temporizadorNotificacion = setTimeout(() => {
        notificacion.classList.remove("visible");
    }, 4500);
}

// Abrir modal
function enviarBodega(idPartida) {

    if (trasladoEnProceso) return;

    const id = Number(idPartida);

    if (!Number.isInteger(id) || id <= 0) {
        alert("La partida seleccionada no es válida");
        return;
    }

    // Buscar la fila de la partida seleccionada.
    const boton = Array.from(
        tabla.querySelectorAll(".btn-enviar")
    ).find(
        elemento =>
            Number(elemento.dataset.idPartida) === id
    );

    if (!boton) {
        alert("No se encontró la partida seleccionada");
        return;
    }

    partidaPendienteTraslado = id;

    document.getElementById(
        "confirmarNumeroPartida"
    ).textContent = boton.dataset.numeroPartida || "-";

    errorTrasladoBodega.hidden = true;
    errorTrasladoBodega.textContent = "";

    modalConfirmarBodega.classList.add("mostrar");
    modalConfirmarBodega.setAttribute(
        "aria-hidden",
        "false"
    );

    btnConfirmarTraslado.focus();
}


// Cerrar modal
function cerrarModalTraslado() {

    if (trasladoEnProceso) return;

    modalConfirmarBodega.classList.remove("mostrar");
    modalConfirmarBodega.setAttribute(
        "aria-hidden",
        "true"
    );

    partidaPendienteTraslado = null;
}


// Cancelar
btnCancelarTraslado.addEventListener(
    "click",
    cerrarModalTraslado
);


// Confirmar
btnConfirmarTraslado.addEventListener(
    "click",
    async () => {

        if (
            trasladoEnProceso ||
            !partidaPendienteTraslado
        ) {
            return;
        }

        trasladoEnProceso = true;

        btnConfirmarTraslado.disabled = true;
        btnCancelarTraslado.disabled = true;

        btnConfirmarTraslado.textContent =
            "Enviando...";

        errorTrasladoBodega.hidden = true;

        const idPartida = partidaPendienteTraslado;
        const numeroPartida =
            document.getElementById(
                "confirmarNumeroPartida"
            ).textContent;

        try {

            const response = await fetch(
                `${BODEGA_URL}/desde-produccion/${idPartida}`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": "Bearer " + token,
                        "Content-Type": "application/json"
                    }
                }
            );

            const contentType =
                response.headers.get("content-type");

            if (
                !contentType ||
                !contentType.includes("application/json")
            ) {
                throw new Error(
                    `Respuesta inesperada del servidor (HTTP ${response.status})`
                );
            }

            const resultado = await response.json();

            if (!response.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No se pudo enviar la partida a Bodega"
                );
            }

            modalConfirmarBodega.classList.remove(
                "mostrar"
            );

            modalConfirmarBodega.setAttribute(
                "aria-hidden",
                "true"
            );

            partidaPendienteTraslado = null;

            await cargarProduccion();
            formEditar.reset();

            mostrarNotificacionTraslado(numeroPartida);

        } catch (error) {

            console.error(
                "Error al enviar a Bodega:",
                error
            );

            errorTrasladoBodega.textContent =
                error.message ||
                "No se pudo completar el traslado";

            errorTrasladoBodega.hidden = false;

        } finally {

            trasladoEnProceso = false;

            btnConfirmarTraslado.disabled = false;
            btnCancelarTraslado.disabled = false;

            btnConfirmarTraslado.textContent =
                "Confirmar traslado";
        }
    }
);


// Cerrar al presionar Escape
document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        modalConfirmarBodega.classList.contains("mostrar")
    ) {
        cerrarModalTraslado();
    }
});


document
    .getElementById(
        "btnReporteGeneral"
    )
    .addEventListener(
        "click",
        () => {

            window.open(
                "reporte-produccion-general.html",
                "_blank"
            );

        }
    );


document
    .getElementById(
        "btnReporteDiario"
    )
    .addEventListener(
        "click",
        () => {

            window.open(
                "reporte-produccion-diario.html",
                "_blank"
            );

        }
    );



// ==========================================
// FUNCIONES GLOBALES
// ==========================================

window.editar =
    editar;

window.eliminar =
    eliminar;

window.enviarBodega =
    enviarBodega;



// ==========================================
// CARGAR AL INICIAR
// ==========================================

cargarProduccion();