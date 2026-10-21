const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const produccionRoutes =
    require("./routes/produccionRoutes");

const usuarioRoutes =
    require("./routes/usuarioRoutes");

const comprasRoutes =
    require("./routes/comprasRoutes");

const bodegaRoutes =
    require("./routes/bodegaRoutes");

const despachosRoutes =
    require("./routes/despachosRoutes");

const auditoriaRoutes =
    require("./routes/auditoriaRoutes"); 
    
const sesionRoutes =
    require("./routes/sesionRoutes");   
    
const conciliacionBodegaRoutes =
    require("./routes/conciliacionBodegaRoutes");    


const app = express();
app.set("trust proxy", 1);
// ========================================
// RUTA DE SALUD DEL SERVIDOR
// ========================================

app.get("/api/health", (req, res) => {

    res.status(200).json({
        status: "OK"
    });

});


// ========================================
// MIDDLEWARES
// ========================================
// ========================================
// SEGURIDAD HTTP - HELMET
// ========================================

// ========================================
// SEGURIDAD HTTP - HELMET
// ========================================

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                "script-src-attr": ["'unsafe-inline'"],
                "default-src": ["'self'"],

               "script-src": [
    "'self'",
    "https://cdn.jsdelivr.net",
    "https://cdnjs.cloudflare.com"
],

                "style-src": [
                    "'self'",
                    "'unsafe-inline'"
                ],

                "img-src": [
                    "'self'",
                    "data:"
                ],

                "connect-src": [
                    "'self'"
                ],

                "upgrade-insecure-requests": null
            }
        }
    })
);
// ========================================
// CONFIGURACIÓN DE CORS
// ========================================

const origenesPermitidos = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://casa-del-cafe-production.up.railway.app"
];

const corsOptions = {

    origin: (origin, callback) => {

        // Solicitudes sin encabezado Origin
        if (!origin) {
            return callback(null, true);
        }

        // Orígenes permitidos para desarrollo
        if (origenesPermitidos.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Origen no permitido por CORS")
        );
    },

    methods: [
        "GET",
        "POST",
        "PUT",
        "DELETE"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]
};

// Permitir solicitudes del mismo origen del servidor
// aunque cambie la IP de la computadora.
app.use((req, res, next) => {

    const origin = req.headers.origin;

    if (!origin) {
        return next();
    }

    try {

        const origenSolicitud = new URL(origin);

        const origenServidor =
            `${req.protocol}://${req.headers.host}`;

        if (origenSolicitud.origin === origenServidor) {
            return next();
        }

    } catch (error) {
        // Continuar a la validación de CORS
    }

    return cors(corsOptions)(req, res, next);

});

app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "../Frontend")
    )
);







// ========================================
// RUTAS
// ========================================

app.use(
    "/api/produccion",
    produccionRoutes
);


app.use(
    "/api/usuarios",
    usuarioRoutes
);

app.use(
    "/api/compras",
    comprasRoutes
);

app.use(
    "/api/bodega",
    bodegaRoutes
);

app.use(
    "/api/despachos",
    despachosRoutes
);

app.use(
    "/api/auditoria",
    auditoriaRoutes
);

app.use(
    "/api/sesiones",
    sesionRoutes
);

app.use(
    "/api/conciliaciones-bodega",
    conciliacionBodegaRoutes
);



// ========================================
// EXPORTAR APLICACIÓN
// ========================================

module.exports = app;