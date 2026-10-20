// ========================================
// Obtener compra guardada
// ========================================

const datosGuardados =
    localStorage.getItem(
        "reporteCompraActual"
    );


// ========================================
// Verificar información
// ========================================

if (!datosGuardados) {

    document.body.innerHTML = `
        <div style="
            text-align: center;
            margin-top: 100px;
            font-family: Arial;
        ">
            <h2>No se encontró información</h2>

            <p>
                No existe una compra registrada
                para generar este reporte.
            </p>

            <button
                onclick="window.close()"
            >
                Cerrar
            </button>
        </div>
    `;

}
else {

    const compra =
        JSON.parse(datosGuardados);


    console.log(
        "Compra utilizada para el reporte:",
        compra
    );


    // ========================================
    // Datos principales
    // ========================================

    document.getElementById(
        "numero"
    ).textContent =
        compra.numero_partida || "";


    function formatearFecha(fecha) {

    if (!fecha) {
        return "No especificada";
    }

    const soloFecha = String(fecha).split("T")[0];

    const [anio, mes, dia] = soloFecha.split("-");

    return `${dia}/${mes}/${anio}`;
}
// Fecha de la compra
document.getElementById(
    "fecha"
).textContent =
    formatearFecha(compra.fecha);


    document.getElementById(
        "cliente"
    ).textContent =
        compra.cliente || "";


    document.getElementById(
        "pesoBruto"
    ).textContent =
        `${Number(
            compra.peso_bruto || 0
        ).toFixed(2)} lb`;


    document.getElementById(
        "quintales"
    ).textContent =
        Number(
            compra.quintales || 0
        ).toFixed(2);


    document.getElementById(
        "tara"
    ).textContent =
        `${Number(
            compra.tara || 0
        ).toFixed(2)} lb`;


    document.getElementById(
        "pesoNeto"
    ).textContent =
        `${Number(
            compra.peso_neto || 0
        ).toFixed(2)} lb`;

    document.getElementById(
    "tipoPago"
).textContent =
    compra.tipo_pago;    

    // ========================================
    // Quintales netos
    // ========================================

    const quintalesNetos =
        Number(
            compra.peso_neto || 0
        ) / 100;


    document.getElementById(
        "quintalesNetos"
    ).textContent =
        quintalesNetos.toFixed(2);


    // ========================================
    // Precio
    // ========================================

    document.getElementById(
        "precio"
    ).textContent =
        `Q${Number(
            compra.precio || 0
        ).toFixed(2)}`;


    // ========================================
    // Tipo de pago
    // ========================================

    document.getElementById(
        "tipoPago"
    ).textContent =
        compra.tipo_pago || "";


    // ========================================
    // Total
    // ========================================

    document.getElementById(
        "total"
    ).textContent =
        `Pago total: Q${Number(
            compra.total || 0
        ).toFixed(2)}`;

    // ========================================
// Datos de transferencia
// ========================================

const tituloTransferencia =
    document.getElementById(
        "tituloTransferencia"
    );

const filasTransferencia =
    document.querySelectorAll(
        ".filaTransferencia"
    );


if (
    compra.tipo_pago === "Transferencia"
) {

    // Mostrar título
    if (tituloTransferencia) {

        tituloTransferencia.style.display =
            "table-row";
    }


    // Mostrar filas
    filasTransferencia.forEach(
        fila => {

            fila.style.display =
                "table-row";

        }
    );


    // Banco
    document.getElementById(
        "reporteBanco"
    ).textContent =
        compra.banco ||
        "No especificado";


    // Número de cuenta
    document.getElementById(
        "reporteNumeroCuenta"
    ).textContent =
        compra.numero_cuenta ||
        "No especificado";


    // Tipo de cuenta
    document.getElementById(
        "reporteTipoCuenta"
    ).textContent =
        compra.tipo_cuenta ||
        "No especificado";


    // Nombre transferencia
    document.getElementById(
        "reporteNombreTransferencia"
    ).textContent =
        compra.nombre_transferencia ||
        "No especificado";


   // Fecha de pago
document.getElementById(
    "reporteFechaPago"
).textContent =
    formatearFecha(
        compra.fecha_pago
    );

}
else {

    if (tituloTransferencia) {

        tituloTransferencia.style.display =
            "none";
    }


    filasTransferencia.forEach(
        fila => {

            fila.style.display =
                "none";

        }
    );
}


// ========================================
// Imprimir automáticamente
// ========================================

const parametros =
    new URLSearchParams(
        window.location.search
    );


if (
    parametros.get("imprimir") === "1"
) {

    window.addEventListener(
        "load",
        () => {

            setTimeout(
                () => window.print(),
                300
            );

        }
    );

}
}
