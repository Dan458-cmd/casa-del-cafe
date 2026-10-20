const Rol =
    require("../../entities/Rol");

describe("Entidad Rol", () => {

    test("debe crear un rol válido", () => {

        const rol = new Rol({
            id: 1,
            nombre: "Administrador",
            descripcion: "Administrador del sistema"
        });

        expect(rol.esValido()).toBe(true);
    });


    test("debe aceptar una descripción nula", () => {

        const rol = new Rol({
            nombre: "Operador"
        });

        expect(
            rol.validarDescripcion()
        ).toBe(true);

        expect(
            rol.esValido()
        ).toBe(true);
    });


    test("debe rechazar un nombre vacío", () => {

        const rol = new Rol({
            nombre: "",
            descripcion: "Rol de prueba"
        });

        expect(
            rol.validarNombre()
        ).toBe(false);

        expect(
            rol.esValido()
        ).toBe(false);
    });


    test("debe rechazar un nombre mayor a 100 caracteres", () => {

        const rol = new Rol({
            nombre: "A".repeat(101)
        });

        expect(
            rol.validarNombre()
        ).toBe(false);
    });


    test("debe rechazar una descripción mayor a 255 caracteres", () => {

        const rol = new Rol({
            nombre: "Administrador",
            descripcion: "A".repeat(256)
        });

        expect(
            rol.validarDescripcion()
        ).toBe(false);
    });

});