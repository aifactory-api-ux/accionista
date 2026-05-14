import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetCompanies = createApiMock();
const mockGetById = createApiMock();
const mockPut = createApiMock();
const mockGetComById = createApiMock();
const mockSLCom = createApiMock();
const mockUpdateCom = createApiMock();
const mockGetMeetingById = createApiMock();
const mockSLMeeting = createApiMock();
const mockUpdateMeeting = createApiMock();

vi.mock("~/api/CertificateIssuanceControl", () => ({
  useGetCompanies: () => mockGetCompanies,
  useGetControlEmisionCertificadosById: () => mockGetById,
  usePutControlEmisionCertificados: () => mockPut,
}));

vi.mock("~/api/ShareholderCommunications.api", () => ({
  useGetComunicationById: () => mockGetComById,
  useSLComunications: () => mockSLCom,
  useUpdateComunication: () => mockUpdateCom,
}));

vi.mock("~/api/ShareholdersMeetingDate.api", () => ({
  useGetShareholdersMeetingDateById: () => mockGetMeetingById,
  useGetSLShareholdersMeetingDate: () => mockSLMeeting,
  useUpdateShareholdersMeetingDate: () => mockUpdateMeeting,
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

import EditandoControl from "~/routes/dashboard.mantenedor.editando-control-liberacion-certificados";

describe("Editando Control Liberación Certificados", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetCompanies, createApiMock());
    Object.assign(mockGetById, createApiMock());
    Object.assign(mockPut, createApiMock());
  });

  it("renderiza el título", () => {
    render(<EditandoControl />);
    expect(screen.getByText("Editando Control Liberación Certificados")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<EditandoControl />);
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });
});
