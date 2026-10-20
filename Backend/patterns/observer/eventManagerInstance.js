const EventManager =
    require("./EventManager");

const AuditoriaObserver =
    require("./AuditoriaObserver");


// ========================================
// CREAR GESTOR DE EVENTOS
// ========================================

const eventManager =
    new EventManager();


// ========================================
// REGISTRAR OBSERVADORES
// ========================================

const auditoriaObserver =
    new AuditoriaObserver();

eventManager.suscribir(
    auditoriaObserver
);


// ========================================
// EXPORTAR INSTANCIA ÚNICA
// ========================================

module.exports = eventManager;