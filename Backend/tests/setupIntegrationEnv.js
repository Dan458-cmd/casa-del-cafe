
const path = require("path");
const dotenv = require("dotenv");

const resultado = dotenv.config({
    path: path.resolve(
        __dirname,
        "../../.env.test"
    ),
    override: true
});

if (resultado.error) {
    throw new Error(
        "No se pudo cargar el archivo .env.test"
    );
}

if (process.env.DB_NAME !== "casa_cafe_test") {
    throw new Error(
        "SEGURIDAD: Se requiere casa_cafe_test"
    );
}

if (!process.env.JWT_SECRET) {
    throw new Error(
        "Falta JWT_SECRET en .env.test"
    );
}
