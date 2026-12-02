import { describe, expect, test } from "vitest";
import { esFinDeSemana, inicioSemana, puedeCancelar, sumarDias, textoFranja } from "./fechas.js";

describe("utilidades de fechas", () => {
  test("inicioSemana devuelve el lunes de la semana", () => {
    expect(inicioSemana("2027-03-04")).toBe("2027-03-01");
    expect(inicioSemana("2027-03-07")).toBe("2027-03-01");
  });

  test("sumarDias cruza meses correctamente", () => {
    expect(sumarDias("2027-02-27", 3)).toBe("2027-03-02");
    expect(sumarDias("2027-03-01", -7)).toBe("2027-02-22");
  });

  test("esFinDeSemana detecta sábado y domingo", () => {
    expect(esFinDeSemana("2027-03-06")).toBe(true);
    expect(esFinDeSemana("2027-03-07")).toBe(true);
    expect(esFinDeSemana("2027-03-08")).toBe(false);
  });

  test("textoFranja formatea las horas con dos dígitos", () => {
    expect(textoFranja({ horaInicio: 7, horaFinal: 9 })).toBe("07:00 – 09:00");
  });

  test("puedeCancelar solo permite reservas activas que no han iniciado", () => {
    const ahora = new Date("2027-03-01T08:00:00");
    expect(puedeCancelar({ estado: "A", dia: "2027-03-01", horaInicio: 9 }, ahora)).toBe(true);
    expect(puedeCancelar({ estado: "A", dia: "2027-03-01", horaInicio: 7 }, ahora)).toBe(false);
    expect(puedeCancelar({ estado: "R", dia: "2027-03-02", horaInicio: 9 }, ahora)).toBe(false);
  });
});
