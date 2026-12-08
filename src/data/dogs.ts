import raw from "./dogs.json";
import { yearsFromAge, ageGroupFromAge } from "../lib/dog-format";

export interface Dog {
  id: string;
  slug: string;
  name: string;
  sex: string;
  age: string;
  weight: string;
  color: string;
  coat: string;
  energy: string;
  fixed: string;
  heartworm: string;
  location: string;
  fee: string;
  bio: string;
  /** Path stems under /public/dogs — append `.webp` or `-t.webp`. */
  images: string[];
  /**
   * From a ShelterManager flag, not a feed field — see STATUS_FLAGS in
   * asm-core.mjs. Absent for most dogs, which are simply available.
   */
  status?: DogStatus;
  /**
   * Flagged "Featured" in ShelterManager. Not a status — it changes nothing
   * about the dog's card, only that the homepage leads with them.
   */
  featured?: boolean;
}

export type DogStatus = "coming-soon" | "trial";

/** What each status is called on the page, and what it means to a visitor. */
/**
 * Badge and section text. "Trial Adoption" is what the rescue calls it and
 * what ShelterManager's flag is called, so the site uses the same words
 * rather than inventing its own.
 */
export const STATUS_LABEL: Record<DogStatus, string> = {
  "coming-soon": "Coming soon",
  trial: "Trial Adoption",
};

/**
 * The note on a dog's own page. Written as a lead and a body so the dog's
 * name can carry the sentence rather than being bolted onto a generic one.
 *
 * The two statuses are not symmetrical, and the rescue was explicit about it
 * (2026-12-01): a coming-soon dog takes NO applications until cleared, so
 * that page shows no Apply button at all. A dog on trial does take them, but
 * the page has to say plainly that the dog is likely staying — a hopeful
 * application is fine, a misled one is not. Don't quietly flip either.
 */
export const STATUS_NOTE: Record<
  DogStatus,
  (name: string) => { lead: string; body: string }
> = {
  "coming-soon": (name) => ({
    lead: `${name} isn't ready for applications yet.`,
    body:
      "Still being assessed, treated or settling into a foster home. We don't " +
      "take applications on a dog until they're cleared — check back, or meet " +
      "the dogs who are ready now.",
  }),
  trial: (name) => ({
    lead: `${name} is on a trial adoption, and will most likely be staying.`,
    body:
      "You're welcome to apply anyway — if the trial doesn't work out we'll " +
      "already have your application, and if it does, we'd love to introduce " +
      "you to one of our other awesome pups.",
  }),
};

export function withStatus(status: DogStatus, list: Dog[] = dogs): Dog[] {
  return list.filter((d) => d.status === status);
}

export const dogs = raw as Dog[];

export { bioParagraphHtml } from "../lib/dog-format";

export function ageInYears(dog: Dog): number {
  return yearsFromAge(dog.age);
}

export function isPuppy(dog: Dog): boolean {
  return ageInYears(dog) < 1;
}

export function ageGroup(dog: Dog): "puppy" | "young" | "adult" | "senior" {
  return ageGroupFromAge(dog.age);
}

/** Regions, most-populated first, for the filter bar. */
export function locations(list: Dog[] = dogs): string[] {
  const counts = new Map<string, number>();
  for (const d of list) {
    if (!d.location || d.location === "Unassigned") continue;
    counts.set(d.location, (counts.get(d.location) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

/**
 * Homepage picks: puppies and the best-photographed dogs read strongest, but
 * lead with variety so the grid doesn't look like eight of the same litter.
 */
export function featured(count = 8): Dog[] {
  /*
   * Anyone the rescue flagged "Featured" in ShelterManager comes first, in
   * feed order. That is how a volunteer puts a particular dog on the front
   * page without a developer: tag them, and the next build moves them up.
   *
   * The automatic pick below fills whatever is left, so flagging one dog
   * promotes that dog rather than emptying the grid, and flagging none leaves
   * the homepage exactly as it was.
   */
  const picked: Dog[] = dogs.filter((d) => d.featured).slice(0, count);
  const alreadyPicked = new Set(picked.map((d) => d.id));

  const scored = [...dogs]
    .filter((d) => !alreadyPicked.has(d.id))
    .filter((d) => d.bio && d.images.length)
    .sort((a, b) => b.images.length - a.images.length);

  const seenLocations = new Set<string>(picked.map((d) => d.location));

  // First pass: one dog per region for geographic spread.
  for (const d of scored) {
    if (picked.length >= count) break;
    if (!seenLocations.has(d.location)) {
      seenLocations.add(d.location);
      picked.push(d);
    }
  }
  // Fill the rest by photo count.
  for (const d of scored) {
    if (picked.length >= count) break;
    if (!picked.includes(d)) picked.push(d);
  }
  return picked.slice(0, count);
}
