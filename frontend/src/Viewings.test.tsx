import { it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { slovenianTimeToISO, MyViewings } from "./Viewings";
import { request } from "./session";
vi.mock("./session", () => ({
  useSession: () => ({
    session: { access_token: "test" },
    profile: { id: "a", role: "SEEKER" },
    loading: false,
  }),
  request: vi.fn(),
  ApiError: class extends Error {},
}));
// jsdom does not implement the dialog methods.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
it("US-12 converts Ljubljana summer and winter times and rejects a spring gap", () => {
  expect(slovenianTimeToISO("2027-01-15T10:00")).toBe(
    "2027-01-15T09:00:00.000Z",
  );
  expect(slovenianTimeToISO("2027-07-15T10:00")).toBe(
    "2027-07-15T08:00:00.000Z",
  );
  expect(() => slovenianTimeToISO("2027-03-28T02:30")).toThrow("ne obstaja");
});
it("US-18 shows the private address only when supplied by the authorized API", async () => {
  vi.mocked(request).mockResolvedValue([
    {
      id: "r",
      status: "CONFIRMED",
      slot: { startsAt: "2027-01-15T10:00Z", endsAt: "2027-01-15T11:00Z" },
      property: {
        id: "p",
        title: "Stanovanje",
        publicLocation: "Maribor",
        status: "PUBLISHED",
        exactAddress: "Zasebni naslov 1",
      },
    },
  ]);
  render(
    <MemoryRouter>
      <MyViewings />
    </MemoryRouter>,
  );
  expect(await screen.findByText("Zasebni naslov 1")).toBeVisible();
});
for (const [requestStatus, propertyStatus] of [
  ["PENDING", "PUBLISHED"],
  ["REJECTED", "PUBLISHED"],
  ["CANCELLED", "PUBLISHED"],
  ["CONFIRMED", "INACTIVE"],
  ["CONFIRMED", "SOLD"],
  ["CONFIRMED", "RENTED"],
]) {
  it(`US-18 hides the exact address for ${requestStatus} requests on ${propertyStatus} listings`, async () => {
    vi.mocked(request).mockResolvedValue([
      {
        id: "private",
        status: requestStatus,
        slot: { startsAt: "2027-01-15T10:00Z", endsAt: "2027-01-15T11:00Z" },
        property: {
          id: "p",
          title: "Zasebnost ogleda",
          publicLocation: "Maribor",
          status: propertyStatus,
          exactAddress: "Naslov, ki mora ostati zaseben",
        },
      },
    ]);
    render(
      <MemoryRouter>
        <MyViewings />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: "Zasebnost ogleda" }),
    ).toBeVisible();
    expect(
      screen.queryByText("Naslov, ki mora ostati zaseben"),
    ).not.toBeInTheDocument();
  });
}

const viewing = (status: string, startsAt: string) => ({
  id: "r",
  status,
  slot: { startsAt, endsAt: startsAt },
  property: {
    id: "p",
    title: "Stanovanje",
    publicLocation: "Maribor",
    status: "PUBLISHED",
  },
});
const renderViewings = () =>
  render(
    <MemoryRouter>
      <MyViewings />
    </MemoryRouter>,
  );

for (const [status, startsAt, visible] of [
  ["PENDING", "2099-01-15T10:00Z", true],
  ["CONFIRMED", "2099-01-15T10:00Z", true],
  ["REJECTED", "2099-01-15T10:00Z", false],
  ["CANCELLED", "2099-01-15T10:00Z", false],
  ["CONFIRMED", "2020-01-15T10:00Z", false],
] as const) {
  it(`US-21 ${visible ? "offers" : "hides"} cancelling for ${status} at ${startsAt}`, async () => {
    vi.mocked(request).mockResolvedValue([viewing(status, startsAt)]);
    renderViewings();
    await screen.findByRole("heading", { name: "Stanovanje" });
    expect(
      screen.queryByRole("button", { name: "Prekliči ogled" }) !== null,
    ).toBe(visible);
  });
}

it("US-21 cancels only after confirmation and shows the new status", async () => {
  let status = "PENDING";
  vi.mocked(request).mockReset();
  vi.mocked(request).mockImplementation(async (_path, _token, options) => {
    if (options?.method === "POST") status = "CANCELLED";
    return [viewing(status, "2099-01-15T10:00Z")];
  });
  renderViewings();
  await userEvent.click(
    await screen.findByRole("button", { name: "Prekliči ogled" }),
  );
  expect(request).toHaveBeenCalledTimes(1);
  await userEvent.click(
    screen.getByRole("button", { name: "Da, prekliči ogled" }),
  );
  expect(request).toHaveBeenCalledWith("/my/requests/r/cancel", "test", {
    method: "POST",
  });
  expect(
    await screen.findByText("Preklicano", { selector: ".status-badge" }),
  ).toBeVisible();
});

it("US-21 shows why cancelling failed", async () => {
  vi.mocked(request).mockImplementation(async (_path, _token, options) => {
    if (options?.method === "POST")
      throw new Error("Tega ogleda ni več mogoče preklicati.");
    return [viewing("PENDING", "2099-01-15T10:00Z")];
  });
  renderViewings();
  await userEvent.click(
    await screen.findByRole("button", { name: "Prekliči ogled" }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Da, prekliči ogled" }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("ni več mogoče");
});
