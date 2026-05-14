import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RutRegistered } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/RutRegistered";

describe("RutRegistered", () => {
  it("muestra mensaje de apoderados registrados", () => {
    render(<RutRegistered />);
    expect(
      screen.getByText(/El RUT indicado posee apoderado/),
    ).toBeInTheDocument();
  });

  it("muestra enlace para solicitar clave como apoderado", () => {
    render(<RutRegistered />);
    expect(
      screen.getByText(/favor solicite su clave como apoderado/),
    ).toBeInTheDocument();
  });

  it("muestra enlace para solicitar clave de accionista", () => {
    render(<RutRegistered />);
    expect(
      screen.getByText(/Si desea solicitar clave de accionista/),
    ).toBeInTheDocument();
  });

  it("ejecuta onClickAgent al hacer click en 'aquí' de apoderado", () => {
    const handleClickAgent = vi.fn();
    render(<RutRegistered onClickAgent={handleClickAgent} />);

    const buttons = screen.getAllByText("aquí");
    fireEvent.click(buttons[0]);
    expect(handleClickAgent).toHaveBeenCalledTimes(1);
  });

  it("ejecuta onClickShareholder al hacer click en 'aquí' de accionista", () => {
    const handleClickShareholder = vi.fn();
    render(<RutRegistered onClickShareholder={handleClickShareholder} />);

    const buttons = screen.getAllByText("aquí");
    fireEvent.click(buttons[1]);
    expect(handleClickShareholder).toHaveBeenCalledTimes(1);
  });
});
