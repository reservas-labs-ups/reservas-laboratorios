import { useEffect } from "react";
import { X } from "lucide-react";
import "./modal.css";

function Modal({ titulo, onCerrar, children }) {
  useEffect(() => {
    const cerrarConEscape = (evento) => evento.key === "Escape" && onCerrar();
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, [onCerrar]);

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <header className="modal-encabezado">
          <h2 id="modal-titulo">{titulo}</h2>
          <button type="button" aria-label="Cerrar" onClick={onCerrar}>
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

export default Modal;
