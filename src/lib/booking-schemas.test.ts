import { describe, expect, it } from "vitest";
import { bookingSchema, waitlistSchema } from "./booking.functions";
import { requestIp } from "./client-ip";

const id = "00000000-0000-4000-8000-000000000001";

describe("booking forms", () => {
  it("waitlist takes a real date", () => {
    const ok = waitlistSchema.safeParse({
      businessId: id,
      serviceId: id,
      staffId: null,
      date: "2026-12-07",
      email: "a@b.pt",
    });
    expect(ok.success).toBe(true);
    expect(
      waitlistSchema.safeParse({
        businessId: id,
        serviceId: id,
        staffId: null,
        date: "dddd-dd-dd",
        email: "a@b.pt",
      }).success,
    ).toBe(false);
  });

  it("booking checks date, time and phone", () => {
    const base = {
      businessId: id,
      serviceId: id,
      staffId: null,
      date: "2026-12-07",
      time: "10:30",
      name: "Rita",
      phone: "912 345 678",
      email: "r@b.pt",
    };
    expect(bookingSchema.safeParse(base).success).toBe(true);
    expect(bookingSchema.safeParse({ ...base, time: "1030" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...base, phone: "abc" }).success).toBe(false);
  });
});

describe("requestIp", () => {
  it("trusts the platform address over headers anyone can send", () => {
    const r = new Request("https://x", {
      headers: {
        "x-real-ip": "1.1.1.1",
        "cf-connecting-ip": "6.6.6.6",
        "x-forwarded-for": "7.7.7.7",
      },
    });
    expect(requestIp(r)).toBe("1.1.1.1");
  });
});
