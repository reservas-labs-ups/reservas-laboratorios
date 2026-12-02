function textoHora(hora) {
    return `${String(hora).padStart(2, '0')}:00`;
}

function textoFranja({ laboratorio, dia, horaInicio, horaFinal }) {
    return `${laboratorio}, ${dia} de ${textoHora(horaInicio)} a ${textoHora(horaFinal)}`;
}

function inicioDeFranja(dia, horaInicio) {
    return new Date(`${dia}T${textoHora(horaInicio)}:00`);
}

function esFinDeSemana(dia) {
    const diaSemana = new Date(`${dia}T00:00:00`).getDay();
    return diaSemana === 0 || diaSemana === 6;
}

export { textoHora, textoFranja, inicioDeFranja, esFinDeSemana };
