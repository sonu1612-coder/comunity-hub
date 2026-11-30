import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/app/onboarding/actions", () => ({
  saveOnboardingAction: vi.fn(async () => ({
    ok: true,
    data: { redirectTo: "/profile" },
  })),
}));

describe("OnboardingForm", () => {
  it("renders school student fields by default and switches to professional fields", async () => {
    render(<OnboardingForm initialProfile={null} email="test@example.com" />);

    expect(screen.getByText(/Class \/ Grade/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/School Name/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Professional/i }));

    await waitFor(() => {
      expect(screen.queryByText(/Class \/ Grade/i)).not.toBeInTheDocument();
      expect(screen.getByLabelText(/Profession \/ Role/i)).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Company \/ Hospital \/ Organization/i)
      ).toBeInTheDocument();
    });
  });

  it("shows college student fields when College track is selected", async () => {
    render(<OnboardingForm initialProfile={null} email="ug@iitb.ac.in" />);

    fireEvent.click(screen.getByRole("button", { name: /College/i }));

    await waitFor(() => {
      expect(
        screen.getByLabelText(/College \/ University Name/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/Degree & Branch/i)).toBeInTheDocument();
    });
  });
});
