import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Pagination } from "~/UI/molecules/Pagination/Pagination";

describe("Pagination", () => {
  it("renderiza botones Anterior y Siguiente", () => {
    render(<Pagination pages={5} currentPage={1} />);
    expect(screen.getByText("Anterior")).toBeInTheDocument();
    expect(screen.getByText("Siguiente")).toBeInTheDocument();
  });

  it("muestra todas las páginas cuando hay 7 o menos", () => {
    render(<Pagination pages={5} currentPage={1} />);
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument();
    }
  });

  it("deshabilita Anterior en la primera página", () => {
    render(<Pagination pages={5} currentPage={1} />);
    expect(screen.getByText("Anterior")).toBeDisabled();
  });

  it("deshabilita Siguiente en la última página", () => {
    render(<Pagination pages={5} currentPage={5} />);
    expect(screen.getByText("Siguiente")).toBeDisabled();
  });

  it("llama onChangePage al hacer click en un número", () => {
    const handleChange = vi.fn();
    render(
      <Pagination pages={5} currentPage={1} onChangePage={handleChange} />,
    );

    fireEvent.click(screen.getByText("3"));
    expect(handleChange).toHaveBeenCalledWith(3);
  });

  it("navega a la página anterior", () => {
    const handleChange = vi.fn();
    render(
      <Pagination pages={5} currentPage={3} onChangePage={handleChange} />,
    );

    fireEvent.click(screen.getByText("Anterior"));
    expect(handleChange).toHaveBeenCalledWith(2);
  });

  it("navega a la página siguiente", () => {
    const handleChange = vi.fn();
    render(
      <Pagination pages={5} currentPage={3} onChangePage={handleChange} />,
    );

    fireEvent.click(screen.getByText("Siguiente"));
    expect(handleChange).toHaveBeenCalledWith(4);
  });

  it("muestra dots cuando hay muchas páginas (inicio)", () => {
    render(<Pagination pages={20} currentPage={1} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
  });

  it("muestra dots cuando la página actual está al final", () => {
    render(<Pagination pages={20} currentPage={20} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
  });

  it("muestra dots en ambos lados cuando está en el medio", () => {
    render(<Pagination pages={20} currentPage={10} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("9")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("11")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
  });
});
