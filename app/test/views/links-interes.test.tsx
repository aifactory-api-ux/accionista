import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { createApiMock } from "../helpers/viewMocks";

vi.mock("@remix-run/react", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

const mockGetLinks = createApiMock();

vi.mock("~/api/LinkInterest.api", () => ({
  useGetLinkInterest: () => mockGetLinks,
}));

vi.mock("~/UI/atoms/Card/AnnouncementsCard", () => ({
  default: ({ title, href, backgroundImage }: any) => (
    <div data-testid={`card-${backgroundImage}`}><a href={href}>{title || backgroundImage}</a></div>
  ),
}));

vi.mock("~/UI/molecules/CarouselHorizontal/CarouselHorizontal", () => ({
  default: ({ images }: any) => <div data-testid="carousel">{images?.length ?? 0} items</div>,
}));

import LinksInteres from "~/routes/dashboard.links-de-interes";

describe("Links de Interés", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mockGetLinks, createApiMock());
  });

  it("renderiza el título", () => {
    render(<LinksInteres />);
    expect(screen.getByText(/Links de inter/i)).toBeInTheDocument();
  });

  it("llama a la API al montar", () => {
    render(<LinksInteres />);
    expect(mockGetLinks.execute).toHaveBeenCalled();
  });

  it("renderiza las tarjetas con links externos", () => {
    render(<LinksInteres />);
    expect(screen.getByTestId("card-/linksBackgrounds/santiago.svg")).toBeInTheDocument();
    expect(screen.getByTestId("card-/linksBackgrounds/cmf.svg")).toBeInTheDocument();
  });

  it("renderiza el carousel", () => {
    render(<LinksInteres />);
    expect(screen.getByTestId("carousel")).toBeInTheDocument();
  });
});
