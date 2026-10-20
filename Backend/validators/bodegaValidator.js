const {
    body,
    param,
    query
} = require("express-validator");


// ========================================
// ID DE REGISTRO DE BODEGA
// ========================================

const validarId = [

    param("id")
        .notEmpty()
        .withMessage(
            "El ID es obligatorio"
        )
        .isInt({ min: 1 })
        .withMessage(
            "El ID debe ser un número entero válido"
        )
];


// ========================================
// ID DE PARTIDA
// ========================================

const validarIdPartida = [

    param("id_partida")
        .notEmpty()
        .withMessage(
            "El ID de la partida es obligatorio"
        )
        .isInt({ min: 1 })
        .withMessage(
            "El ID de la partida debe ser un número entero válido"
        )
];


// ========================================
// REGISTRAR PESAJE
// ========================================

const validarPesaje = [

    body("peso_recibido_bodega")
        .notEmpty()
        .withMessage(
            "Debe ingresar el peso recibido en Bodega"
        )
        .isFloat({ gt: 0 })
        .withMessage(
            "El peso recibido debe ser mayor a 0"
        ),

    body("numero_lote")
        .trim()
        .notEmpty()
        .withMessage(
            "El número de lote es obligatorio"
        )
        .isLength({ max: 100 })
        .withMessage(
            "El número de lote no puede superar 100 caracteres"
        ),

    body("numero_bodega")
        .trim()
        .notEmpty()
        .withMessage(
            "El número de bodega es obligatorio"
        )
        .isLength({ max: 100 })
        .withMessage(
            "El número de bodega no puede superar 100 caracteres"
        ),

    body("humedad")
        .optional({
            nullable: true,
            checkFalsy: true
        })
        .isFloat({
            min: 0,
            max: 100
        })
        .withMessage(
            "La humedad debe ser un valor entre 0 y 100"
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


const validarActualizacionBodega = [

    body("numero_lote")
        .optional()
        .trim()
        .isLength({
            max: 100
        })
        .withMessage(
            "El número de lote no puede superar 100 caracteres"
        ),

    body("numero_bodega")
        .optional()
        .trim()
        .isLength({
            max: 100
        })
        .withMessage(
            "El número de bodega no puede superar 100 caracteres"
        ),

    body("humedad")
        .optional({
            nullable: true,
            checkFalsy: true
        })
        .isFloat({
            min: 0,
            max: 100
        })
        .withMessage(
            "La humedad debe ser un valor entre 0 y 100"
        ),

    body("descripcion")
        .optional({
            nullable: true,
            checkFalsy: true
        })
        .trim()
        .isLength({
            max: 500
        })
        .withMessage(
            "La descripción no puede superar 500 caracteres"
        )
];

module.exports = {
    validarId,
    validarIdPartida,
    validarPesaje,
    validarFechaDiaria,
    validarActualizacionBodega
};