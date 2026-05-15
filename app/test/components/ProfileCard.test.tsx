import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileCard } from "~/src/components/ProfileCard";
import { AuditorProfile } from "~/src/types/models";

describe("ProfileCard", () => {
  const mockProfile: AuditorProfile = {
    id: 1,
    full_name: "Ana Martínez",
    email: "ana.martinez@empresa.com",
    avatar_url: "https://cdn.example.com/avatars/ana.png",
    roles: ["auditor"],
  };

  it("renders loading state when loading=true", () => {
    render(<ProfileCard profile={null} loading={true} />);
    expect(screen.getByText(/cargando/i)).toBeTruthy();
  });

  it("renders no profile message when profile=null and loading=false", () => {
    render(<ProfileCard profile={null} loading={false} />);
    expect(screen.getByText(/no hay perfil/i)).toBeTruthy();
  });

  it("renders profile data correctly", () => {
    render(<ProfileCard profile={mockProfile} loading={false} />);
    expect(screen.getByText("Ana Martínez")).toBeTruthy();
    expect(screen.getByText("ana.martinez@empresa.com")).toBeTruthy();
    expect(screen.getByText("auditor")).toBeTruthy();
  });

  it("renders avatar image when avatar_url is provided", () => {
    render(<ProfileCard profile={mockProfile} loading={false} />);
    const img = screen.getByAltText("Ana Martínez") as HTMLImageElement;
    expect(img.src).toBe("https://cdn.example.com/avatars/ana.png");
  });

  it("renders initials when avatar_url is not provided", () => {
    const profileWithoutAvatar: AuditorProfile = {
      ...mockProfile,
      avatar_url: null,
    };
    render(<ProfileCard profile={profileWithoutAvatar} loading={false} />);
    expect(screen.getByText("A")).toBeTruthy();
  });

  it("renders multiple roles", () => {
    const multiRoleProfile: AuditorProfile = {
      ...mockProfile,
      roles: ["auditor", "admin"],
    };
    render(<ProfileCard profile={multiRoleProfile} loading={false} />);
    expect(screen.getByText("auditor")).toBeTruthy();
    expect(screen.getByText("admin")).toBeTruthy();
  });
});