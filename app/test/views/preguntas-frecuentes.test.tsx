import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetFAQ = createApiMock();

vi.mock("~/api/FrequentlyAskedQuestions.api", () => ({
  useGetFrequentlyAskedQuestions: () => mockGetFAQ,
}));

vi.mock("~/UI/atoms/Tab/SimpleTab", () => ({
  default: ({ item }: any) => (
    <div data-testid="tab"><span>{item?.title}</span></div>
  ),
}));

vi.mock("~/UI/atoms/Button/Button", () => ({
  default: ({ children, onClick, href, ...props }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

import PreguntasFrecuentes from "~/routes/dashboard.preguntas-frecuentes";

describe("Preguntas Frecuentes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetFAQ, createApiMock());
  });

  it("renderiza el título", () => {
    render(<PreguntasFrecuentes />);
    expect(screen.getByText("Preguntas frecuentes")).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<PreguntasFrecuentes />);
    expect(mockGetFAQ.execute).toHaveBeenCalled();
  });

  it("muestra loader cuando está cargando", () => {
    Object.assign(mockGetFAQ, createApiMock({ loading: true }));
    const { container } = render(<PreguntasFrecuentes />);
    expect(container.querySelector(".loader")).toBeInTheDocument();
  });

  it("muestra sección de dudas con email", () => {
    render(<PreguntasFrecuentes />);
    expect(screen.getByText("acciones@sercor.cl")).toBeInTheDocument();
  });

  it("renderiza las preguntas cuando hay datos", () => {
    Object.assign(mockGetFAQ, createApiMock({
      data: {
        preguntas: [{ title: "¿Cómo cambio mi clave?", content: "Desde el menú", documento: "" }],
        archivosFrecuentes: [],
      },
    }));
    render(<PreguntasFrecuentes />);
    expect(screen.getByText("¿Cómo cambio mi clave?")).toBeInTheDocument();
  });
});
