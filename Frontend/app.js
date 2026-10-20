
const API_URL = "/api/produccion";

const COMPRAS_URL = "/api/compras";

const token =localStorage.getItem("token");
// ========================================
// CONTROL CENTRALIZADO DE SESIÓN
// ========================================

let redireccionPorSesion = false;

function manejarSesionInvalida() {

    if (redireccionPorSesion) {
        return;
    }

    redireccionPorSesion = true;

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("id_sesion");

    alert(
        "Tu sesión se cerró porque se inició sesión nuevamente " +
        "con tu cuenta o porque expiró. Debes iniciar sesión otra vez."
    );

    window.location.replace("login.html");
}


// ========================================
// FETCH CON VALIDACIÓN DE SESIÓN
// ========================================

async function fetchDashboard(url, opciones = {}) {

    const response = await fetch(url, opciones);

    if (response.status === 401) {

        manejarSesionInvalida();

        const error = new Error("Sesión inválida");
        error.sesionInvalida = true;

        throw error;
    }

    return response;
}
const BODEGA_URL = "/api/bodega";

const DESPACHOS_URL = "/api/despachos";
// 🔹 Obtener total general
// ========================================
// CONTROL DE ACCESO AL DASHBOARD
// ========================================


const usuarioGuardado = localStorage.getItem("usuario");


// No existe sesión
if (!token || !usuarioGuardado) {

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    window.location.href = "login.html";

    throw new Error("Usuario no autenticado");
}


// Obtener usuario
let usuario;

try {

    usuario = JSON.parse(usuarioGuardado);

} catch (error) {

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    window.location.href = "login.html";

    throw new Error("Datos de sesión inválidos");
}


// Obtener roles
const roles = usuario.roles || [];


// ========================================
// SOLO ADMINISTRADOR PUEDE VER DASHBOARD
// ========================================

if (!roles.includes("Administrador")) {

    if (roles.includes("Compras")) {

        window.location.href = "compras.html";

    } else if (roles.includes("Produccion")) {

        window.location.href = "produccion.html";

    } else if (roles.includes("Bodega")) {

        window.location.href = "bodega.html";

    } else if (roles.includes("Despachos")) {

        window.location.href = "despacho.html";

    } else {

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

        window.location.href = "login.html";
    }

    throw new Error(
        "Acceso al Dashboard no autorizado"
    );
}

async function logout() {

    const token =
        localStorage.getItem("token");

    const idSesion =
        localStorage.getItem("id_sesion");


    try {

        // ========================================
        // CERRAR SESIÓN EN EL BACKEND
        // ========================================

        if (token && idSesion) {

            const response =
                await fetch(
                    "/api/usuarios/logout",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",

                            "Authorization":
                                "Bearer " + token
                        },

                        body: JSON.stringify({
                            id_sesion:
                                Number(idSesion)
                        })
                    }
                );


            if (!response.ok) {

                console.error(
                    "No se pudo registrar correctamente el cierre de sesión"
                );

            }

        }

    } catch (error) {

        console.error(
            "Error al cerrar sesión:",
            error
        );

    } finally {

        // ========================================
        // LIMPIAR SESIÓN LOCAL
        // ========================================

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "usuario"
        );

        localStorage.removeItem(
            "id_sesion"
        );


        window.location.href =
            "login.html";

    }

}

// 🔹 Obtener total general
// ========================================
// OBTENER TOTAL GENERAL DE PRODUCCIÓN
// ========================================

fetchDashboard(`${API_URL}/reporte/total`, {
    headers: {
        "Authorization": "Bearer " + token
    }
})
.then(res => {

    if (!res.ok) {

        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    console.log(
        "Total producción:",
        data
    );

    const totalProduccion =
        Number(
            data[0]?.total_produccion || 0
        );

    document.getElementById(
        "total"
    ).innerText =
        totalProduccion.toLocaleString(
            "es-GT",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error al obtener total:",
        error
    );

    document.getElementById(
        "total"
    ).innerText =
        "Error";

});

// ========================================
// OBTENER TOTAL GENERAL COMPRADO
// ========================================

fetchDashboard(`${COMPRAS_URL}/reporte/total`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    const totalComprado =
        Number(
            data.total_comprado || 0
        );

    document.getElementById(
        "totalComprado"
    ).innerText =
        totalComprado.toLocaleString(
            "es-GT",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error al obtener total comprado:",
        error
    );

    document.getElementById(
        "totalComprado"
    ).innerText =
        "Error";

});

// ========================================
// GRÁFICA: ESTADO DE PARTIDAS
// ========================================

fetchDashboard(`${COMPRAS_URL}/reporte/estado-partidas`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    // Estados que siempre queremos mostrar
    const estados = [
        "Comprado",
        "En Producción",
        "En Bodega",
        "Despachado"
    ];


    // Obtener cantidad de cada estado.
    // Si no existe en la BD, se coloca 0.
    const cantidades = estados.map(estado => {

        const registro = data.find(
            item => item.estado === estado
        );

        return registro
            ? Number(registro.cantidad)
            : 0;

    });


    const canvas =
        document.getElementById(
            "graficaEstados"
        );


    if (!canvas) {
        return;
    }


    const ctx =
        canvas.getContext("2d");


    new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: estados,

            datasets: [{

                label: "Partidas",

                data: cantidades

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error en gráfica de estados:",
        error
    );

});


// ========================================
// STOCK ACTUAL DE BODEGA
// ========================================

fetchDashboard(`${BODEGA_URL}/stock`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    console.log(
        "Stock de Bodega:",
        data
    );


    // ====================================
    // CALCULAR STOCK TOTAL
    // ====================================

    const stockTotal =
        data.reduce(
            (acumulado, item) =>
                acumulado +
                Number(
                    item.saldo_libras || 0
                ),
            0
        );


    document.getElementById(
        "stockActual"
    ).innerText =
        stockTotal.toLocaleString(
            "es-GT",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );


    // ====================================
    // GRÁFICA STOCK POR PROCESO
    // ====================================

    const procesos =
        data.map(
            item =>
                item.tipo_proceso
        );

    const cantidades =
        data.map(
            item =>
                Number(
                    item.saldo_libras || 0
                )
        );


    const canvas =
        document.getElementById(
            "graficaStock"
        );


    if (!canvas) {
        return;
    }


    const ctx =
        canvas.getContext("2d");


    new Chart(ctx, {

        type: "bar",

        data: {

            labels: procesos,

            datasets: [{

                label:
                    "Saldo disponible (lb)",

                data:
                    cantidades

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error al obtener stock:",
        error
    );

    document.getElementById(
        "stockActual"
    ).innerText =
        "Error";

});

// ========================================
// GRÁFICA: MERMA POR TIPO DE PROCESO
// ========================================

fetchDashboard(
    "/api/bodega/reporte/merma-por-proceso",
    {
        headers: {
            "Authorization":
                "Bearer " + token
        }
    }
)
.then(res => {

    if (!res.ok) {
        throw new Error(
            "Error al obtener merma por proceso"
        );
    }

    return res.json();
})
.then(data => {

    const procesos =
        data.map(
            item => item.tipo_proceso
        );

    const mermas =
        data.map(
            item => Number(item.total_merma)
        );

    const ctx =
        document
            .getElementById(
                "graficaMerma"
            )
            .getContext("2d");

    new Chart(ctx, {

        type: "bar",

        data: {

            labels: procesos,

            datasets: [{
                label: "Merma acumulada (lb)",
                data: mermas
            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            scales: {

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Libras"
                    }
                }

            },

            plugins: {

                legend: {
                    display: true
                }

            }

        }

    });

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error en gráfica de merma:",
        error
    );

});


// ========================================
// GRÁFICA: PRODUCCIÓN POR TIPO DE PROCESO
// ========================================

fetchDashboard(`${API_URL}/reporte/por-proceso`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            "Error al obtener producción por proceso"
        );
    }

    return res.json();
})
.then(data => {

    const procesos =
        data.map(
            item => item.tipo_proceso
        );

    const cantidades =
        data.map(
            item => Number(item.total)
        );

    const ctx =
        document
            .getElementById(
                "graficaProductos"
            )
            .getContext("2d");

    new Chart(ctx, {

        type: "bar",

        data: {

            labels: procesos,

            datasets: [{
                label:
                    "Producción neta (lb)",

                data:
                    cantidades
            }]
        },

        options: {

            responsive: true,

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error en gráfica por proceso:",
        error
    );

});
let graficaFechas = null;

function cargarGraficaFechas() {

  const fechaInicio =
    document.getElementById("fechaInicio").value;

  const fechaFin =
    document.getElementById("fechaFin").value;

  if (!fechaInicio || !fechaFin) {
    alert("Seleccione ambas fechas");
    return;
  }

  fetchDashboard(`${API_URL}/reporte/por-fechas?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`, {

  headers: {
    "Authorization": "Bearer " + token
  }

})
    .then(res => res.json())
    .then(data => {

      const fechas = data.map(item => {
        const fecha = new Date(item.fecha);
        return fecha.toISOString().split('T')[0];
      });

      const cantidades =
        data.map(item => item.total);

      const ctx =
        document
          .getElementById('graficaFechas')
          .getContext('2d');

      // 🔴 ESTA PARTE ES LA CLAVE
      if (graficaFechas !== null) {
        graficaFechas.destroy();
      }

      graficaFechas = new Chart(ctx, {
        type: 'line',
        data: {
          labels: fechas,
          datasets: [{
            label: 'Producción por fecha',
            data: cantidades,
            tension: 0.3
          }]
        }
      });

      

    });
    


    // 🔹 Obtener total del rango
fetchDashboard(`${API_URL}/reporte/total-por-fechas?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`, {

  headers: {
    "Authorization": "Bearer " + token
  }

})
  .then(res => res.json())
  .then(data => {

    document.getElementById("totalRango").innerText =
      data[0].total;

  });

}

async function exportarExcel() {

  const fechaInicio =
    document.getElementById("fechaInicio").value;

  const fechaFin =
    document.getElementById("fechaFin").value;

  if (!fechaInicio || !fechaFin) {
    alert("Seleccione ambas fechas");
    return;
  }

  try {

    const response = await fetchDashboard(
      `${API_URL}/reporte/exportar-excel?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`,
      {
        headers: {
          "Authorization": "Bearer " + token
        }
      }
    );

    if (!response.ok) {
      throw new Error("No se pudo generar el reporte Excel");
    }

    const blob = await response.blob();

    const url =
      window.URL.createObjectURL(blob);

    const enlace =
      document.createElement("a");

    enlace.href = url;

    enlace.download =
      `Kapeu_produccion_${fechaInicio}_al_${fechaFin}.xlsx`;

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    window.URL.revokeObjectURL(url);

  } catch (error) {

    console.error(
      "Error al exportar Excel:",
      error
    );

    alert(
      "Ocurrió un error al generar el reporte Excel"
    );

  }

}window.onload = function() {

    const hoy = new Date();

    const fechaFin =
        hoy.toISOString().split("T")[0];

    const inicioMes =
        new Date(
            hoy.getFullYear(),
            hoy.getMonth(),
            1
        );

    const fechaInicio =
        inicioMes
            .toISOString()
            .split("T")[0];

    document.getElementById(
        "fechaInicio"
    ).value = fechaInicio;

    document.getElementById(
        "fechaFin"
    ).value = fechaFin;

    cargarGraficaFechas();
};

// ========================================
// TOTAL GENERAL DESPACHADO
// ========================================

fetchDashboard(`${DESPACHOS_URL}/reporte/total`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    const totalDespachado =
        Number(
            data.total_despachado || 0
        );

    document.getElementById(
        "totalDespachado"
    ).innerText =
        totalDespachado.toLocaleString(
            "es-GT",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error al obtener total despachado:",
        error
    );

    document.getElementById(
        "totalDespachado"
    ).innerText =
        "Error";

});

// ========================================
// GRÁFICA: DESPACHOS POR FECHA
// ========================================

fetchDashboard(`${DESPACHOS_URL}/reporte/por-fecha`, {

    headers: {
        "Authorization":
            "Bearer " + token
    }

})
.then(res => {

    if (!res.ok) {
        throw new Error(
            `Error HTTP ${res.status}`
        );
    }

    return res.json();
})
.then(data => {

    // Excluir registros sin peso despachado
    const datosValidos =
        data.filter(
            item =>
                Number(item.total) > 0
        );

    const fechas =
        datosValidos.map(item => {

            // Evita alteraciones visuales por zona horaria
            return String(
                item.fecha
            ).substring(0, 10);

        });

    const cantidades =
        datosValidos.map(
            item =>
                Number(item.total)
        );


    const canvas =
        document.getElementById(
            "graficaDespachos"
        );


    if (!canvas) {
        return;
    }


    const ctx =
        canvas.getContext("2d");


    new Chart(ctx, {

        type: "line",

        data: {

            labels: fechas,

            datasets: [{

                label:
                    "Peso despachado (lb)",

                data:
                    cantidades,

                tension: 0.3

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

})
.catch(error => {
    if (error.sesionInvalida || redireccionPorSesion) {
    return;
}

    console.error(
        "Error en gráfica de despachos:",
        error
    );

});