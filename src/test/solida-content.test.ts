import { describe, expect, it } from "vitest";

import {
  BUILD_DURATION_DAYS,
  getBuildDay,
  getStoryStage,
  KPI_ITEMS,
  SERVICES,
} from "@/components/solida/content";

describe("SOLIDA construction story", () => {
  it("starts with Foundations at 0%", () => {
    expect(getStoryStage(0).label).toBe("Foundations");
  });

  it("moves into Structure at exactly 20%", () => {
    expect(getStoryStage(0.2).label).toBe("Structure");
  });

  it("moves into Roof & finish at exactly 40%", () => {
    expect(getStoryStage(0.4).label).toBe("Roof & finish");
  });

  it("moves into Interiors at exactly 60%", () => {
    expect(getStoryStage(0.6).label).toBe("Interiors");
  });

  it("moves into Handover at exactly 82%", () => {
    expect(getStoryStage(0.82).label).toBe("Handover");
  });

  it("reaches Handover at 100%", () => {
    expect(getStoryStage(1).label).toBe("Handover");
  });

  it("counts from Day 0 through Day 310", () => {
    expect(BUILD_DURATION_DAYS).toBe(310);
    expect(getBuildDay(0)).toBe(0);
    expect(getBuildDay(1)).toBe(310);
  });

  it("includes the six requested services", () => {
    expect(SERVICES.map((service) => service.name)).toEqual([
      "New Homes",
      "Renovation",
      "Structural Restoration",
      "Turnkey Interiors",
      "Kitchens & Joinery",
      "Pools & Gardens",
    ]);
  });

  it("keeps the requested heritage figures", () => {
    expect(KPI_ITEMS.map((item) => [item.target, item.suffix])).toEqual([
      [340, "+"],
      [35, ""],
      [98, "%"],
    ]);
  });
});