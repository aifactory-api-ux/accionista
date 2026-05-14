import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ search: "", pathname: "/" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetEnlistments = createApiMock();
const mockAllEnlistments = createApiMock();
const mockSLEnlistments = createApiMock();

vi.mock("~/api/Enlistment.api", () => ({
  useGetUserEnlistments: () => mockGetEnlistments,
  useGetAllUserEnlistments: () => mockAllEnlistments,
  useGetSLUserEnlistments: () => mockSLEnlistments,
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
  InfoBox: ({ title }: any) => <div data-testid="info-box"><span>{title}</span></div>,
}));

import SolicitudesEnrolamiento from "~/routes/dashboard.mantenedor.solicitudes-de-enrolamiento";

describe("Solicitudes de Enrolamiento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetEnlistments, createApiMock());
    Object.assign(mockSLEnlistments, createApiMock());
  });

  it("renderiza el título", () => {
    render(<SolicitudesEnrolamiento />);
    expect(screen.getByText("Solicitud enrolamiento")).toBeInTheDocument();
  });

  it("renderiza las pestañas Accionista y Apoderado cuando hay datos consultados", () => {
    Object.assign(mockGetEnlistments, createApiMock({ isConsulted: true, success: true, data: { data: [], pagination: { totalPages: 1, currentPage: 1 } } }));
    render(<SolicitudesEnrolamiento />);
    expect(screen.getByText("Accionista")).toBeInTheDocument();
    expect(screen.getByText("Apoderado")).toBeInTheDocument();
  });

  it("renderiza el botón Buscar", () => {
    render(<SolicitudesEnrolamiento />);
    expect(screen.getByText("Buscar")).toBeInTheDocument();
  });
});
