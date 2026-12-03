import { describe, expect, it } from "vitest";

import {
  BUILD_DURATION_DAYS,
  getBuildDay,
  getStoryHeadline,
  getStoryStage,
  KPI_ITEMS,
  SERVICES,
} from "@/components/solida/content";

describe("SOLIDA construction story", () => {
  it("starts with Foundations at 0%", () => {
    const stage = getStoryStage(0);
    expect(stage.label).toBe("Foundations");
    expect(stage.headline).toBe("Anchored in Coastal Bedrock");
  });

  it("moves into Structure at exactly 12%", () => {
    expect(getStoryStage(0.119).label).toBe("Foundations");
    expect(getStoryStage(0.12).label).toBe("Structure");
  });

  it("moves into Roof & Finish at exactly 34%", () => {
    expect(getStoryStage(0.339).label).toBe("Structure");
    expect(getStoryStage(0.34).label).toBe("Roof & Finish");
  });

  it("moves into Lighting & Landscape at exactly 54%", () => {
    expect(getStoryStage(0.539).label).toBe("Roof & Finish");
    const stage = getStoryStage(0.54);
    expect(stage.label).toBe("Lighting & Landscape");
    expect(stage.headline).toBe("Courtyard Light & Stone Terraces");
    expect(getStoryHeadline(0.75)).toBe("Courtyard Light & Stone Terraces");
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

  it("includes the six requested services with distinct imagery", () => {
    expect(SERVICES.map((service) => service.name)).toEqual([
      "New Homes",
      "Renovation",
      "Structural Restoration",
      "Turnkey Interiors",
      "Kitchens & Joinery",
      "Pools & Gardens",
    ]);
    const uniqueImages = new Set(SERVICES.map((service) => service.image));
    expect(uniqueImages.size).toBe(SERVICES.length);
  });

  it("keeps the updated heritage figures", () => {
    expect(KPI_ITEMS.map((item) => [item.target, item.suffix])).toEqual([
      [340, "+"],
      [37, ""],
      [98, "%"],
    ]);
  });
});