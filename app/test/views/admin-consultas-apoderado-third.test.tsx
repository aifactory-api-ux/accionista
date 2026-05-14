import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createAuthWrapper, createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "?accionista=12345678-9&full_name=Test&rut2=98765432-1" }),
  useSearchParams: () => [new URLSearchParams("accionista=12345678-9&full_name=Test&rut2=98765432-1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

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

import AdminConsultasApoderadoThird from "~/routes/dashboard.admin.consultas-apoderado-third";

describe("Admin Consultas Apoderado (Third Party)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockShareholderConsultation, createApiMock());
    Object.assign(mockConsultaApoderado, createApiMock());
  });

  it("renderiza el título", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasApoderadoThird /></Wrapper>);
    expect(screen.getByText("Consultas apoderado")).toBeInTheDocument();
  });

  it("llama a las APIs al montar", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasApoderadoThird /></Wrapper>);
    expect(mockShareholderConsultation.execute).toHaveBeenCalled();
  });

  it("renderiza campo de RUT Accionista", () => {
    const { Wrapper } = createAuthWrapper();
    render(<Wrapper><AdminConsultasApoderadoThird /></Wrapper>);
    expect(screen.getByText("RUT Accionista")).toBeInTheDocument();
  });
});
