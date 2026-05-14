import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockShareholderConsultation = createApiMock();

vi.mock("~/api/ShareholderConsultation", () => ({
  useGetShareholderConsultation: () => mockShareholderConsultation,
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

import AdminConsultasAccionistas from "~/routes/dashboard.admin.consultas-accionistas.";

describe("Admin Consultas Accionistas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderConsultation, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasAccionistas /></Wrapper>);
    expect(screen.getByText("Consultas accionista")).toBeInTheDocument();
  });

  it("renderiza el campo de RUT", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasAccionistas /></Wrapper>);
    expect(screen.getByText("RUT")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasAccionistas /></Wrapper>);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });
});
