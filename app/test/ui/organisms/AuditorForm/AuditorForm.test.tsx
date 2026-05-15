import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuditorForm } from "~/UI/organisms/DrawerLogin/components/Forms/AuditorForm/index";

describe("AuditorForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
  };

  it("renderiza los 2 campos del formulario", () => {
    render(<AuditorForm {...defaultProps} />);

    expect(screen.getByText("Rut Auditor")).toBeInTheDocument();
    expect(screen.getByText("Contraseña Auditor")).toBeInTheDocument();
  });

  it("renderiza los placeholders correctos", () => {
    render(<AuditorForm {...defaultProps} />);

    expect(screen.getByPlaceholderText("Ej: 12.345.678-K")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("************")).toBeInTheDocument();
  });

  it("renderiza el botón de submit", () => {
    render(<AuditorForm {...defaultProps} />);
    expect(screen.getByText("Iniciar sesión")).toBeInTheDocument();
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(<AuditorForm {...defaultProps} isLoading={true} />);
    expect(screen.queryByText("Iniciar sesión")).not.toBeInTheDocument();
    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });

  it("no muestra links de olvidó contraseña o solicitar clave (auditor no tiene estos flujos)", () => {
    render(<AuditorForm {...defaultProps} />);
    expect(screen.queryByText("¿Olvidó su contraseña?")).not.toBeInTheDocument();
    expect(screen.queryByText("¿No posee clave?")).not.toBeInTheDocument();
  });

  it("toggle de visibilidad de contraseña funciona", () => {
    render(<AuditorForm {...defaultProps} />);

    const passwordInput = screen.getByPlaceholderText("************");
    expect(passwordInput).toHaveAttribute("type", "password");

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
    render(<AuditorForm {...defaultProps} onSubmit={handleSubmit} />);

    const rutInput = screen.getByPlaceholderText("Ej: 12.345.678-K");
    const password = screen.getByPlaceholderText("************");

    fireEvent.change(rutInput, { target: { value: "12345678-9" } });
    fireEvent.change(password, { target: { value: "mypassword123" } });

    fireEvent.submit(screen.getByText("Iniciar sesión").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });

  it("valida que el campo rut es requerido", async () => {
    const handleSubmit = vi.fn();
    render(<AuditorForm {...defaultProps} onSubmit={handleSubmit} />);

    const password = screen.getByPlaceholderText("************");
    fireEvent.change(password, { target: { value: "mypassword123" } });

    fireEvent.submit(screen.getByText("Iniciar sesión").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it("valida que el campo password es requerido", async () => {
    const handleSubmit = vi.fn();
    render(<AuditorForm {...defaultProps} onSubmit={handleSubmit} />);

    const rutInput = screen.getByPlaceholderText("Ej: 12.345.678-K");
    fireEvent.change(rutInput, { target: { value: "12345678-9" } });

    fireEvent.submit(screen.getByText("Iniciar sesión").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it("muestra mensaje de error cuando hasError es true", () => {
    render(<AuditorForm {...defaultProps} hasError={true} />);

    expect(screen.getAllByText("Ha ocurrido un error")).toHaveLength(2);
  });
});