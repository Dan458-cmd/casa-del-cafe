const Auditoria =
    require("../../Modelo/auditoriaModel");


class AuditoriaObserver {

    // ========================================
    // RECIBIR EVENTO
    // ========================================
    actualizar(evento) {

        const datos = {

            id_usuario: evento.id_usuario,

            accion: evento.accion,

            modulo: evento.modulo,

            descripcion: evento.descripcion

        };


        Auditoria.registrar(
            datos,
            (error) => {

                if (error) {

                    console.error(
                        "❌ Error al registrar auditoría:",
                        error.message
                    );

                    return;
                }

                console.log(
                    `📝 Auditoría: ${evento.modulo} - ${evento.accion}`
                );

            }
        );

    }

}

module.exports = AuditoriaObserver;