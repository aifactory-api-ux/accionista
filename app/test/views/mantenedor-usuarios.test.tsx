import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock, mockAccionistaUser } from "../helpers/viewMocks";
import React from "react";
import { AuthContext } from "~/contexts/ContextAuth";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetUsers = createApiMock();
const mockGetAllUsers = createApiMock();
const mockUpdateUser = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetUsers: () => mockGetUsers,
  useGetAllUsers: () => mockGetAllUsers,
  useUpdateUser: () => mockUpdateUser,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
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

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input type="date" /></div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead><tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr></thead>
    </table>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  Pagination: () => <div data-testid="pagination" />,
}));

import MantenedorUsuarios from "~/routes/dashboard.mantenedor.usuarios";

const createAdminWrapper = () => {
  const contextValue = {
    currentUser: {
      ...mockAccionistaUser,
      user: { ...mockAccionistaUser.user, rol: "Administrator", principal: true },
    },
    isLogged: true,
    logout: vi.fn(),
    signIn: vi.fn(),
    isLoading: false,
    fetchLoading: false,
    hasError: false,
    reset: vi.fn(),
    isAdmin: true,
    setIsOpenModalChangePassword: vi.fn(),
    isOpenModalChangePassword: false,
    authError: null,
  };
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
  return { Wrapper };
};

describe("Mantenedor de Usuarios", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetUsers, createApiMock());
    Object.assign(mockGetAllUsers, createApiMock());
    Object.assign(mockUpdateUser, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><MantenedorUsuarios /></Wrapper>);
    expect(screen.getByText("Mantenedor de usuarios")).toBeInTheDocument();
  });

  it("renderiza campos de filtro", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><MantenedorUsuarios /></Wrapper>);
    expect(screen.getByText("Estado")).toBeInTheDocument();
  });

  it("renderiza botón crear usuario administrador para admin principal", () => {
    const { Wrapper } = createAdminWrapper();
    render(<Wrapper><MantenedorUsuarios /></Wrapper>);
    expect(screen.getByText("Crear usuario administrador")).toBeInTheDocument();
  });
});
