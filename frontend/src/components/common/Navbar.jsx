function Navbar({ rol }) {
  const saludos = {
    Admin: "Bienvenido, Administrador",
    Estudiante: "Bienvenido, Estudiante",
    Docente: "Bienvenido, Docente",
  };

  return (
    <header className="navbar-main">
      <div className="navbar-titulo">
        <h1>{saludos[rol]}</h1>
        <span>Gestiona los laboratorios</span>
      </div>
    </header>
  );
}

export default Navbar;
