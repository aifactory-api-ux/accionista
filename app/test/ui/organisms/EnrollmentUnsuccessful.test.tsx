import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EnrollmentUnsuccessful } from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/EnrollmentUnsuccessful";

// Mock the API hook
vi.mock("~/store/dashboard.api", () => ({
  useGetContactInformation: () => ({
    execute: vi.fn(),
    data: {
      data: [
        { valor: "<p>Lunes a Viernes 9:00 a 17:00</p>" },
        { valor: "<p>Lunes a Viernes 9:00 a 14:00</p>" },
      ],
    },
    loading: false,
    error: false,
  }),
}));

describe("EnrollmentUnsuccessful", () => {
  it("renderiza el título por defecto", () => {
    render(<EnrollmentUnsuccessful />);
    expect(screen.getByText("Enrolamiento no exitoso")).toBeInTheDocument();
  });

  it("renderiza errorMessage como título cuando se proporciona", () => {
    render(
      <EnrollmentUnsuccessful errorMessage="Su usuario ha sido bloqueado" />,
    );
    expect(
      screen.getByText("Su usuario ha sido bloqueado"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Enrolamiento no exitoso"),
    ).not.toBeInTheDocument();
  });

  it("muestra información de contacto", () => {
    render(<EnrollmentUnsuccessful />);
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("acciones@sercor.cl")).toBeInTheDocument();
    expect(screen.getByText("Teléfonos")).toBeInTheDocument();
    expect(screen.getByText(/Atención general/)).toBeInTheDocument();
    expect(screen.getByText("Dirección")).toBeInTheDocument();
    expect(screen.getByText(/Av. El Golf 140/)).toBeInTheDocument();
  });

  it("muestra botón 'Volver a intentar' cuando intentos < 3", () => {
    render(
      <EnrollmentUnsuccessful
        currentEnrollmentAttemps={1}
        onClickTryAgain={vi.fn()}
      />,
    );
    expect(screen.getByText("Volver a intentar")).toBeInTheDocument();
  });

  it("oculta botón 'Volver a intentar' cuando intentos >= 3", () => {
    render(<EnrollmentUnsuccessful currentEnrollmentAttemps={3} />);
    expect(
      screen.queryByText("Volver a intentar"),
    ).not.toBeInTheDocument();
  });

  it("ejecuta onClickTryAgain al hacer click", () => {
    const handleTryAgain = vi.fn();
    render(
      <EnrollmentUnsuccessful
        currentEnrollmentAttemps={0}
        onClickTryAgain={handleTryAgain}
      />,
    );

    fireEvent.click(screen.getByText("Volver a intentar"));
    expect(handleTryAgain).toHaveBeenCalledTimes(1);
  });
});
