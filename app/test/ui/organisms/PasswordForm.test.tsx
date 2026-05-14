import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { PasswordForm } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/PasswordForm";

// Mock the API hook
const mockExecute = vi.fn();
vi.mock("~/api/Parameters.api", () => ({
  useGetParameterByCode: () => ({
    execute: mockExecute,
    data: JSON.stringify({
      password_length: 9,
      security_level: "media",
    }),
    loading: false,
    error: false,
  }),
}));

describe("PasswordForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
    isLoading: false,
  };

  it("renderiza los campos de contraseña", () => {
    render(<PasswordForm {...defaultProps} />);
    expect(screen.getByText("Nueva contraseña")).toBeInTheDocument();
    expect(screen.getByText("Repita su contraseña")).toBeInTheDocument();
  });

  it("renderiza los placeholders", () => {
    render(<PasswordForm {...defaultProps} />);
    const inputs = screen.getAllByPlaceholderText("*************");
    expect(inputs).toHaveLength(2);
  });

  it("renderiza el botón Aceptar", () => {
    render(<PasswordForm {...defaultProps} />);
    expect(screen.getByText("Aceptar")).toBeInTheDocument();
  });

  it("muestra las reglas de validación de contraseña", () => {
    render(<PasswordForm {...defaultProps} />);
    expect(
      screen.getByText("Debe contener al menos una mayúscula"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Debe contener números/)).toBeInTheDocument();
    expect(
      screen.getByText(/Debe tener al menos \d+ caracteres/),
    ).toBeInTheDocument();
  });

  it("toggle de visibilidad de contraseña funciona", () => {
    render(<PasswordForm {...defaultProps} />);
    const passwordInputs = screen.getAllByPlaceholderText("*************");
    const passwordInput = passwordInputs[0];

    expect(passwordInput).toHaveAttribute("type", "password");

    const eyeIcon = passwordInput.closest(".w-full")?.querySelector("svg");
    if (eyeIcon) {
      fireEvent.click(eyeIcon);
      expect(passwordInput).toHaveAttribute("type", "text");
    }
  });

  it("muestra mensaje de error personalizado", () => {
    render(
      <PasswordForm
        {...defaultProps}
        errorMessage="You cannot use a previously used password"
      />,
    );

    expect(
      screen.getByText("No puede usar una contraseña previamente utilizada"),
    ).toBeInTheDocument();
  });

  it("muestra mensaje de token expirado", () => {
    render(
      <PasswordForm
        {...defaultProps}
        errorMessage="Activation token expired"
      />,
    );

    expect(
      screen.getByText("El token de activación ha expirado"),
    ).toBeInTheDocument();
  });

  it("deshabilita botón cuando isLoading es true", () => {
    render(<PasswordForm {...defaultProps} isLoading={true} />);
    const button = document.querySelector("button[type='submit']");
    expect(button).toBeDisabled();
    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });

  it("llama onSubmit al enviar formulario con contraseñas válidas", async () => {
    const handleSubmit = vi.fn();
    render(<PasswordForm {...defaultProps} onSubmit={handleSubmit} />);

    const [password, confirmPassword] =
      screen.getAllByPlaceholderText("*************");
    fireEvent.change(password, { target: { value: "Password1!" } });
    fireEvent.change(confirmPassword, { target: { value: "Password1!" } });

    fireEvent.submit(screen.getByText("Aceptar").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });

  it("solicita parámetros de política de contraseña al montar", () => {
    render(<PasswordForm {...defaultProps} />);
    expect(mockExecute).toHaveBeenCalledWith({
      params: { code: "passwordPolicy" },
    });
  });
});
