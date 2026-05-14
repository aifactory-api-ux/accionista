import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { IdentificationForm } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/IdentificationForm";

describe("IdentificationForm", () => {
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

  it("renderiza el campo de RUT", () => {
    render(<IdentificationForm {...defaultProps} />);
    expect(screen.getByText("Rut")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Ej: 12.345.678-K"),
    ).toBeInTheDocument();
  });

  it("renderiza el checkbox de Extranjero", () => {
    render(<IdentificationForm {...defaultProps} />);
    expect(screen.getByText("Extranjero")).toBeInTheDocument();
  });

  it("renderiza el botón Siguiente", () => {
    render(<IdentificationForm {...defaultProps} />);
    expect(screen.getByText("Siguiente")).toBeInTheDocument();
  });

  it("muestra campo de pasaporte cuando se marca Extranjero", async () => {
    render(<IdentificationForm {...defaultProps} />);

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(screen.getByText("N° Pasaporte")).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("N° Pasaporte"),
      ).toBeInTheDocument();
    });
  });

  it("muestra mensaje cuando el RUT no existe", () => {
    render(
      <IdentificationForm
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
  });

  it("muestra 'Volver' cuando el RUT no existe", () => {
    render(
      <IdentificationForm
        {...defaultProps}
        rutStates={{
          ...defaultProps.rutStates,
          isConsulted: true,
          isExist: false,
          isUserExist: false,
        }}
      />,
    );

    expect(screen.getByText("Volver")).toBeInTheDocument();
    expect(screen.queryByText("Siguiente")).not.toBeInTheDocument();
  });

  it("muestra mensaje cuando el RUT ya está registrado", () => {
    render(
      <IdentificationForm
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

  it("muestra 'Volver' cuando hay errorMessage", () => {
    render(
      <IdentificationForm
        {...defaultProps}
        errorMessage="Error personalizado"
      />,
    );

    expect(screen.getByText("Volver")).toBeInTheDocument();
    expect(screen.getByText("Error personalizado")).toBeInTheDocument();
  });

  it("ejecuta onReset al hacer click en Volver", () => {
    const handleReset = vi.fn();
    render(
      <IdentificationForm
        {...defaultProps}
        onReset={handleReset}
        errorMessage="Error"
      />,
    );

    fireEvent.click(screen.getByText("Volver"));
    expect(handleReset).toHaveBeenCalledTimes(1);
  });

  it("llama onSubmit al enviar el formulario con datos", async () => {
    const handleSubmit = vi.fn();
    render(<IdentificationForm {...defaultProps} onSubmit={handleSubmit} />);

    const rutInput = screen.getByPlaceholderText("Ej: 12.345.678-K");
    fireEvent.change(rutInput, { target: { value: "12345678-9" } });

    fireEvent.submit(screen.getByText("Siguiente").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(
      <IdentificationForm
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
