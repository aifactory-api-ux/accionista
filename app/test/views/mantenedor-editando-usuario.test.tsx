import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetUserById = createApiMock();
const mockUpdateUser = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetUserById: () => mockGetUserById,
  useUpdateUser: () => mockUpdateUser,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, disabled, ...props }: any) => (
    <div data-testid={`input-${title}`}><label>{title}</label><input disabled={disabled} {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

import EditandoUsuario from "~/routes/dashboard.mantenedor.editando-usuario";

describe("Editando Usuario", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetUserById, createApiMock());
    Object.assign(mockUpdateUser, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><EditandoUsuario /></Wrapper>);
    expect(screen.getByText("Editando un usuario")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><EditandoUsuario /></Wrapper>);
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><EditandoUsuario /></Wrapper>);
    expect(mockGetUserById.execute).toHaveBeenCalled();
  });
});
