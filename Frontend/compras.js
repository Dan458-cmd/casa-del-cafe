const API_URL = "/api/compras";


// ========================================
// Token
// ========================================

const token =
    localStorage.getItem("token");


if (!token) {
    window.location.href = "login.html";
}

// ========================================
// NAVEGACIÓN SEGÚN ROL
// ========================================

const usuarioSesion =
    JSON.parse(
        localStorage.getItem("usuario") || "null"
    );

const adminNav =
    document.getElementById("adminNav");

if (adminNav) {

    const esAdministrador =
        usuarioSesion &&
        Array.isArray(usuarioSesion.roles) &&
        usuarioSesion.roles.includes(
            "Administrador"
        );

    if (!esAdministrador) {
        adminNav.style.display = "none";
    }

}


// ========================================
// Elementos del formulario
// ========================================

const form =
    document.getElementById("formCompra");

const pesoBruto =
    document.getElementById("peso_bruto");

const quintales =
    document.getElementById("quintales");

const tara =
    document.getElementById("tara");

const pesoNeto =
    document.getElementById("peso_neto");

const precio =
    document.getElementById("precio");

const total =
    document.getElementById("total");

const tipoPago =
    document.getElementById("tipo_pago");

const datosTransferencia =
    document.getElementById("datosTransferencia");

const btnEnviarProduccion =
    document.getElementById("btnEnviarProduccion");

const btnGenerarReporte =
    document.getElementById("btnGenerarReporte");

const btnImprimir =
    document.getElementById("btnImprimir");

const tablaPendientes =
    document.getElementById("tablaPendientes");

const btnCargarPendientes =
    document.getElementById("btnCargarPendientes");


// ========================================
// Compra actualmente registrada
// ========================================

let compraActual = null;


// ========================================
// Precio fijo
// ========================================

const PRECIO_QUINTAL = 300;


if (precio) {
    precio.value =
        PRECIO_QUINTAL.toFixed(2);
}


// ========================================
// Calcular compra
// ========================================

function calcularCompra() {

    const bruto =
        parseFloat(pesoBruto.value) || 0;


    if (bruto < 100) {

        quintales.value = "";
        tara.value = "";
        pesoNeto.value = "";
        total.value = "";

        const totalTransferencia =
            document.getElementById(
                "total_transferencia"
            );

        if (totalTransferencia) {
            totalTransferencia.value = "";
        }

        return;
    }


    // Quintales brutos
    const quintalesBrutos =
        bruto / 100;


    // 1 libra de tara por quintal
    const taraTotal =
        quintalesBrutos;


    // Peso neto
    const neto =
        bruto - taraTotal;


    // Quintales netos
    const quintalesNetos =
        neto / 100;


    // Pago total
    const pagoTotal =
        quintalesNetos *
        PRECIO_QUINTAL;


    quintales.value =
        quintalesBrutos.toFixed(2);


    tara.value =
        taraTotal.toFixed(2);


    pesoNeto.value =
        neto.toFixed(2);


    total.value =
        pagoTotal.toFixed(2);


    const totalTransferencia =
        document.getElementById(
            "total_transferencia"
        );


    if (totalTransferencia) {

        totalTransferencia.value =
            pagoTotal.toFixed(2);
    }
}


// ========================================
// Evento peso bruto
// ========================================

if (pesoBruto) {

    pesoBruto.addEventListener(
        "input",
        calcularCompra
    );
}


// ========================================
// Tipo de pago
// ========================================

if (tipoPago) {

    tipoPago.addEventListener(
        "change",
        function () {

            const esTransferencia =
                this.value === "Transferencia";


            if (datosTransferencia) {

                datosTransferencia.style.display =
                    esTransferencia
                        ? "block"
                        : "none";
            }


            const campos = [
                "banco",
                "numero_cuenta",
                "tipo_cuenta",
                "nombre_transferencia",
                "fecha_pago"
            ];


            campos.forEach(id => {

                const elemento =
                    document.getElementById(id);


                if (elemento) {

                    elemento.required =
                        esTransferencia;


                    if (!esTransferencia) {
                        elemento.value = "";
                    }
                }
            });


            if (!esTransferencia) {

                const totalTransferencia =
                    document.getElementById(
                        "total_transferencia"
                    );

                if (totalTransferencia) {
                    totalTransferencia.value = "";
                }
            }

            calcularCompra();
        }
    );
}

// ========================================
// MODAL DE COMPRA REGISTRADA
// ========================================

function mostrarModalCompraExitosa(compra) {

    const modal = document.getElementById(
        "modalCompraExitosa"
    );

    document.getElementById(
        "compraExitosaNumero"
    ).textContent = compra.numero_partida || "-";

    document.getElementById(
        "compraExitosaPeso"
    ).textContent =
        Number(compra.peso_neto).toFixed(2) + " lb";

    document.getElementById(
        "compraExitosaTotal"
    ).textContent =
        "Q" + Number(compra.total).toFixed(2);

    document.getElementById(
        "compraExitosaPago"
    ).textContent = compra.tipo_pago || "-";

    modal.hidden = false;

    document.getElementById(
        "btnCerrarCompraExitosa"
    ).focus();
}


// ========================================
// CERRAR MODAL DE COMPRA
// ========================================

document.getElementById(
    "btnCerrarCompraExitosa"
).addEventListener("click", function () {

    document.getElementById(
        "modalCompraExitosa"
    ).hidden = true;

});

// ========================================
// Registrar compra
// ========================================

if (form) {

    form.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const bruto =
                parseFloat(pesoBruto.value);


            if (
                isNaN(bruto) ||
                bruto < 100
            ) {

                alert(
                    "La compra mínima es de 100 lb."
                );

                return;
            }


            const fecha =
                document.getElementById("fecha").value;

            const cliente =
                document.getElementById("cliente").value;


            if (!fecha) {

                alert(
                    "Ingrese la fecha."
                );

                return;
            }


            if (!cliente.trim()) {

                alert(
                    "Ingrese el nombre del cliente."
                );

                return;
            }


            if (!tipoPago.value) {

                alert(
                    "Seleccione el tipo de pago."
                );

                return;
            }


            const data = {

                fecha: fecha,

                cliente: cliente,

                peso_bruto:
                    bruto,

                tipo_pago:
                    tipoPago.value

            };


            // ========================================
            // Datos de transferencia
            // ========================================

            if (
                tipoPago.value ===
                "Transferencia"
            ) {

                data.banco =
                    document.getElementById(
                        "banco"
                    ).value;

                data.numero_cuenta =
                    document.getElementById(
                        "numero_cuenta"
                    ).value;

                data.tipo_cuenta =
                    document.getElementById(
                        "tipo_cuenta"
                    ).value;

                data.nombre_transferencia =
                    document.getElementById(
                        "nombre_transferencia"
                    ).value;

                data.fecha_pago =
                    document.getElementById(
                        "fecha_pago"
                    ).value;
            }


            try {

                const response =
                    await fetch(
                        API_URL,
                        {

                            method:
                                "POST",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    "Bearer " + token

                            },

                            body:
                                JSON.stringify(data)

                        }
                    );


                const resultado =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        resultado.mensaje ||
                        "Error al registrar la compra"
                    );
                }


                // ========================================
                // Guardar compra actual
                // ========================================

                compraActual =
                    resultado;


                // Agregar los datos de transferencia
                // en caso el backend todavía no los devuelva

                compraActual.tipo_pago =
                    tipoPago.value;


                if (
                    tipoPago.value ===
                    "Transferencia"
                ) {

                    compraActual.banco =
                        data.banco;

                    compraActual.numero_cuenta =
                        data.numero_cuenta;

                    compraActual.tipo_cuenta =
                        data.tipo_cuenta;

                    compraActual.nombre_transferencia =
                        data.nombre_transferencia;

                    compraActual.fecha_pago =
                        data.fecha_pago;
                }


                // ========================================
                // Guardar reporte
                // ========================================

                localStorage.setItem(
                    "reporteCompraActual",
                    JSON.stringify(
                        compraActual
                    )
                );


                // ========================================
                // Habilitar botones
                // ========================================

                if (btnEnviarProduccion) {
                    btnEnviarProduccion.disabled =
                        false;
                }

                if (btnGenerarReporte) {
                    btnGenerarReporte.disabled =
                        false;
                }

                if (btnImprimir) {
                    btnImprimir.disabled =
                        false;
                }

mostrarModalCompraExitosa({
    numero_partida: resultado.numero_partida,
    peso_neto: resultado.peso_neto ?? pesoNeto.value,
    total: resultado.total ?? total.value,
    tipo_pago: tipoPago.value
});

                // ========================================
                // Actualizar pendientes
                // ========================================

                await cargarComprasPendientes();


                // ========================================
                // Limpiar formulario
                // ========================================

                limpiarFormulario();


            } catch (error) {

                console.error(
                    "Error al registrar compra:",
                    error
                );

                alert(
                    error.message
                );
            }

        }
    );
}

// ========================================
// MODAL COMPRAS → PRODUCCIÓN
// ========================================

let partidaPendienteTraslado = null;
let trasladoCompraEnProceso = false;
let temporizadorNotificacionCompra;

const modalTrasladoCompra =
    document.getElementById("modalTrasladoCompra");

const btnConfirmarTrasladoCompra =
    document.getElementById("btnConfirmarTrasladoCompra");

const btnCancelarTrasladoCompra =
    document.getElementById("btnCancelarTrasladoCompra");

function abrirModalTrasladoCompra(idPartida, numeroPartida) {

    if (!idPartida || trasladoCompraEnProceso) {
        return;
    }

    partidaPendienteTraslado = {
        idPartida,
        numeroPartida
    };

    document.getElementById(
        "trasladoNumeroPartida"
    ).textContent = numeroPartida || "Sin número";

    const error = document.getElementById(
        "errorTrasladoCompra"
    );

    error.textContent = "";
    error.hidden = true;

    modalTrasladoCompra.hidden = false;
    btnConfirmarTrasladoCompra.focus();
}

function cerrarModalTrasladoCompra() {

    if (trasladoCompraEnProceso) {
        return;
    }

    modalTrasladoCompra.hidden = true;
    partidaPendienteTraslado = null;
}

function mostrarNotificacionCompra(numeroPartida) {

    const notificacion = document.getElementById(
        "notificacionCompraProduccion"
    );

    document.getElementById(
        "mensajeNotificacionCompra"
    ).textContent =
        `La partida ${numeroPartida} fue enviada a Producción correctamente.`;

    clearTimeout(temporizadorNotificacionCompra);

    notificacion.classList.add("visible");

    temporizadorNotificacionCompra = setTimeout(() => {
        notificacion.classList.remove("visible");
    }, 4500);
}

btnCancelarTrasladoCompra.addEventListener(
    "click",
    cerrarModalTrasladoCompra
);

modalTrasladoCompra.addEventListener("click", (event) => {
    if (event.target === modalTrasladoCompra) {
        cerrarModalTrasladoCompra();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalTrasladoCompra.hidden) {
        cerrarModalTrasladoCompra();
    }
});

btnConfirmarTrasladoCompra.addEventListener(
    "click",
    async function () {

        if (!partidaPendienteTraslado || trasladoCompraEnProceso) {
            return;
        }

        const { idPartida, numeroPartida } =
            partidaPendienteTraslado;

        trasladoCompraEnProceso = true;

        btnConfirmarTrasladoCompra.disabled = true;
        btnCancelarTrasladoCompra.disabled = true;
        btnConfirmarTrasladoCompra.textContent = "Enviando...";

        const errorElemento =
            document.getElementById("errorTrasladoCompra");

        errorElemento.hidden = true;
        errorElemento.textContent = "";

        try {

            const response = await fetch(
                `${API_URL}/enviar/${idPartida}`,
                {
                    method: "PUT",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const resultado = await response.json();

            if (!response.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No fue posible enviar la partida a Producción."
                );
            }

            // Sincronizar compra actual, si corresponde
            if (
                compraActual &&
                Number(compraActual.id_partida) === Number(idPartida)
            ) {

                compraActual.estado = "En Producción";

                localStorage.setItem(
                    "reporteCompraActual",
                    JSON.stringify(compraActual)
                );

                if (btnEnviarProduccion) {
                    btnEnviarProduccion.disabled = true;
                }
            }

            // Cerrar modal tras respuesta exitosa
            modalTrasladoCompra.hidden = true;
            partidaPendienteTraslado = null;

            mostrarNotificacionCompra(numeroPartida);

            // Actualizar tabla de pendientes
            try {
                await cargarComprasPendientes();
            } catch (errorActualizacion) {
                console.error(
                    "No se pudo actualizar la tabla:",
                    errorActualizacion
                );
            }

        } catch (error) {

            console.error(
                "Error al enviar a Producción:",
                error
            );

            errorElemento.textContent = error.message;
            errorElemento.hidden = false;

        } finally {

            trasladoCompraEnProceso = false;

            btnConfirmarTrasladoCompra.disabled = false;
            btnCancelarTrasladoCompra.disabled = false;

            btnConfirmarTrasladoCompra.textContent =
                "Confirmar traslado";
        }
    }
);

// ========================================
// Enviar compra actual a Producción
// ========================================
// ========================================
// ENVIAR COMPRA ACTUAL A PRODUCCIÓN
// ========================================

if (btnEnviarProduccion) {

    btnEnviarProduccion.addEventListener(
        "click",
        function () {

            if (!compraActual || !compraActual.id_partida) {
                alert("Primero registre una compra válida.");
                return;
            }

            abrirModalTrasladoCompra(
                compraActual.id_partida,
                compraActual.numero_partida
            );
        }
    );
}


// ========================================
// Generar reporte individual
// ========================================

if (btnGenerarReporte) {

    btnGenerarReporte.addEventListener(
        "click",
        function () {

            if (!compraActual) {

                alert(
                    "Primero registre una compra."
                );

                return;
            }


            localStorage.setItem(
                "reporteCompraActual",
                JSON.stringify(
                    compraActual
                )
            );


            window.open(
                "reporte-compra.html",
                "_blank"
            );

        }
    );
}


// ========================================
// Imprimir reporte individual
// ========================================

if (btnImprimir) {

    btnImprimir.addEventListener(
        "click",
        function () {

            if (!compraActual) {

                alert(
                    "Primero registre una compra."
                );

                return;
            }


            localStorage.setItem(
                "reporteCompraActual",
                JSON.stringify(
                    compraActual
                )
            );


            window.open(
                "reporte-compra.html?imprimir=1",
                "_blank"
            );

        }
    );
}


// ========================================
// Limpiar formulario
// ========================================

function limpiarFormulario() {

    if (form) {
        form.reset();
    }


    const numeroPartida =
        document.getElementById(
            "numero_partida"
        );


    if (numeroPartida) {
        numeroPartida.value = "";
    }


    if (precio) {
        precio.value =
            PRECIO_QUINTAL.toFixed(2);
    }


    if (quintales) {
        quintales.value = "";
    }


    const sacos =
        document.getElementById("sacos");

    if (sacos) {
        sacos.value = "";
    }


    if (tara) {
        tara.value = "";
    }


    if (pesoNeto) {
        pesoNeto.value = "";
    }


    if (total) {
        total.value = "";
    }


    // ========================================
    // Ocultar transferencia
    // ========================================

    if (datosTransferencia) {

        datosTransferencia.style.display =
            "none";
    }


    const camposTransferencia = [

        "banco",
        "numero_cuenta",
        "tipo_cuenta",
        "nombre_transferencia",
        "fecha_pago"

    ];


    camposTransferencia.forEach(id => {

        const campo =
            document.getElementById(id);


        if (campo) {

            campo.value = "";

            campo.required =
                false;
        }

    });


    const totalTransferencia =
        document.getElementById(
            "total_transferencia"
        );


    if (totalTransferencia) {

        totalTransferencia.value =
            "";
    }


    // ========================================
    // Precio nuevamente en Q300
    // ========================================

    if (precio) {

        precio.value =
            PRECIO_QUINTAL.toFixed(2);
    }
}


// ========================================
// Cargar compras pendientes
// ========================================

async function cargarComprasPendientes() {

    if (!tablaPendientes) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/pendientes`,
                {

                    method: "GET",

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
                "Error al obtener compras pendientes"
            );
        }


        // Puede venir directamente como arreglo
        // o dentro de resultado.datos

        const compras =
            Array.isArray(resultado)
                ? resultado
                : resultado.datos;


        tablaPendientes.innerHTML =
            "";


        if (
            !Array.isArray(compras) ||
            compras.length === 0
        ) {

            tablaPendientes.innerHTML = `

                <tr>

                    <td colspan="8">
                        No hay compras pendientes.
                    </td>

                </tr>

            `;

            return;
        }


        compras.forEach(
            compra => {

                const fila =
                    document.createElement(
                        "tr"
                    );


                fila.innerHTML = `

                    <td>
                        ${compra.numero_partida || ""}
                    </td>

                    <td>
                        ${formatearFecha(compra.fecha)}
                    </td>

                    <td>
                        ${compra.cliente || ""}
                    </td>

                    <td>
                        ${Number(
                            compra.peso_bruto || 0
                        ).toFixed(2)} lb
                    </td>

                    <td>
                        ${Number(
                            compra.peso_neto || 0
                        ).toFixed(2)} lb
                    </td>

                    <td>
                        Q${Number(
                            compra.total || 0
                        ).toFixed(2)}
                    </td>

                    <td>
                        ${compra.estado || "Comprado"}
                    </td>

                    <td>

    <button
        type="button"
        class="btn-reporte-pendiente"
    >
        📄 Ver reporte
    </button>

    <button
        type="button"
        class="btn-enviar-pendiente"
    >
        Enviar a Producción
    </button>

</td>

                `;


                const boton =
                    fila.querySelector(
                        ".btn-enviar-pendiente"
                    );


                boton.addEventListener(
                    "click",
                    function () {

                        enviarPendienteAProduccion(
                            compra.id_partida,
                            compra.numero_partida
                        );

                    }
                );

                const botonReporte =
    fila.querySelector(
        ".btn-reporte-pendiente"
    );


botonReporte.addEventListener(
    "click",
    function () {

        verReporteCompraPendiente(
            compra
        );

    }
);


                tablaPendientes.appendChild(
                    fila
                );

            }
        );


    } catch (error) {

        console.error(
            "Error al cargar pendientes:",
            error
        );


        tablaPendientes.innerHTML = `

            <tr>

                <td colspan="8">

                    No se pudieron cargar
                    las compras pendientes.

                </td>

            </tr>

        `;
    }
}

// ========================================
// Ver reporte de compra pendiente
// ========================================

function verReporteCompraPendiente(compra) {

    if (!compra) {

        alert(
            "No se encontraron los datos de la compra."
        );

        return;
    }


    const reporte = {

        id_partida:
            compra.id_partida,

        numero_partida:
            compra.numero_partida,

        fecha:
            compra.fecha,

        cliente:
            compra.cliente,

        peso_bruto:
            Number(compra.peso_bruto || 0),

        quintales:
            Number(compra.quintales || 0),

        tara:
            Number(compra.tara || 0),

        peso_neto:
            Number(compra.peso_neto || 0),

        quintales_netos:
            Number(compra.peso_neto || 0) / 100,

        precio:
            Number(compra.precio || 300),

        total:
            Number(compra.total || 0),

        tipo_pago:
            compra.tipo_pago,

        estado:
            compra.estado || "Comprado",

        banco:
            compra.banco || null,

        numero_cuenta:
            compra.numero_cuenta || null,

        tipo_cuenta:
            compra.tipo_cuenta || null,

        nombre_transferencia:
            compra.nombre_transferencia || null,

        fecha_pago:
            compra.fecha_pago || null

    };


    localStorage.setItem(
        "reporteCompraActual",
        JSON.stringify(reporte)
    );


    window.open(
        "reporte-compra.html",
        "_blank"
    );
}


// ========================================
// Enviar compra pendiente a Producción
// ========================================
// ========================================
// ENVIAR COMPRA PENDIENTE A PRODUCCIÓN
// ========================================

function enviarPendienteAProduccion(
    idPartida,
    numeroPartida
) {

    if (!idPartida) {
        alert("No se encontró el ID de la partida.");
        return;
    }

    abrirModalTrasladoCompra(
        idPartida,
        numeroPartida
    );
}


// ========================================
// Formatear fecha
// ========================================

function formatearFecha(fecha) {

    if (!fecha) {
        return "";
    }


    const fechaTexto =
        String(fecha).split("T")[0];


    const partes =
        fechaTexto.split("-");


    if (partes.length !== 3) {
        return fechaTexto;
    }


    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// ========================================
// Botón cargar pendientes
// ========================================

if (btnCargarPendientes) {

    btnCargarPendientes.addEventListener(
        "click",
        cargarComprasPendientes
    );
}


// ========================================
// Cargar pendientes al abrir página
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        cargarComprasPendientes();

    }
);

const btnVerComprasDia =
    document.getElementById("btnVerComprasDia");

if (btnVerComprasDia) {

    btnVerComprasDia.addEventListener(
        "click",
        function () {

            window.open(
                "reporte-compras.html",
                "_blank"
            );

        }
    );
}