export function fechaLocal(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function sumarDias(dia, cantidad) {
  const fecha = new Date(`${dia}T00:00:00`);
  fecha.setDate(fecha.getDate() + cantidad);
  return fechaLocal(fecha);
}

export function inicioSemana(dia) {
  const fecha = new Date(`${dia}T00:00:00`);
  return sumarDias(dia, -((fecha.getDay() + 6) % 7));
}

export function esFinDeSemana(dia) {
  const diaSemana = new Date(`${dia}T00:00:00`).getDay();
  return diaSemana === 0 || diaSemana === 6;
}

export function textoHora(hora) {
  return `${String(hora).padStart(2, "0")}:00`;
}

export function textoFranja({ horaInicio, horaFinal }) {
  return `${textoHora(horaInicio)} – ${textoHora(horaFinal)}`;
}

export function formatoFecha(dia) {
  return new Date(`${dia}T00:00:00`).toLocaleDateString("es-EC", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function yaInicio({ dia, horaInicio }, ahora = new Date()) {
  return new Date(`${dia}T${textoHora(horaInicio)}:00`) <= ahora;
}

export function puedeCancelar(reserva, ahora = new Date()) {
  return ["P", "A"].includes(reserva.estado) && !yaInicio(reserva, ahora);
}
