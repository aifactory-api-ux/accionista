import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SovoSuccess from "~/routes/sovo-success";

describe("Sovo Success", () => {
  it("renderiza el título de éxito", () => {
    render(<SovoSuccess />);
    expect(screen.getByText("Proceso de enrolamiento exitoso")).toBeInTheDocument();
  });

  it("muestra el mensaje de cierre de ventana", () => {
    render(<SovoSuccess />);
    expect(
      screen.getByText("Puede cerrar esta ventana y continuar desde el sitio de SerCor"),
    ).toBeInTheDocument();
  });

  it("muestra el logo", () => {
    render(<SovoSuccess />);
    const logo = screen.getByAltText("logo");
    expect(logo).toBeInTheDocument();
  });
});
