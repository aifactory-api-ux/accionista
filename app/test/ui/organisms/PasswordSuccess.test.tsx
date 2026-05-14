import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PasswordSuccess } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/PasswordSuccess";

describe("PasswordSuccess", () => {
  it("muestra mensaje de éxito", () => {
    render(<PasswordSuccess onSuccess={vi.fn()} />);
    expect(
      screen.getByText("¡Su contraseña ha sido creada con éxito!"),
    ).toBeInTheDocument();
  });

  it("renderiza botón 'Iniciar sesión'", () => {
    render(<PasswordSuccess onSuccess={vi.fn()} />);
    expect(screen.getByText("Iniciar sesión")).toBeInTheDocument();
  });

  it("ejecuta onSuccess al hacer click en 'Iniciar sesión'", () => {
    const handleSuccess = vi.fn();
    render(<PasswordSuccess onSuccess={handleSuccess} />);

    fireEvent.click(screen.getByText("Iniciar sesión"));
    expect(handleSuccess).toHaveBeenCalledTimes(1);
  });
});
