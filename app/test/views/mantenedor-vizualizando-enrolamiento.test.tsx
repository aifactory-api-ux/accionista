import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetEnlistment = createApiMock();
const mockUpdateState = createApiMock();
const mockCreateInforme = createApiMock();
const mockGetInforme = createApiMock();

vi.mock("~/api/Enlistment.api", () => ({
  useGetEnlistment: () => mockGetEnlistment,
  useUpdateEnlistmentState: () => mockUpdateState,
}));

vi.mock("~/api/Sovos.api", () => ({
  useCreateInformeSovos: () => mockCreateInforme,
  useGetInformeSovos: () => mockGetInforme,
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

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span></div>
  ),
}));

import VizualizandoEnrolamiento from "~/routes/dashboard.mantenedor.vizualizando-solicitud-de-enrolamiento";

describe("Visualizando Solicitud de Enrolamiento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetEnlistment, createApiMock());
    Object.assign(mockUpdateState, createApiMock());
    Object.assign(mockCreateInforme, createApiMock());
    Object.assign(mockGetInforme, createApiMock());
  });

  it("renderiza el título", () => {
    render(<VizualizandoEnrolamiento />);
    expect(screen.getByText("Visualizando Solicitud de Enrolamiento")).toBeInTheDocument();
  });

  it("renderiza botón Volver atrás", () => {
    render(<VizualizandoEnrolamiento />);
    expect(screen.getByText("Volver atrás")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<VizualizandoEnrolamiento />);
    expect(mockGetEnlistment.execute).toHaveBeenCalled();
  });
});
