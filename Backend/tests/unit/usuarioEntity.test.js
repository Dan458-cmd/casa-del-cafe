const Usuario =
    require("../../entities/Usuario");

describe("Entidad Usuario", () => {

    test("debe crear un usuario válido", () => {

        const usuario = new Usuario({
            id: 1,
            nombre: "Usuario Prueba",
            correo: "usuario@correo.com",
            password: "password123"
        });

        expect(
            usuario.esValido()
        ).toBe(true);
    });


    test("debe rechazar un nombre vacío", () => {

        const usuario = new Usuario({
            nombre: "",
            correo: "usuario@correo.com",
            password: "password123"
        });

        expect(
            usuario.validarNombre()
        ).toBe(false);

        expect(
            usuario.esValido()
        ).toBe(false);
    });


    test("debe rechazar un correo vacío", () => {

        const usuario = new Usuario({
            nombre: "Usuario Prueba",
            correo: "",
            password: "password123"
        });

        expect(
            usuario.validarCorreo()
        ).toBe(false);
    });


    test("debe rechazar un correo con formato inválido", () => {

        const usuario = new Usuario({
            nombre: "Usuario Prueba",
            correo: "correo-invalido",
            password: "password123"
        });

        expect(
            usuario.validarCorreo()
        ).toBe(false);

        expect(
            usuario.esValido()
        ).toBe(false);
    });


    test("debe aceptar un correo válido", () => {

        const usuario = new Usuario({
            nombre: "Usuario Prueba",
            correo: "usuario@correo.com",
            password: "password123"
        });

        expect(
            usuario.validarCorreo()
        ).toBe(true);
    });


    test("debe rechazar una contraseña vacía", () => {

        const usuario = new Usuario({
            nombre: "Usuario Prueba",
            correo: "usuario@correo.com",
            password: ""
        });

        expect(
            usuario.validarPassword()
        ).toBe(false);

        expect(
            usuario.esValido()
        ).toBe(false);
    });


    test("debe aceptar una contraseña no vacía", () => {

        const usuario = new Usuario({
            nombre: "Usuario Prueba",
            correo: "usuario@correo.com",
            password: "password123"
        });

        expect(
            usuario.validarPassword()
        ).toBe(true);
    });

});