const { body } = require("express-validator");


// ========================================
// VALIDACIÓN DE REGISTRO
// ========================================

const validarRegistro = [

    body("nombre")
        .trim()
        .notEmpty()
        .withMessage("El nombre es obligatorio")
        .isLength({
            min: 2,
            max: 100
        })
        .withMessage(
            "El nombre debe tener entre 2 y 100 caracteres"
        ),

    body("correo")
        .trim()
        .notEmpty()
        .withMessage("El correo es obligatorio")
        .isEmail()
        .withMessage(
            "Debe ingresar un correo electrónico válido"
        )
        .normalizeEmail()
        .isLength({
            max: 150
        })
        .withMessage(
            "El correo no puede superar 150 caracteres"
        ),

    body("password")
        .notEmpty()
        .withMessage("La contraseña es obligatoria")
        .isString()
        .withMessage(
            "La contraseña debe ser texto"
        )
        .isLength({
            min: 8,
            max: 72
        })
        .withMessage(
            "La contraseña debe tener entre 8 y 72 caracteres"
        )
];


// ========================================
// VALIDACIÓN DE LOGIN
// ========================================

const validarLogin = [

    body("correo")
        .trim()
        .notEmpty()
        .withMessage("El correo es obligatorio")
        .isEmail()
        .withMessage(
            "Debe ingresar un correo electrónico válido"
        )
        .normalizeEmail()
        .isLength({
            max: 150
        })
        .withMessage(
            "El correo no puede superar 150 caracteres"
        ),

    body("password")
        .notEmpty()
        .withMessage("La contraseña es obligatoria")
        .isString()
        .withMessage(
            "La contraseña debe ser texto"
        )
        .isLength({
            max: 72
        })
        .withMessage(
            "La contraseña supera la longitud permitida"
        )
];


module.exports = {
    validarRegistro,
    validarLogin
};