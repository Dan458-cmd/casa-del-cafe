class Permiso {

    constructor({
        id = null,
        nombre,
        descripcion = null
    }) {

        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
    }


    // ========================================
    // VALIDAR NOMBRE
    // ========================================

    validarNombre() {

        return (
            typeof this.nombre === "string" &&
            this.nombre.trim().length > 0 &&
            this.nombre.trim().length <= 50
        );
    }


    // ========================================
    // VALIDAR DESCRIPCIÓN
    // ========================================

    validarDescripcion() {

        if (this.descripcion === null) {
            return true;
        }

        return (
            typeof this.descripcion === "string" &&
            this.descripcion.length <= 255
        );
    }


    // ========================================
    // VALIDAR ENTIDAD
    // ========================================

    esValido() {

        return (
            this.validarNombre() &&
            this.validarDescripcion()
        );
    }
}

module.exports = Permiso;