import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DoubtWorkspace } from "@/components/dashboard/doubt-workspace";
import { createInitialPreviewProfile } from "@/lib/supabase/preview";

describe("Preview signup & dashboard workspace", () => {
  it("creates an initial preview profile for the chosen track", () => {
    const school = createInitialPreviewProfile("s@example.com", "school_student");
    expect(school.profile.user_type).toBe("school_student");
    expect(school.profile.is_minor).toBe(true);
    expect(school.profile.trust_level).toBe(1);

    const pro = createInitialPreviewProfile("p@example.com", "professional");
    expect(pro.profile.user_type).toBe("professional");
    expect(pro.profile.is_minor).toBe(false);
  });

  it("filters dashboard doubts by subject tab", () => {
    render(<DoubtWorkspace canSignup={true} />);

    expect(
      screen.getByText(/Why does moment of inertia change/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/nephron loop ascending and descending/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Biology" }));

    expect(
      screen.queryByText(/Why does moment of inertia change/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/nephron loop ascending and descending/i)
    ).toBeInTheDocument();
  });
});
