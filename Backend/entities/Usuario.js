class Usuario {

    constructor({
        id = null,
        nombre,
        correo,
        password = null
    }) {

        this.id = id;
        this.nombre = nombre;
        this.correo = correo;
        this.password = password;
    }


    // ========================================
    // VALIDAR NOMBRE
    // ========================================

    validarNombre() {

        return (
            typeof this.nombre === "string" &&
            this.nombre.trim().length > 0
        );
    }


    // ========================================
    // VALIDAR CORREO
    // ========================================

    validarCorreo() {

        if (
            typeof this.correo !== "string" ||
            this.correo.trim().length === 0
        ) {
            return false;
        }

        const formatoCorreo =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return formatoCorreo.test(
            this.correo.trim()
        );
    }


    // ========================================
    // VALIDAR PASSWORD
    // ========================================

    validarPassword() {

        return (
            typeof this.password === "string" &&
            this.password.length > 0
        );
    }


    // ========================================
    // VALIDAR ENTIDAD
    // ========================================

    esValido() {

        return (
            this.validarNombre() &&
            this.validarCorreo() &&
            this.validarPassword()
        );
    }
}

module.exports = Usuario;