import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { EmailForm } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/EmailForm";

describe("EmailForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
    verifyEmail: vi.fn(),
    userType: "accionista",
    emailState: {
      isExist: false,
      isConsulted: false,
      isLoading: false,
      currentEmail: "",
      hasEmail: false,
    },
    enlistmentState: {
      isLoading: false,
      isEnlisted: false,
      isError: false,
    },
  };

  it("renderiza el campo de email", () => {
    render(<EmailForm {...defaultProps} />);
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("nombre@ejemplo.com"),
    ).toBeInTheDocument();
  });

  it("renderiza el botón Siguiente", () => {
    render(<EmailForm {...defaultProps} />);
    expect(screen.getByText("Siguiente")).toBeInTheDocument();
  });

  it("el botón está deshabilitado cuando no hay email", () => {
    render(<EmailForm {...defaultProps} />);
    const button = screen.getByText("Siguiente").closest("button");
    expect(button).toBeDisabled();
  });

  it("muestra icono de check cuando el email existe", () => {
    render(
      <EmailForm
        {...defaultProps}
        emailState={{
          ...defaultProps.emailState,
          isConsulted: true,
          isExist: true,
        }}
      />,
    );

    expect(screen.getByAltText("check-icon")).toBeInTheDocument();
  });

  it("muestra spinner cuando se está verificando el email", () => {
    render(
      <EmailForm
        {...defaultProps}
        emailState={{
          ...defaultProps.emailState,
          isLoading: true,
        }}
      />,
    );

    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });

  it("llama onSubmit al enviar el formulario", async () => {
    const handleSubmit = vi.fn();
    render(<EmailForm {...defaultProps} onSubmit={handleSubmit} />);

    const emailInput = screen.getByPlaceholderText("nombre@ejemplo.com");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });

    fireEvent.submit(screen.getByText("Siguiente").closest("form")!);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });

  it("muestra spinner en botón cuando enlistmentState.isLoading", () => {
    render(
      <EmailForm
        {...defaultProps}
        enlistmentState={{
          ...defaultProps.enlistmentState,
          isLoading: true,
        }}
      />,
    );

    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });
});
