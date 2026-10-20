const API_URL =
    `http://${window.location.hostname}:3001/api/usuarios/login`;

function login() {

    const correo =
        document.getElementById("correo").value;

    const password =
        document.getElementById("password").value;


    fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            correo,
            password
        })

    })

    .then(async res => {

        const data = await res.json();

        if (!res.ok) {
            throw new Error(
                data.mensaje ||
                "Error al iniciar sesión"
            );
        }

        return data;
    })

    .then(data => {

        if (!data.token || !data.usuario) {

            throw new Error(
                "Respuesta de autenticación inválida"
            );
        }


        // ========================================
        // GUARDAR INFORMACIÓN DE SESIÓN
        // ========================================

        localStorage.setItem(
            "token",
            data.token
        );

        localStorage.setItem(
            "usuario",
            JSON.stringify(data.usuario)
        );

        localStorage.setItem(
            "id_sesion",
            data.sesion.id
        );


        // ========================================
        // OBTENER ROLES
        // ========================================

        const roles =
            data.usuario.roles || [];


        // ========================================
        // REDIRECCIÓN SEGÚN ROL
        // ========================================
        // ========================================
// REGRESAR A LA PARTIDA DESPUÉS DEL LOGIN
// ========================================

const parametrosLogin =
    new URLSearchParams(window.location.search);

const redirect =
    parametrosLogin.get("redirect");

if (redirect) {

    const destinoPermitido =
        redirect.startsWith("/consulta-partida.html?");

    const rolPermitido =
        roles.includes("Administrador") ||
        roles.includes("Bodega");

    if (destinoPermitido && rolPermitido) {

        window.location.replace(redirect);

        return;
    }
}

        if (
            roles.includes("Administrador")
        ) {

            window.location.href =
                "index.html";

            return;
        }


        if (
            roles.includes("Compras")
        ) {

            window.location.href =
                "compras.html";

            return;
        }


        if (
            roles.includes("Produccion")
        ) {

            window.location.href =
                "produccion.html";

            return;
        }


        if (
            roles.includes("Bodega")
        ) {

            window.location.href =
                "bodega.html";

            return;
        }


        if (
            roles.includes("Despachos")
        ) {

            window.location.href =
                "despacho.html";

            return;
        }


        // ========================================
        // USUARIO SIN ROL
        // ========================================

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

        document.getElementById(
            "mensaje"
        ).innerText =
            "El usuario no tiene un rol asignado.";

    })

    .catch(error => {

        console.error(
            "Error de login:",
            error
        );

        document.getElementById(
            "mensaje"
        ).innerText =
            error.message;

    });

    

}

// ========================================
// EVENTO PARA INICIAR SESIÓN
// ========================================

document
    .getElementById("btnIngresar")
    .addEventListener("click", login);