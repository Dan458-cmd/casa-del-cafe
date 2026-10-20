const Permiso =
    require("../../entities/Permiso");

describe("Entidad Permiso", () => {

    test("debe crear un permiso válido", () => {

        const permiso = new Permiso({
            id: 1,
            nombre: "CREAR_COMPRA",
            descripcion: "Permite registrar compras"
        });

        expect(
            permiso.esValido()
        ).toBe(true);
    });


    test("debe aceptar una descripción nula", () => {

        const permiso = new Permiso({
            nombre: "VER_BODEGA"
        });

        expect(
            permiso.validarDescripcion()
        ).toBe(true);

        expect(
            permiso.esValido()
        ).toBe(true);
    });


    test("debe rechazar un nombre vacío", () => {

        const permiso = new Permiso({
            nombre: ""
        });

        expect(
            permiso.validarNombre()
        ).toBe(false);

        expect(
            permiso.esValido()
        ).toBe(false);
    });


    test("debe rechazar un nombre mayor a 50 caracteres", () => {

        const permiso = new Permiso({
            nombre: "A".repeat(51)
        });

        expect(
            permiso.validarNombre()
        ).toBe(false);
    });


    test("debe rechazar una descripción mayor a 255 caracteres", () => {

        const permiso = new Permiso({
            nombre: "VER_REPORTES",
            descripcion: "A".repeat(256)
        });

        expect(
            permiso.validarDescripcion()
        ).toBe(false);
    });

});