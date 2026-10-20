const {
    body,
    param
} = require("express-validator");


// ========================================
// VALIDAR REGISTRO DE COMPRA
// ========================================

const validarCompra = [

    // Fecha
    body("fecha")
        .notEmpty()
        .withMessage(
            "La fecha es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha debe tener un formato válido"
        ),

    // Cliente
    body("cliente")
        .trim()
        .notEmpty()
        .withMessage(
            "El cliente es obligatorio"
        )
        .isString()
        .withMessage(
            "El cliente debe ser texto"
        )
        .isLength({
            min: 2,
            max: 150
        })
        .withMessage(
            "El cliente debe tener entre 2 y 150 caracteres"
        ),

    // Peso bruto
    body("peso_bruto")
        .notEmpty()
        .withMessage(
            "El peso bruto es obligatorio"
        )
        .isFloat({
            min: 100
        })
        .withMessage(
            "El peso bruto debe ser como mínimo 100 libras"
        ),

    // Tipo de pago
    body("tipo_pago")
        .notEmpty()
        .withMessage(
            "El tipo de pago es obligatorio"
        )
        .isIn([
            "Efectivo",
            "Transferencia"
        ])
        .withMessage(
            "El tipo de pago debe ser Efectivo o Transferencia"
        ),

    // ====================================
    // CAMPOS DE TRANSFERENCIA
    // Solo obligatorios si tipo_pago
    // es Transferencia
    // ====================================

    body("banco")
        .if(
            body("tipo_pago")
                .equals("Transferencia")
        )
        .trim()
        .notEmpty()
        .withMessage(
            "El banco es obligatorio para una transferencia"
        )
        .isLength({
            max: 100
        })
        .withMessage(
            "El banco no puede superar 100 caracteres"
        ),

    body("numero_cuenta")
        .if(
            body("tipo_pago")
                .equals("Transferencia")
        )
        .trim()
        .notEmpty()
        .withMessage(
            "El número de cuenta es obligatorio para una transferencia"
        )
        .isLength({
            max: 100
        })
        .withMessage(
            "El número de cuenta no puede superar 100 caracteres"
        ),

    body("tipo_cuenta")
        .if(
            body("tipo_pago")
                .equals("Transferencia")
        )
        .trim()
        .notEmpty()
        .withMessage(
            "El tipo de cuenta es obligatorio para una transferencia"
        )
        .isLength({
            max: 50
        })
        .withMessage(
            "El tipo de cuenta no puede superar 50 caracteres"
        ),

    body("nombre_transferencia")
        .if(
            body("tipo_pago")
                .equals("Transferencia")
        )
        .trim()
        .notEmpty()
        .withMessage(
            "El nombre de la transferencia es obligatorio"
        )
        .isLength({
            max: 100
        })
        .withMessage(
            "El nombre de la transferencia no puede superar 100 caracteres"
        ),

    body("fecha_pago")
        .if(
            body("tipo_pago")
                .equals("Transferencia")
        )
        .notEmpty()
        .withMessage(
            "La fecha de pago es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha de pago debe tener un formato válido"
        )
];


// ========================================
// VALIDAR ID DE PARTIDA
// ========================================

const validarIdPartida = [

    param("id_partida")
        .notEmpty()
        .withMessage(
            "El ID de la partida es obligatorio"
        )
        .isInt({
            min: 1
        })
        .withMessage(
            "El ID de la partida debe ser un número entero válido"
        )
];


module.exports = {
    validarCompra,
    validarIdPartida
};