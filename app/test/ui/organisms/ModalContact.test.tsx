import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ModalContact } from "~/UI/organisms/ModalContact/ModalContact";

vi.mock("~/store/dashboard.api", () => ({
  useGetContactInformation: () => ({
    execute: vi.fn(),
    data: {
      data: [
        { valor: "<p>Lunes a Viernes 9:00 a 17:00</p>" },
        { valor: "<p>Lunes a Viernes 9:00 a 14:00</p>" },
      ],
    },
    loading: false,
    error: false,
  }),
}));

describe("ModalContact", () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
  };

  beforeEach(() => {
    defaultProps.onClose.mockClear();
  });

  it("renderiza el modal cuando isOpen es true", () => {
    render(<ModalContact {...defaultProps} />);
    expect(
      screen.getByText("Subgerencia de Acciones de SerCor S.A. está ubicada en:"),
    ).toBeInTheDocument();
  });

  it("verifica que el modal cambia clases según isOpen", () => {
    const { rerender, baseElement } = render(
      <ModalContact {...defaultProps} isOpen={true} />,
    );
    const modalOpen = baseElement.querySelector(".fixed.top-0.left-0");
    expect(modalOpen).not.toBeNull();
    expect(modalOpen).toHaveClass("flex");

    rerender(<ModalContact {...defaultProps} isOpen={false} />);
    const modalClosed = baseElement.querySelector(".fixed.top-0.left-0");
    expect(modalClosed).toBeNull();
  });

  it("renderiza la dirección correcta", () => {
    render(<ModalContact {...defaultProps} />);
    expect(screen.getByText("Dirección")).toBeInTheDocument();
    expect(screen.getByText(/Av. El Golf 140, piso 1/)).toBeInTheDocument();
    expect(screen.getByText(/Las Condes, Santiago, Chile/)).toBeInTheDocument();
  });

  it("renderiza la sección de horarios", () => {
    render(<ModalContact {...defaultProps} />);
    expect(screen.getByText("Horarios de atención")).toBeInTheDocument();
    expect(
      screen.getByText(/Recepción de traspasos de Corredoras/),
    ).toBeInTheDocument();
  });

  it("renderiza todos los teléfonos", () => {
    render(<ModalContact {...defaultProps} />);
    expect(screen.getByText("Teléfonos")).toBeInTheDocument();
    expect(screen.getByText(/Atención general/)).toBeInTheDocument();
    expect(screen.getByText(/Atención traspasos/)).toBeInTheDocument();
    expect(screen.getByText(/Atención dividendos/)).toBeInTheDocument();
    expect(screen.getByText(/Atención legales/)).toBeInTheDocument();
    expect(
      screen.getByText(/Supervisión Subgerencia Acciones/),
    ).toBeInTheDocument();
  });

  it("teléfonos tienen link tel:", () => {
    render(<ModalContact {...defaultProps} />);
    const telLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("tel:"));
    expect(telLinks).toHaveLength(5);
  });

  it("renderiza el email con mailto", () => {
    render(<ModalContact {...defaultProps} />);
    expect(screen.getByText("Email")).toBeInTheDocument();
    const emailLink = screen.getByText("acciones@sercor.cl");
    expect(emailLink).toHaveAttribute("href", "mailto:acciones@sercor.cl");
  });

  it("contiene botón de cierre", () => {
    render(<ModalContact {...defaultProps} />);
    expect(screen.getAllByRole("button").length).toBeGreaterThan(0);
  });

  it("llama onClose al hacer click en botón de cierre", () => {
    render(<ModalContact {...defaultProps} />);
    const closeButton = screen.getByRole("button");
    fireEvent.click(closeButton);
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it("llama onClose al hacer click en el overlay", () => {
    const { baseElement } = render(<ModalContact {...defaultProps} />);
    defaultProps.onClose.mockClear();
    const overlay = baseElement.querySelector(".flex.justify-center.items-center");
    if (overlay) {
      fireEvent.mouseDown(overlay);
      expect(defaultProps.onClose).toHaveBeenCalled();
    }
  });
});