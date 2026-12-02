import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthContext } from "../context/authContext";
import ProtectedRoute from "./ProtectedRoute";

function renderizar(usuario, rutaInicial) {
  return render(
    <AuthContext.Provider value={{ usuario, cargando: false }}>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
          <Route path="/" element={<p>Login</p>} />
          <Route path="/estudiante" element={<p>Panel estudiante</p>} />
          <Route element={<ProtectedRoute rolesPermitidos={["A"]} />}>
            <Route path="/admin" element={<p>Panel admin</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

afterEach(cleanup);

describe("ProtectedRoute", () => {
  test("sin sesión redirige al login", () => {
    renderizar(null, "/admin");
    expect(screen.getByText("Login")).toBeTruthy();
  });

  test("un rol no permitido vuelve a su propio panel", () => {
    renderizar({ codigo: 7, rol: "E" }, "/admin");
    expect(screen.getByText("Panel estudiante")).toBeTruthy();
  });

  test("el rol permitido accede a la ruta", () => {
    renderizar({ codigo: 1, rol: "A" }, "/admin");
    expect(screen.getByText("Panel admin")).toBeTruthy();
  });
});
