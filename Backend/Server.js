const app = require("./app");

// ========================================
// PUERTO LOCAL Y PRODUCCIÓN
// ========================================

const PORT = process.env.PORT || 3001;

// ========================================
// INICIAR SERVIDOR
// ========================================

console.log("Servidor iniciando...");

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `Servidor corriendo en puerto ${PORT}`
    );

});