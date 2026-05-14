import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "?id=1", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetRequestChangeById = createApiMock();

vi.mock("~/api/Users.api", () => ({
  useGetRequestChangesById: () => mockGetRequestChangeById,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
  ),
}));

vi.mock("~/UI/atoms/Input/SimpleInput", () => ({
  default: ({ title, disabled, ...props }: any) => (
    <div data-testid={`input-${title}`}><label>{title}</label><input disabled={disabled} /></div>
  ),
}));

vi.mock("~/UI/atoms/DatePicker/DatePicket", () => ({
  default: ({ title, ...props }: any) => (
    <div><label>{title}</label><input type="date" /></div>
  ),
}));

vi.mock("~/UI/molecules", () => ({
  InfoBox: ({ title, message }: any) => (
    <div data-testid="info-box"><span>{title}</span><span>{message}</span></div>
  ),
}));

import VizualizandoModifDatos from "~/routes/dashboard.mantenedor.vizualizando-solicitud-de-modif-datos";

describe("Visualizando Solicitud de Modificación de Datos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetRequestChangeById, createApiMock());
  });

  it("renderiza el título", () => {
    render(<VizualizandoModifDatos />);
    expect(screen.getByText("Visualizando solicitud de modificación de datos")).toBeInTheDocument();
  });

  it("muestra info box sobre campos destacados", () => {
    render(<VizualizandoModifDatos />);
    expect(screen.getByText("Campos destacados en azul")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<VizualizandoModifDatos />);
    expect(mockGetRequestChangeById.execute).toHaveBeenCalled();
  });
});
