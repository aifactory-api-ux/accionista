import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SimpleInput from "~/UI/atoms/Input/SimpleInput";

describe("SimpleInput", () => {
  it("renderiza con título", () => {
    render(<SimpleInput title="Email" />);
    expect(screen.getByText("Email")).toBeInTheDocument();
  });

  it("renderiza el placeholder", () => {
    render(<SimpleInput title="Nombre" placeholder="Ingrese su nombre" />);
    expect(screen.getByPlaceholderText("Ingrese su nombre")).toBeInTheDocument();
  });

  it("muestra mensaje de error cuando hasError tiene message", () => {
    render(
      <SimpleInput
        title="RUT"
        hasError={{ type: "error", message: "RUT inválido" }}
      />,
    );
    expect(screen.getByText("RUT inválido")).toBeInTheDocument();
  });

  it("muestra hint cuando no hay error", () => {
    render(<SimpleInput title="Email" hint="Ejemplo: user@mail.com" />);
    expect(screen.getByText("Ejemplo: user@mail.com")).toBeInTheDocument();
  });

  it("no muestra hint cuando hay error con mensaje", () => {
    render(
      <SimpleInput
        title="Email"
        hint="Ejemplo: user@mail.com"
        hasError={{ type: "error", message: "Campo requerido" }}
      />,
    );
    expect(screen.queryByText("Ejemplo: user@mail.com")).not.toBeInTheDocument();
    expect(screen.getByText("Campo requerido")).toBeInTheDocument();
  });

  it("ejecuta onChange al escribir", () => {
    const handleChange = vi.fn();
    render(<SimpleInput title="Nombre" onChange={handleChange} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "test" } });
    expect(handleChange).toHaveBeenCalled();
  });

  it("aplica disabled correctamente", () => {
    render(<SimpleInput title="Nombre" disabled />);
    const input = screen.getByRole("textbox");
    expect(input).toBeDisabled();
  });

  it("aplica readonly correctamente", () => {
    render(<SimpleInput title="Nombre" readonly />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("readOnly");
  });

  it("renderiza endIcon", () => {
    render(
      <SimpleInput
        title="Password"
        endIcon={<span data-testid="icon">icon</span>}
      />,
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("aplica clases de error en el input", () => {
    render(
      <SimpleInput
        title="RUT"
        hasError={{ type: "error", message: "Error" }}
      />,
    );
    const input = screen.getByRole("textbox");
    expect(input.className).toContain("border-bor-error");
  });
});
