import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Steps,
  FormRegisterSteps,
} from "~/UI/organisms/DrawerLogin/components/Forms/RegisterForm/RegisterMainForm";

describe("Steps", () => {
  const shareholderOptions = [
    { label: "Rut accionista", value: "identification-form", number: 1 },
    {
      label: "Validación identidad biométrica",
      value: "toc-form",
      number: 2,
    },
    { label: "Ingrese su correo", value: "email-form", number: 3 },
    { label: "Crear contraseña", value: "password-form", number: 4 },
  ];

  it("renderiza todos los números de paso", () => {
    render(<Steps options={shareholderOptions} currentStep="toc-form" />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("muestra el label solo del paso activo", () => {
    render(
      <Steps
        options={shareholderOptions}
        currentStep="identification-form"
      />,
    );
    expect(screen.getByText("Rut accionista")).toBeInTheDocument();
    expect(
      screen.queryByText("Validación identidad biométrica"),
    ).not.toBeInTheDocument();
  });

  it("muestra label del paso activo correcto al cambiar de paso", () => {
    render(<Steps options={shareholderOptions} currentStep="email-form" />);
    expect(screen.getByText("Ingrese su correo")).toBeInTheDocument();
    expect(screen.queryByText("Rut accionista")).not.toBeInTheDocument();
  });

  it("renderiza sin opciones por defecto", () => {
    const { container } = render(<Steps />);
    expect(container.querySelector(".flex.gap-\\[10px\\]")).toBeInTheDocument();
  });
});

describe("FormRegisterSteps enum", () => {
  it("tiene todos los pasos esperados", () => {
    expect(FormRegisterSteps.IDENTIFICATION).toBe("identification-form");
    expect(FormRegisterSteps.IDENTIFICATION_AGENT).toBe(
      "identification-agent-form",
    );
    expect(FormRegisterSteps.TOC).toBe("toc-form");
    expect(FormRegisterSteps.EMAIL).toBe("email-form");
    expect(FormRegisterSteps.PASSWORD).toBe("password-form");
    expect(FormRegisterSteps.ENROLLMENT_UNSUCCESSFUL).toBe(
      "enrollment-unsuccessful",
    );
    expect(FormRegisterSteps.RUT_REGISTERED).toBe("rut-registered");
    expect(FormRegisterSteps.VALIDATION_PROCESS).toBe("validation-process");
    expect(FormRegisterSteps.RUT_VALIDATIONS).toBe("rut-validations");
    expect(FormRegisterSteps.PASSWORD_SUCCESS).toBe("password-success");
  });
});
