import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SangamLanding } from "@/components/landing/sangam-landing";
import { createInitialPreviewProfile } from "@/lib/supabase/preview";

describe("Preview signup & Sangam landing", () => {
  it("creates an initial preview profile for the chosen track", () => {
    const school = createInitialPreviewProfile("s@example.com", "school_student");
    expect(school.profile.user_type).toBe("school_student");
    expect(school.profile.is_minor).toBe(true);
    expect(school.profile.trust_level).toBe(1);

    const pro = createInitialPreviewProfile("p@example.com", "professional");
    expect(pro.profile.user_type).toBe("professional");
    expect(pro.profile.is_minor).toBe(false);
  });

  it("renders Sangam landing page and switches category chips", () => {
    render(
      <SangamLanding
        isSignedIn={false}
        isOnboarded={false}
        displayName={null}
      />
    );

    expect(
      screen.getByText(/Where every learner finds their way/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/dashboard"
    );

    const jeeChip = screen.getByRole("button", { name: /JEE · PCM/i });
    fireEvent.click(jeeChip);
    expect(jeeChip.className).toContain("act");
  });
});
