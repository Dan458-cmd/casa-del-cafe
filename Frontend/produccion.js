const API_URL =
    "/api/produccion";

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

const selectPartida =
    document.getElementById("partida");

const form =
    document.getElementById(
        "formProduccion"
    );

const btnHistorialProduccion =
    document.getElementById(
        "btnHistorialProduccion"
    );

const btnImprimirProduccion =
    document.getElementById(
        "btnImprimirProduccion"
    );


let produccionActual = null;


// ========================================
// CARGAR PARTIDAS PENDIENTES
// ========================================

async function cargarPartidas() {

    try {

        const response =
            await fetch(
                `${API_URL}/pendientes`,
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


        // SOLO UNA VEZ
        const partidas =
            await response.json();


        console.log(
            "Partidas pendientes:",
            partidas
        );


        selectPartida.innerHTML = `
            <option value="">
                Seleccione una partida
            </option>
        `;


        partidas.forEach(
            partida => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    partida.id_partida;


                option.textContent =
                    `${partida.numero_partida} | ` +
                    `${partida.cliente} | ` +
                    `${partida.peso_neto} lb`;


                option.dataset.fecha =
                    partida.fecha
                        ? partida.fecha.substring(
                            0,
                            10
                        )
                        : "";


                option.dataset.numero =
                    partida.numero_partida;


                option.dataset.bruto =
                    partida.peso_bruto;


                option.dataset.quintales =
                    partida.quintales || 0;


                option.dataset.neto =
                    partida.peso_neto;


                option.dataset.id =
                    partida.id_partida;


                selectPartida.appendChild(
                    option
                );

            }
        );


    } catch (error) {

        console.error(
            "Error al cargar partidas:",
            error
        );

    }

}


// ========================================
// SELECCIONAR PARTIDA
// ========================================

selectPartida.addEventListener(
    "change",
    function () {

        const opcion =
            this.options[
                this.selectedIndex
            ];


        if (
            this.selectedIndex === 0
        ) {

            selectPartida.dataset.id =
                "";


            document.getElementById(
                "fecha"
            ).value = "";


            document.getElementById(
                "numeroPartida"
            ).value = "";


            document.getElementById(
                "pesoBruto"
            ).value = "";


            document.getElementById(
                "quintales"
            ).value = "";


            document.getElementById(
                "pesoNeto"
            ).value = "";


            return;

        }


        selectPartida.dataset.id =
            opcion.dataset.id;


        document.getElementById(
            "fecha"
        ).value =
            opcion.dataset.fecha;


        document.getElementById(
            "numeroPartida"
        ).value =
            opcion.dataset.numero;


        document.getElementById(
            "pesoBruto"
        ).value =
            opcion.dataset.bruto;


        document.getElementById(
            "quintales"
        ).value =
            Number(
                opcion.dataset.quintales ||
                0
            ).toFixed(2);


        document.getElementById(
            "pesoNeto"
        ).value =
            opcion.dataset.neto;

    }
);
// ========================================
// MOSTRAR MODAL DE PRODUCCIÓN EXITOSA
// ========================================

function mostrarModalProduccionExitosa(datos) {

    const modal = document.getElementById(
        "modalProduccionExitosa"
    );

    document.getElementById(
        "modalNumeroPartida"
    ).textContent = datos.numero_partida;

    document.getElementById(
        "modalTipoProceso"
    ).textContent = datos.tipo_proceso;

    modal.hidden = false;

    document.getElementById(
        "btnCerrarModalProduccion"
    ).focus();
}


// ========================================
// CERRAR MODAL
// ========================================

document.getElementById(
    "btnCerrarModalProduccion"
).addEventListener("click", function () {

    document.getElementById(
        "modalProduccionExitosa"
    ).hidden = true;

});


// ========================================
// GUARDAR PRODUCCIÓN
// ========================================

form.addEventListener(
    "submit",

    async function (e) {

        e.preventDefault();


        const idPartida =
            selectPartida.dataset.id;


        if (!idPartida) {

            alert(
                "Debe seleccionar una partida"
            );

            return;

        }


        const datos = {

            id_partida:
                idPartida,

            fecha:
                document.getElementById(
                    "fecha"
                ).value,

            numero_partida:
                document.getElementById(
                    "numeroPartida"
                ).value,

            tipo_proceso:
                document.getElementById(
                    "tipo_proceso"
                ).value,

            peso_bruto:
                document.getElementById(
                    "pesoBruto"
                ).value,

            peso_neto:
                document.getElementById(
                    "pesoNeto"
                ).value

        };


        if (!datos.tipo_proceso) {

            alert(
                "Debe seleccionar un tipo de proceso"
            );

            return;

        }


        console.log(
            "Datos de producción:",
            datos
        );


        try {

            const response =
                await fetch(
                    API_URL,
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


            // AQUÍ SE CREA RESULTADO
            const resultado =
                await response.json();


            if (!response.ok) {

                alert(
                    resultado.mensaje ||
                    resultado.message ||
                    "Error al guardar producción"
                );

                return;

            }


            // ========================================
            // GUARDAR DATOS PARA REPORTE
            // ========================================

            produccionActual = {

                id:
                    resultado.id ||
                    resultado.insertId ||
                    null,

                id_partida:
                    idPartida,

                fecha:
                    datos.fecha,

                numero_partida:
                    datos.numero_partida,

                peso_bruto:
                    datos.peso_bruto,

                quintales:
                    document.getElementById(
                        "quintales"
                    ).value,

                peso_neto:
                    datos.peso_neto,

                tipo_proceso:
                    datos.tipo_proceso

            };


            localStorage.setItem(
                "reporteProduccionActual",
                JSON.stringify(
                    produccionActual
                )
            );


            // ========================================
            // HABILITAR IMPRESIÓN
            // ========================================

            btnImprimirProduccion.disabled =
                false;


            mostrarModalProduccionExitosa({
    numero_partida: datos.numero_partida,
    tipo_proceso: datos.tipo_proceso
});


            // ========================================
            // LIMPIAR FORMULARIO
            // ========================================

            form.reset();


            selectPartida.dataset.id =
                "";


            // ========================================
            // RECARGAR PENDIENTES
            // ========================================

            cargarPartidas();


        } catch (error) {

            console.error(
                "Error al guardar producción:",
                error
            );

            alert(
                "Error de conexión con el servidor"
            );

        }

    }
);


// ========================================
// IR AL HISTORIAL
// ========================================

btnHistorialProduccion.addEventListener(
    "click",
    () => {

        window.location.href =
            "historial.html";

    }
);


// ========================================
// IMPRIMIR REPORTE INDIVIDUAL
// ========================================

btnImprimirProduccion.addEventListener(
    "click",
    () => {

        if (!produccionActual) {

            alert(
                "Primero debe registrar una producción."
            );

            return;

        }


        localStorage.setItem(
            "reporteProduccionActual",
            JSON.stringify(
                produccionActual
            )
        );


        window.open(
            "reporte-produccion.html?imprimir=1",
            "_blank"
        );

    }
);


// ========================================
// INICIAR
// ========================================

window.addEventListener(
    "load",
    cargarPartidas
);