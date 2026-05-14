import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetSelectLegal = createApiMock();
const mockGetLegalSituations = createApiMock();

vi.mock("~/api", () => ({
  useGetSelectDataLegalSituations: () => mockGetSelectLegal,
  useGetLegalSituations: () => mockGetLegalSituations,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Select/SimpleSelect", () => ({
  default: ({ title, onSelect, ...props }: any) => (
    <div><label>{title}</label><select {...props} /></div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message, type }: any) => (
    <div data-testid={`info-box-${type || "default"}`}>
      <span>{title}</span>
      <span>{message}</span>
    </div>
  ),
}));

vi.mock("~/UI/organisms/Tables/BasicTable", () => ({
  default: ({ data }: any) => (
    <table data-testid="basic-table">
      <thead>
        <tr>{data.columns.map((c: any) => <th key={c.key}>{c.head}</th>)}</tr>
      </thead>
    </table>
  ),
}));

import SituacionLegal from "~/routes/dashboard.consultas.situacion-legal-de-las-acciones";

describe("Situación Legal de las Acciones", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetSelectLegal, createApiMock());
    Object.assign(mockGetLegalSituations, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(screen.getByText("Situación legal de las acciones")).toBeInTheDocument();
  });

  it("renderiza selector de empresa y botón buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });

  it("llama a execute para cargar empresas al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(mockGetSelectLegal.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está consultando", () => {
    Object.assign(mockGetLegalSituations, createApiMock({ loading: true }));

    const { Wrapper } = createAuthWrapper();
    const { container } = render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("no muestra tabla ni mensaje si no hay datos", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(screen.queryByTestId("basic-table")).not.toBeInTheDocument();
    expect(screen.queryByTestId("info-box-success")).not.toBeInTheDocument();
  });

  it("muestra mensaje de éxito cuando todas las acciones están libres (1 registro)", () => {
    Object.assign(mockGetLegalSituations, createApiMock({
      success: true,
      data: [{ empresa: "Empresa A", serie: "A", totacc: 100, gravamen: "NO", totaccgrav: "0" }],
    }));

    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(screen.getByTestId("info-box-success")).toBeInTheDocument();
    expect(screen.getByText("Se encuentran libre de gravámenes u otras prohibiciones")).toBeInTheDocument();
  });

  it("muestra tabla cuando hay gravámenes", () => {
    Object.assign(mockGetLegalSituations, createApiMock({
      success: true,
      data: [
        { empresa: "Empresa A", serie: "A", totacc: 100, gravamen: "SI", totaccgrav: "50" },
        { empresa: "Empresa B", serie: "B", totacc: 200, gravamen: "NO", totaccgrav: "0" },
      ],
    }));

    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><SituacionLegal /></Wrapper>);
    expect(screen.getByTestId("basic-table")).toBeInTheDocument();
    expect(screen.getByText("GRAVÁMEN")).toBeInTheDocument();
  });
});
