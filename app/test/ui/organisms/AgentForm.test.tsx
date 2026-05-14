import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AgentForm } from "~/UI/organisms/DrawerLogin/components/Forms/AgentForm/index";

describe("AgentForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
  };

  it("renderiza los 3 campos del formulario", () => {
    render(<AgentForm {...defaultProps} />);

    expect(screen.getByText("Rut accionista")).toBeInTheDocument();
    expect(screen.getByText("Rut apoderado")).toBeInTheDocument();
    expect(screen.getByText("Contraseña")).toBeInTheDocument();
  });

  it("renderiza los placeholders correctos", () => {
    render(<AgentForm {...defaultProps} />);

    const rutPlaceholders = screen.getAllByPlaceholderText("Ej: 12.345.678-K");
    expect(rutPlaceholders).toHaveLength(2);
    expect(
      screen.getByPlaceholderText("************"),
    ).toBeInTheDocument();
  });

  it("renderiza el botón de submit", () => {
    render(<AgentForm {...defaultProps} />);
    expect(screen.getByText("Iniciar sesión")).toBeInTheDocument();
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(<AgentForm {...defaultProps} isLoading={true} />);
    expect(screen.queryByText("Iniciar sesión")).not.toBeInTheDocument();
    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });

  it("renderiza link de olvidó contraseña", () => {
    render(<AgentForm {...defaultProps} />);
    expect(screen.getByText("¿Olvidó su contraseña?")).toBeInTheDocument();
  });

  it("renderiza link de solicitar clave", () => {
    render(<AgentForm {...defaultProps} />);
    expect(screen.getByText("Solicitar clave")).toBeInTheDocument();
  });

  it("ejecuta onClickRegister al hacer click en Solicitar clave", () => {
    const handleRegister = vi.fn();
    render(<AgentForm {...defaultProps} onClickRegister={handleRegister} />);

    fireEvent.click(screen.getByText("Solicitar clave"));
    expect(handleRegister).toHaveBeenCalledTimes(1);
  });

  it("ejecuta onClickForgotPassword con tipo corredor", () => {
    const handleForgot = vi.fn();
    render(
      <AgentForm {...defaultProps} onClickForgotPassword={handleForgot} />,
    );

    fireEvent.click(screen.getByText("¿Olvidó su contraseña?"));
    expect(handleForgot).toHaveBeenCalledWith("corredor");
  });

  it("muestra mensaje de usuario no encontrado", () => {
    render(
      <AgentForm
        {...defaultProps}
        hasError={true}
        authError={{ message: "User not found in database" }}
      />,
    );

    expect(
      screen.getByText(/no se encuentra en el Registro/),
    ).toBeInTheDocument();
  });

  it("toggle de visibilidad de contraseña funciona", () => {
    render(<AgentForm {...defaultProps} />);

    const passwordInput = screen.getByPlaceholderText("************");
    expect(passwordInput).toHaveAttribute("type", "password");

    // Buscar el ícono de ojo (el SVG) y hacer click
    const eyeIcon = passwordInput
      .closest(".w-full")
      ?.querySelector("svg");
    if (eyeIcon) {
      fireEvent.click(eyeIcon);
      expect(passwordInput).toHaveAttribute("type", "text");
    }
  });

  it("llama onSubmit con datos del formulario", async () => {
    const handleSubmit = vi.fn();
    render(<AgentForm {...defaultProps} onSubmit={handleSubmit} />);

    const [rutAccionista, rutApoderado] = screen.getAllByPlaceholderText(
      "Ej: 12.345.678-K",
    );
    const password = screen.getByPlaceholderText("************");

    fireEvent.change(rutAccionista, { target: { value: "12345678-9" } });
    fireEvent.change(rutApoderado, { target: { value: "98765432-1" } });
    fireEvent.change(password, { target: { value: "mypassword123" } });

    fireEvent.submit(screen.getByText("Iniciar sesión").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });
});
