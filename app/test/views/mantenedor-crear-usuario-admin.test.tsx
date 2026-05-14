import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockCreateUser = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useCreateUser: () => mockCreateUser,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

import CrearUsuarioAdmin from "~/routes/dashboard.mantenedor.crear-usuario-admin";

describe("Crear Usuario Administrador", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockCreateUser, createApiMock());
  });

  it("renderiza el título", () => {
    render(<CrearUsuarioAdmin />);
    expect(screen.getByText("Crear un usuario Administrador")).toBeInTheDocument();
  });

  it("renderiza los campos del formulario", () => {
    render(<CrearUsuarioAdmin />);
    expect(screen.getByText("RUT")).toBeInTheDocument();
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Apellido")).toBeInTheDocument();
    expect(screen.getByText("Correo Electrónico")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<CrearUsuarioAdmin />);
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });
});
