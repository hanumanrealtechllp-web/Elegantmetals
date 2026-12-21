import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultProducts } from "@/data/content";
import { ChangeDetails, type ChangeRequest } from "./shared";

// The live-page button links into the router; a plain anchor is enough here.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

const { ContentManager } = await import("./ContentManager");

function mockApi(handler: (url: string, init?: RequestInit) => unknown) {
  const calls: { url: string; init?: RequestInit | undefined }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      const [status, body] = handler(url, init) as [number, unknown];
      return new Response(JSON.stringify(body), { status });
    }),
  );
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe("ContentManager", () => {
  it("sends an admin's new product for approval", async () => {
    const calls = mockApi((url, init) =>
      init?.method === "POST"
        ? [202, { pending: true, requestId: "CHG-TEST1", record: {} }]
        : [200, defaultProducts],
    );
    const onSubmitted = vi.fn();
    render(
      <ContentManager entity="products" isSuper={false} pending={[]} onSubmitted={onSubmitted} />,
    );

    expect(await screen.findByText("Steel Billets")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /add product/i }));
    fireEvent.change(screen.getByPlaceholderText("e.g. Steel Ingots"), {
      target: { value: "Steel Ingots" },
    });
    fireEvent.change(screen.getByPlaceholderText("100 × 100 mm, 140 × 140 mm"), {
      target: { value: "100 × 100 mm" },
    });
    fireEvent.change(screen.getByLabelText(/^short description/i), {
      target: { value: "Ingots." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send for approval" }));

    expect(await screen.findByText(/Sent for approval \(CHG-TEST1\)/)).toBeInTheDocument();
    const post = calls.find((c) => c.init?.method === "POST")!;
    expect(post.url).toBe("/api/products");
    expect(JSON.parse(String(post.init!.body))).toMatchObject({
      title: "Steel Ingots",
      sizes: "100 × 100 mm",
    });
    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
  });

  it("marks items that have a change waiting and tells a super admin edits go live", async () => {
    mockApi(() => [200, defaultProducts]);
    const pending = [
      {
        entity: "products",
        targetId: "blooms",
        status: "Pending",
        action: "update",
        name: "Blooms",
      },
    ] as ChangeRequest[];
    render(<ContentManager entity="products" isSuper pending={pending} onSubmitted={() => {}} />);

    expect(await screen.findByText("Change awaiting approval")).toBeInTheDocument();
    expect(screen.getByText(/your changes go live immediately/i)).toBeInTheDocument();
  });
});

describe("ChangeDetails", () => {
  it("shows only the fields an edit changes, live next to proposed", () => {
    const current = defaultProducts[0]!;
    render(
      <ChangeDetails
        change={{
          id: "CHG-1",
          entity: "products",
          action: "update",
          targetId: current.slug,
          name: current.title,
          payload: { ...current, title: "Billets (new)" },
          current,
          requestedBy: "ravi@test.local",
          status: "Pending",
          reviewNote: "",
          reviewedBy: "",
          reviewedAt: "",
          createdAt: "2026-12-21 12:00",
        }}
      />,
    );
    expect(screen.getByText("Billets (new)")).toBeInTheDocument();
    expect(screen.getByText("Live now")).toBeInTheDocument();
    expect(screen.queryByText("Sizes")).not.toBeInTheDocument();
  });
});
