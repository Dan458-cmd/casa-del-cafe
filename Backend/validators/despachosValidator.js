const {
    body,
    param,
    query
} = require("express-validator");


// ========================================
// ID DE BODEGA
// ========================================

const validarIdBodega = [

    param("id")
        .notEmpty()
        .withMessage(
            "El ID de Bodega es obligatorio"
        )
        .isInt({ min: 1 })
        .withMessage(
            "El ID de Bodega debe ser un número entero válido"
        )
];


// ========================================
// CREAR DESPACHO
// ========================================

const validarDespacho = [

    body("fecha")
        .notEmpty()
        .withMessage(
            "La fecha del despacho es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha debe tener un formato válido"
        ),

    body("direccion")
        .trim()
        .notEmpty()
        .withMessage(
            "La dirección es obligatoria"
        )
        .isLength({
            min: 3,
            max: 255
        })
        .withMessage(
            "La dirección debe tener entre 3 y 255 caracteres"
        )
];


// ========================================
// REPORTE DIARIO
// ========================================

const validarFechaDiaria = [

    query("fecha")
        .notEmpty()
        .withMessage(
            "La fecha es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha debe tener un formato válido"
        )
];


module.exports = {
    validarIdBodega,
    validarDespacho,
    validarFechaDiaria
};