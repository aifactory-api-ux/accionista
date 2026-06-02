import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LoginAuditorForm } from "~/UI/organisms/DrawerLogin/components/Forms/LoginAuditorForm";

describe("LoginAuditorForm", () => {
  const mockOnSubmit = vi.fn();
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderForm = (props: Partial<Parameters<typeof LoginAuditorForm>[0]> = {}) =>
    render(
      <LoginAuditorForm
        onSubmit={mockOnSubmit}
        onClose={mockOnClose}
        {...props}
      />,
    );

  it("renderiza los campos Rut Auditor y Contraseña Auditor", () => {
    renderForm();
    expect(screen.getByText("Rut Auditor")).toBeInTheDocument();
    expect(screen.getByText("Contraseña Auditor")).toBeInTheDocument();
  });

  it("renderiza el botón Iniciar sesión", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it("renderiza el botón de cerrar (X)", () => {
    renderForm();
    const closeBtn = screen.getByRole("button", { name: "" });
    expect(closeBtn).toBeInTheDocument();
  });

  it("llama onClose al presionar el botón X", () => {
    renderForm();
    const buttons = screen.getAllByRole("button");
    const closeBtn = buttons.find((b) => b.className.includes("absolute"));
    fireEvent.click(closeBtn!);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("no llama onSubmit si rut está vacío", async () => {
    renderForm();
    const submitBtn = screen.getByRole("button", { name: /iniciar sesión/i });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  it("no llama onSubmit si contraseña está vacía", async () => {
    renderForm();
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "12.345.678-9" } });
    const submitBtn = screen.getByRole("button", { name: /iniciar sesión/i });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  it("llama onSubmit con rut y password correctos", async () => {
    renderForm();
    const [rutInput] = screen.getAllByRole("textbox");
    fireEvent.change(rutInput, { target: { value: "12.345.678-9" } });

    const passwordInput = document.querySelector("input[type='password']") as HTMLInputElement;
    fireEvent.change(passwordInput!, { target: { value: "miPassword123" } });

    const submitBtn = screen.getByRole("button", { name: /iniciar sesión/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        rut: "12.345.678-9",
        password: "miPassword123",
      });
    });
  });

  it("muestra spinner cuando isLoading es true", () => {
    renderForm({ isLoading: true });
    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
    expect(screen.queryByText("Iniciar sesión")).not.toBeInTheDocument();
  });

  it("alterna visibilidad de contraseña al hacer click en el ícono ojo", () => {
    renderForm();
    const passwordInput = document.querySelector("input[type='password']");
    expect(passwordInput).toBeInTheDocument();

    // El primer ícono SVG dentro del endIcon toggle el estado
    const svgIcons = document.querySelectorAll("svg");
    // Encuentra el ícono de ojo (dentro del campo de contraseña)
    const eyeIcon = Array.from(svgIcons).find((svg) =>
      svg.closest("[class*='cursor-pointer']"),
    );
    if (eyeIcon) {
      fireEvent.click(eyeIcon);
      // Después del click, el input debería ser type text
      const textInput = document.querySelector("input[type='text']");
      expect(textInput).toBeInTheDocument();
    }
  });

  it("vuelve a ocultar la contraseña al hacer click en ícono ojo cerrado", async () => {
    renderForm();
    const svgIcons = document.querySelectorAll("svg");
    const eyeIcon = Array.from(svgIcons).find((svg) =>
      svg.closest("[class*='cursor-pointer']"),
    );
    if (eyeIcon) {
      fireEvent.click(eyeIcon); // mostrar
      const svgIcons2 = document.querySelectorAll("svg");
      const eyeOffIcon = Array.from(svgIcons2).find((svg) =>
        svg.closest("[class*='cursor-pointer']"),
      );
      if (eyeOffIcon) {
        fireEvent.click(eyeOffIcon); // ocultar
        const passInput = document.querySelector("input[type='password']");
        expect(passInput).toBeInTheDocument();
      }
    }
  });

  it("muestra error visual cuando hasError es true", () => {
    renderForm({ hasError: true });
    expect(document.querySelector("[class*='error']") || document.querySelector("[class*='Error']")).toBeTruthy();
  });

  it("NO tiene enlace de '¿Olvidó su contraseña?'", () => {
    renderForm();
    expect(screen.queryByText(/olvidó su contraseña/i)).not.toBeInTheDocument();
  });

  it("NO tiene tabs de Accionistas/Apoderado", () => {
    renderForm();
    expect(screen.queryByText("Accionistas")).not.toBeInTheDocument();
    expect(screen.queryByText("Apoderado")).not.toBeInTheDocument();
  });

  it("muestra el logo de SerCor", () => {
    renderForm();
    expect(screen.getByAltText("logo")).toBeInTheDocument();
  });
});
