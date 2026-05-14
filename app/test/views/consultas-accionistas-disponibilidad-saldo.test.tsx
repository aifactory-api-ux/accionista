import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "?accionista=12345678-9&full_name=Test" }),
  useSearchParams: () => [new URLSearchParams("accionista=12345678-9&full_name=Test"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockShareholderConsultation = createApiMock();
const mockSLShareholderConsultation = createApiMock();

vi.mock("~/api/ShareholderConsultation", () => ({
  useShareholderConsultation: () => mockShareholderConsultation,
  useSLShareholderConsultation: () => mockSLShareholderConsultation,
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input {...props} /></div>
  ),
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span></div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead><tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr></thead>
    </table>
  ),
}));

import DisponibilidadSaldo from "~/routes/dashboard.consultas-accionistas.disponibilidad-de-saldo-de-acciones";

describe("Disponibilidad de Saldo de Acciones", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderConsultation, createApiMock());
    Object.assign(mockSLShareholderConsultation, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DisponibilidadSaldo /></Wrapper>);
    expect(screen.getByText("Disponibilidad de saldo de acciones")).toBeInTheDocument();
  });

  it("renderiza selector de empresa", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DisponibilidadSaldo /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DisponibilidadSaldo /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DisponibilidadSaldo /></Wrapper>);
    expect(mockSLShareholderConsultation.execute).toHaveBeenCalled();
  });

  it("no muestra tabla sin datos", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><DisponibilidadSaldo /></Wrapper>);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
  });
});
