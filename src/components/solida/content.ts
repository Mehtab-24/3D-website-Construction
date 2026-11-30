import foundationImage from "@/assets/solida-stage-foundation.jpg";
import structureImage from "@/assets/solida-stage-structure.jpg";
import facadeImage from "@/assets/solida-stage-facade.jpg";
import interiorImage from "@/assets/solida-stage-interior.jpg";
import handoverImage from "@/assets/solida-stage-handover.jpg";
import kitchenImage from "@/assets/solida-service-kitchen.jpg";
import gardenImage from "@/assets/solida-service-garden.jpg";

export interface StoryStage {
  key: string;
  label: string;
  start: number;
  end: number;
  headline: string;
  image: string;
  alt: string;
}

export const STORY_STAGES: StoryStage[] = [
  {
    key: "foundations",
    label: "Foundations",
    start: 0,
    end: 0.2,
    headline: "Every home starts from the ground up",
    image: foundationImage,
    alt: "A new villa foundation laid beside the Mediterranean coast",
  },
  {
    key: "structure",
    label: "Structure",
    start: 0.2,
    end: 0.4,
    headline: "Brick by brick, floor by floor",
    image: structureImage,
    alt: "The concrete and limestone structure of a villa taking shape",
  },
  {
    key: "roof-finish",
    label: "Roof & finish",
    start: 0.4,
    end: 0.6,
    headline: "Built to the last detail",
    image: facadeImage,
    alt: "A finished limestone villa with expansive glass doors",
  },
  {
    key: "interiors",
    label: "Interiors",
    start: 0.6,
    end: 0.82,
    headline: "Step inside your next chapter",
    image: interiorImage,
    alt: "Sunlight filling a quiet, finished villa interior",
  },
  {
    key: "handover",
    label: "Handover",
    start: 0.82,
    end: 1,
    headline: "Welcome home",
    image: handoverImage,
    alt: "A completed villa glowing at twilight beside its reflecting pool",
  },
];

export const SERVICES = [
  {
    id: "new-homes",
    name: "New Homes",
    image: facadeImage,
    alt: "Limestone exterior of a newly built modern home",
    summary: "A home shaped around your site, your rituals, and the way you want to live.",
    detail:
      "From first groundworks to final handover, one experienced team coordinates every decision, trade, and finish. The result is a considered home built to feel inevitable in its setting.",
  },
  {
    id: "renovation",
    name: "Renovation",
    image: interiorImage,
    alt: "A renovated home opening onto a sunlit garden",
    summary: "A fresh point of view for the place you already call home.",
    detail:
      "We work with what is worth keeping and make room for what comes next. Careful sequencing, clear communication, and sensitive material choices keep the character of a home intact while improving how it works.",
  },
  {
    id: "structural-restoration",
    name: "Structural Restoration",
    image: structureImage,
    alt: "Stone and concrete structure restored with precise detailing",
    summary: "Quietly exact work that gives enduring structures a longer life.",
    detail:
      "Our restoration team brings structural care and finish craft together. We assess existing fabric, strengthen where needed, and resolve new work so that old and new belong to the same whole.",
  },
  {
    id: "turnkey-interiors",
    name: "Turnkey Interiors",
    image: interiorImage,
    alt: "Warm minimal interior with a limestone floor and large windows",
    summary: "Every surface, fitting, and room resolved as one complete vision.",
    detail:
      "We coordinate design, procurement, joinery, lighting, and installation through one accountable team. Every room is finished, tested, and ready to be lived in before we hand over the keys.",
  },
  {
    id: "kitchens-joinery",
    name: "Kitchens & Joinery",
    image: kitchenImage,
    alt: "A custom oak kitchen with a sculpted limestone island",
    summary: "Purpose-made details that reward a closer look and daily use.",
    detail:
      "From a single considered kitchen to a whole-home joinery package, we bring material, proportion, and function together. Our workshop-led approach keeps the detailing precise from drawing through installation.",
  },
  {
    id: "pools-gardens",
    name: "Pools & Gardens",
    image: gardenImage,
    alt: "A reflecting pool and stone terrace set among olive trees",
    summary: "Outdoor rooms designed to belong to the architecture around them.",
    detail:
      "Pools, terraces, planting, lighting, and boundary walls are coordinated with the house from the outset. The result is an outdoor setting that feels settled, useful, and connected to its landscape.",
  },
] as const;

export const KPI_ITEMS = [
  { target: 340, suffix: "+", label: "Completed residences" },
  { target: 35, suffix: "", label: "Years of craft" },
  { target: 98, suffix: "%", label: "On-time handover" },
] as const;

export const BUILD_DURATION_DAYS = 310;

export const CONTACT = {
  email: "studio@solida-build.com",
  phone: "+39 02 8941 2200",
  location: "Milan & Lake Como, Italy",
} as const;

export function clampProgress(progress: number): number {
  return Math.min(1, Math.max(0, progress));
}

export function getStoryStage(progress: number): StoryStage {
  const clampedProgress = clampProgress(progress);
  return (
    STORY_STAGES.find((stage, index) => {
      const isLastStage = index === STORY_STAGES.length - 1;
      return clampedProgress < stage.end || isLastStage;
    }) ?? STORY_STAGES[STORY_STAGES.length - 1] ?? {
      key: "foundations",
      label: "Foundations",
      start: 0,
      end: 1,
      headline: "Every home starts from the ground up",
      image: foundationImage,
      alt: "A new villa foundation laid beside the Mediterranean coast",
    }
  );
}

export function getStoryHeadline(progress: number): string {
  const clampedProgress = clampProgress(progress);
  const stage = getStoryStage(clampedProgress);
  if (stage.key === "interiors" && clampedProgress >= 0.71) {
    return "Spaces made for the light";
  }
  return stage.headline;
}

export function getBuildDay(progress: number): number {
  return Math.round(clampProgress(progress) * BUILD_DURATION_DAYS);
}