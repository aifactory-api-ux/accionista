import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Button from "~/UI/atoms/Button/Button";

describe("Button", () => {
  it("renderiza con children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("renderiza con label", () => {
    render(<Button label="Mi botón" />);
    expect(screen.getByText("Mi botón")).toBeInTheDocument();
  });

  it("ejecuta onClick al hacer click", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click</Button>);

    fireEvent.click(screen.getByText("Click"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("no ejecuta onClick cuando está disabled", () => {
    const handleClick = vi.fn();
    render(
      <Button onClick={handleClick} disabled>
        Click
      </Button>,
    );

    fireEvent.click(screen.getByText("Click"));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("aplica clase de disabled cuando está disabled", () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button.className).toContain("cursor-not-allowed");
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.queryByText("Loading")).not.toBeInTheDocument();
    expect(document.querySelector(".loader-spinner")).toBeInTheDocument();
  });

  it("tiene type button por defecto", () => {
    render(<Button>Test</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("acepta type submit", () => {
    render(<Button type="submit">Submit</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("aplica clases de border y rounded", () => {
    render(
      <Button border rounded="xl">
        Styled
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.className).toContain("border-2");
    expect(button.className).toContain("rounded-xl");
  });
});
