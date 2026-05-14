import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { IdentificationAgentForm } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/IdentificationAgentForm";

// Mock Remix
vi.mock("@remix-run/react", () => ({
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

describe("IdentificationAgentForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
    onReset: vi.fn(),
    rutStates: {
      isLoading: false,
      isConsulted: false,
      isExist: false,
      isUserExist: false,
      HasUserFolio: false,
      isUserRegistered: false,
    },
  };

  it("renderiza los campos de Rut accionista y Rut apoderado", () => {
    render(<IdentificationAgentForm {...defaultProps} />);
    expect(screen.getByText("Rut accionista")).toBeInTheDocument();
    expect(screen.getByText("Rut apoderado")).toBeInTheDocument();
  });

  it("renderiza los placeholders correctos", () => {
    render(<IdentificationAgentForm {...defaultProps} />);
    const inputs = screen.getAllByPlaceholderText("Ej: 12.345.678-K");
    expect(inputs).toHaveLength(2);
  });

  it("renderiza el botón Siguiente", () => {
    render(<IdentificationAgentForm {...defaultProps} />);
    expect(screen.getByText("Siguiente")).toBeInTheDocument();
  });

  it("muestra mensaje cuando el RUT no existe", () => {
    render(
      <IdentificationAgentForm
        {...defaultProps}
        rutStates={{
          ...defaultProps.rutStates,
          isConsulted: true,
          isExist: false,
          isUserExist: false,
        }}
      />,
    );

    expect(
      screen.getByText(/no se encuentra en el registro de accionistas/),
    ).toBeInTheDocument();
    expect(screen.getByText("Volver")).toBeInTheDocument();
  });

  it("muestra mensaje cuando el RUT ya está registrado", () => {
    render(
      <IdentificationAgentForm
        {...defaultProps}
        rutStates={{
          ...defaultProps.rutStates,
          isConsulted: true,
          isExist: true,
          isUserExist: true,
          isUserRegistered: true,
        }}
      />,
    );

    expect(
      screen.getByText("El RUT ya se encuentra registrado"),
    ).toBeInTheDocument();
  });

  it("muestra errorMessage personalizado", () => {
    render(
      <IdentificationAgentForm
        {...defaultProps}
        errorMessage="Usuario bloqueado"
      />,
    );

    expect(screen.getByText("Usuario bloqueado")).toBeInTheDocument();
    expect(screen.getByText("Volver")).toBeInTheDocument();
  });

  it("ejecuta onReset al hacer click en Volver", () => {
    const handleReset = vi.fn();
    render(
      <IdentificationAgentForm
        {...defaultProps}
        onReset={handleReset}
        errorMessage="Error"
      />,
    );

    fireEvent.click(screen.getByText("Volver"));
    expect(handleReset).toHaveBeenCalledTimes(1);
  });

  it("llama onSubmit con datos del formulario", async () => {
    const handleSubmit = vi.fn();
    render(
      <IdentificationAgentForm {...defaultProps} onSubmit={handleSubmit} />,
    );

    const [rutAccionista, rutApoderado] = screen.getAllByPlaceholderText(
      "Ej: 12.345.678-K",
    );
    fireEvent.change(rutAccionista, { target: { value: "12345678-9" } });
    fireEvent.change(rutApoderado, { target: { value: "98765432-1" } });

    fireEvent.submit(screen.getByText("Siguiente").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(
      <IdentificationAgentForm
        {...defaultProps}
        rutStates={{
          ...defaultProps.rutStates,
          isLoading: true,
        }}
      />,
    );

    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });
});
