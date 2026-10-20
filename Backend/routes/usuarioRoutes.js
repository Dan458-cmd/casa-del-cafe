const express = require("express");

const router = express.Router();

const controller =
    require("../Controlador/usuarioController");

const loginRateLimiter =
    require("../middleware/loginRateLimiter");

const validarCampos =
    require("../middleware/validarCampos");

 const verificarToken =
    require("../middleware/authMiddleware");   

const {
    validarRegistro,
    validarLogin
} = require("../validators/usuarioValidator");


// ========================================
// REGISTRO
// ========================================

router.post(
    "/register",
    validarRegistro,
    validarCampos,
    controller.registrarUsuario
);


// ========================================
// LOGIN
// ========================================

router.post(
    "/login",
    loginRateLimiter,
    validarLogin,
    validarCampos,
    controller.loginUsuario
);

// ========================================
// LOGOUT
// ========================================

router.post(
    "/logout",
    verificarToken,
    controller.logoutUsuario
);


module.exports = router;