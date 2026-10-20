const {
    body,
    param,
    query
} = require("express-validator");


// ========================================
// ID DE REGISTRO
// ========================================

const validarId = [

    param("id")
        .notEmpty()
        .withMessage(
            "El ID es obligatorio"
        )
        .isInt({
            min: 1
        })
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
        .isInt({
            min: 1
        })
        .withMessage(
            "El ID de la partida debe ser un número entero válido"
        )
];


// ========================================
// CREAR PRODUCCIÓN
// ========================================

const validarProduccion = [

    body("id_partida")
        .notEmpty()
        .withMessage(
            "La partida es obligatoria"
        )
        .isInt({
            min: 1
        })
        .withMessage(
            "La partida debe ser un ID válido"
        ),

    body("fecha")
        .notEmpty()
        .withMessage(
            "La fecha es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha debe tener un formato válido"
        ),

    body("numero_partida")
        .trim()
        .notEmpty()
        .withMessage(
            "El número de partida es obligatorio"
        )
        .isLength({
            max: 50
        })
        .withMessage(
            "El número de partida no puede superar 50 caracteres"
        ),

    body("tipo_proceso")
        .trim()
        .notEmpty()
        .withMessage(
            "El tipo de proceso es obligatorio"
        )
        .custom((value) => {

            const procesosValidos = [
                "lavado",
                "natural",
                "honey"
            ];

            return procesosValidos.includes(
                String(value)
                    .trim()
                    .toLowerCase()
            );
        })
        .withMessage(
            "El tipo de proceso debe ser Lavado, Natural o Honey"
        ),

    body("peso_bruto")
        .optional({
            nullable: true
        })
        .isFloat({
            min: 0
        })
        .withMessage(
            "El peso bruto debe ser un número válido"
        ),

    body("numero_sacos")
        .optional({
            nullable: true
        })
        .isInt({
            min: 0
        })
        .withMessage(
            "El número de sacos debe ser un entero válido"
        ),

    body("peso_neto")
        .optional({
            nullable: true
        })
        .isFloat({
            min: 0
        })
        .withMessage(
            "El peso neto debe ser un número válido"
        )
];


// ========================================
// ACTUALIZAR PRODUCCIÓN
// ========================================

const validarActualizacionProduccion = [

    body("fecha")
        .optional()
        .isISO8601()
        .withMessage(
            "La fecha debe tener un formato válido"
        ),

    body("tipo_proceso")
        .optional()
        .trim()
        .custom((value) => {

            const procesosValidos = [
                "lavado",
                "natural",
                "honey"
            ];

            return procesosValidos.includes(
                String(value)
                    .trim()
                    .toLowerCase()
            );
        })
        .withMessage(
            "El tipo de proceso debe ser Lavado, Natural o Honey"
        ),

    body("peso_bruto")
        .optional({
            nullable: true
        })
        .isFloat({
            min: 0
        })
        .withMessage(
            "El peso bruto debe ser un número válido"
        ),

    body("numero_sacos")
        .optional({
            nullable: true
        })
        .isInt({
            min: 0
        })
        .withMessage(
            "El número de sacos debe ser un entero válido"
        ),

    body("peso_neto")
        .optional({
            nullable: true
        })
        .isFloat({
            min: 0
        })
        .withMessage(
            "El peso neto debe ser un número válido"
        )
];


// ========================================
// RANGO DE FECHAS
// ========================================

const validarRangoFechas = [

    query("fechaInicio")
        .notEmpty()
        .withMessage(
            "La fecha inicial es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha inicial debe tener un formato válido"
        ),

    query("fechaFin")
        .notEmpty()
        .withMessage(
            "La fecha final es obligatoria"
        )
        .isISO8601()
        .withMessage(
            "La fecha final debe tener un formato válido"
        )
];


// ========================================
// FECHA DE REPORTE DIARIO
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
    validarId,
    validarIdPartida,
    validarProduccion,
    validarActualizacionProduccion,
    validarRangoFechas,
    validarFechaDiaria
};