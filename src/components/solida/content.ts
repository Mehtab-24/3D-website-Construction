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
    end: 0.12,
    headline: "Anchored in Coastal Bedrock",
    image: foundationImage,
    alt: "A new villa foundation laid beside the Mediterranean coast",
  },
  {
    key: "structure",
    label: "Structure",
    start: 0.12,
    end: 0.34,
    headline: "Cast Concrete & Dressed Stone",
    image: structureImage,
    alt: "The concrete and limestone structure of a villa taking shape",
  },
  {
    key: "roof-finish",
    label: "Roof & Finish",
    start: 0.34,
    end: 0.54,
    headline: "Quarry Stone & Flush Glazing",
    image: facadeImage,
    alt: "A finished limestone villa with expansive glass doors",
  },
  {
    key: "lighting-landscape",
    label: "Lighting & Landscape",
    start: 0.54,
    end: 0.82,
    headline: "Courtyard Light & Stone Terraces",
    image: interiorImage,
    alt: "Sunlight filling a quiet, finished villa interior",
  },
  {
    key: "handover",
    label: "Handover",
    start: 0.82,
    end: 1,
    headline: "Handover Complete",
    image: handoverImage,
    alt: "A completed villa glowing at twilight beside its reflecting pool",
  },
];

export const SERVICES = [
  {
    id: "new-homes",
    name: "New Homes",
    image: facadeImage,
    alt: "Limestone exterior of a newly built coastal residence",
    summary: "Private residences shaped around topography, daylight, and daily use.",
    detail:
      "From excavation through handover, one site team directs structural engineering, stonework, and interior fit-out on a single fixed schedule.",
  },
  {
    id: "renovation",
    name: "Renovation",
    image: handoverImage,
    alt: "Dry-stone and steel-framed home opened to coastal twilight",
    summary: "Measured alterations for existing stone and concrete homes.",
    detail:
      "We retain sound structure, open closed floorplans to daylight, and renew building systems without erasing the character of the house.",
  },
  {
    id: "structural-restoration",
    name: "Structural Restoration",
    image: structureImage,
    alt: "Stone and concrete structure restored with precise detailing",
    summary: "Structural repair and masonry conservation for older buildings.",
    detail:
      "Our engineers assess load-bearing fabric, reinforce foundations and slabs, and match existing limestone and timber detailing.",
  },
  {
    id: "turnkey-interiors",
    name: "Turnkey Interiors",
    image: interiorImage,
    alt: "Minimal interior with honed limestone floors and wide terrace glazing",
    summary: "Architectural finishes, lighting, and millwork delivered ready to inhabit.",
    detail:
      "Stone floors, lime plaster, custom cabinetry, and lighting circuits are procured, installed, and tested by one accountable team.",
  },
  {
    id: "kitchens-joinery",
    name: "Kitchens & Joinery",
    image: kitchenImage,
    alt: "A custom oak kitchen with a sculpted limestone island",
    summary: "Workshop-built cabinetry and stonework proportioned to the room.",
    detail:
      "From monolithic limestone islands to full-house oak panelling, our workshop fabricates and installs every timber and metal element.",
  },
  {
    id: "pools-gardens",
    name: "Pools & Gardens",
    image: gardenImage,
    alt: "A reflecting pool and stone terrace set among olive trees",
    summary: "Terraces, retaining walls, and pools engineered into the slope.",
    detail:
      "Dry-stone walls, native planting, drainage, and outdoor lighting are built alongside the main house as one unified site.",
  },
] as const;

export const CONSULTATION_PROJECT_TYPES = SERVICES.map((service) => service.name);

export const KPI_ITEMS = [
  { target: 340, suffix: "+", label: "Completed residences" },
  { target: 37, suffix: "", label: "Years in practice" },
  { target: 98, suffix: "%", label: "On-time handover" },
] as const;

export const BUILD_DURATION_DAYS = 310;

export const CONTACT = {
  email: "studio@solida-build.com",
  phone: "+30 2284 024 810",
  location: "Paros & Aegean Islands",
  coordinates: "37.08° N, 25.15° E",
  hours: "Mon – Fri, 09:00 – 18:30 EET",
} as const;

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, "");
  return `${normalizedBase}${cleanPath}`;
}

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
      headline: "Anchored in Coastal Bedrock",
      image: foundationImage,
      alt: "A new villa foundation laid beside the Mediterranean coast",
    }
  );
}

export function getStoryHeadline(progress: number): string {
  const clampedProgress = clampProgress(progress);
  return getStoryStage(clampedProgress).headline;
}

export function getBuildDay(progress: number): number {
  return Math.round(clampProgress(progress) * BUILD_DURATION_DAYS);
}