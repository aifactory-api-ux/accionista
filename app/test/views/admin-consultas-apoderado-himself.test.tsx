import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "?accionista=12345678-9&full_name=Test&rut2=98765432-1", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams("accionista=12345678-9&full_name=Test&rut2=98765432-1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

// Mock localStorage
Object.defineProperty(window, "localStorage", {
  value: { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() },
});

const mockShareholderConsultation = createApiMock();
const mockConsultaApoderado = createApiMock();

vi.mock("~/api/ShareholderConsultation", () => ({
  useGetShareholderConsultation: () => mockShareholderConsultation,
  useGetConsultaApoderado: () => mockConsultaApoderado,
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type={props.type || "button"}>{children}</button>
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

import AdminConsultasApoderadoHimself from "~/routes/dashboard.admin.consultas-apoderado-himself";

describe("Admin Consultas Apoderado (Himself)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderConsultation, createApiMock());
    Object.assign(mockConsultaApoderado, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasApoderadoHimself /></Wrapper>);
    expect(screen.getByText("Consultas apoderado")).toBeInTheDocument();
  });

  it("llama a las APIs al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasApoderadoHimself /></Wrapper>);
    expect(mockShareholderConsultation.execute).toHaveBeenCalled();
  });
});
