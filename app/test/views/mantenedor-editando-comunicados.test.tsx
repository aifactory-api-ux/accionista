import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams("id=1"), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetById = createApiMock();
const mockSLCom = createApiMock();
const mockUpdate = createApiMock();
const mockGetMeetingById = createApiMock();
const mockSLMeeting = createApiMock();
const mockUpdateMeeting = createApiMock();

vi.mock("~/api/ShareholderCommunications.api", () => ({
  useGetComunicationById: () => mockGetById,
  useSLComunications: () => mockSLCom,
  useUpdateComunication: () => mockUpdate,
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

import EditandoComunicados from "~/routes/dashboard.mantenedor.editando-comunicados-al-accionista";

describe("Editando Comunicados al Accionista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetById, createApiMock());
    Object.assign(mockSLCom, createApiMock());
    Object.assign(mockUpdate, createApiMock());
  });

  it("renderiza el título", () => {
    render(<EditandoComunicados />);
    expect(screen.getByText("Editando comunicados al accionista")).toBeInTheDocument();
  });

  it("renderiza campos del formulario", () => {
    render(<EditandoComunicados />);
    expect(screen.getByText("Empresa")).toBeInTheDocument();
    expect(screen.getByText("Descripción")).toBeInTheDocument();
  });

  it("renderiza botones Cancelar y Guardar", () => {
    render(<EditandoComunicados />);
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });
});
