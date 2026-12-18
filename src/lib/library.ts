import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SavedTension, YarnProfile, YarnTension } from "./domain";
import {
  migrateV1Construction,
  migrateV1Measurements,
  parseCalculatorRecord,
} from "./validation";

export type LibraryItemType =
  | "measurements"
  | "tension"
  | "construction"
  | "project"
  | "yarnProfile";

export type LibraryItem<T> = {
  id: string;
  name: string;
  schemaVersion: 1 | 2;
  updatedAt: string;
  data: T;
};

type StoredLibraryItem = Omit<LibraryItem<unknown>, "schemaVersion"> & {
  schemaVersion: 1 | 2;
};

const STORAGE_PREFIX = "sock-calculator-library-";

const NAME_PREFIXES: Record<LibraryItemType, string> = {
  measurements: "Measurements",
  tension: "Yarn tension",
  construction: "Construction",
  project: "Project",
  yarnProfile: "Yarn profile",
};

function storageKey(type: LibraryItemType, version: 1 | 2): string {
  return `${STORAGE_PREFIX}${type}-v${version}`;
}

function currentSchemaVersion(type: LibraryItemType): 1 | 2 {
  return type === "measurements" ||
    type === "construction" ||
    type === "project"
    ? 2
    : 1;
}

function isStoredLibraryItem(value: unknown): value is StoredLibraryItem {
  return (
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "schemaVersion" in value &&
    (value.schemaVersion === 1 || value.schemaVersion === 2) &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    "data" in value
  );
}

async function readStoredItems(
  type: LibraryItemType,
  key: string,
): Promise<StoredLibraryItem[] | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Saved ${type} data is not valid JSON.`);
  }
  if (!Array.isArray(parsed) || !parsed.every(isStoredLibraryItem))
    throw new Error(`Saved ${type} data has an invalid shape.`);
  return parsed;
}

function migrateLibraryItem(
  type: LibraryItemType,
  item: StoredLibraryItem,
): LibraryItem<unknown> {
  if (currentSchemaVersion(type) === 1 || item.schemaVersion === 2)
    return { ...item, schemaVersion: currentSchemaVersion(type) };

  let data = item.data;
  switch (type) {
    case "measurements":
      data = migrateV1Measurements(data);
      break;
    case "construction":
      data = migrateV1Construction(data);
      break;
    case "project":
      data = parseCalculatorRecord(data);
      break;
    case "tension":
    case "yarnProfile":
      break;
  }

  return { ...item, schemaVersion: 2, data };
}

async function persist<T>(
  type: LibraryItemType,
  items: LibraryItem<T>[],
): Promise<void> {
  await AsyncStorage.setItem(
    storageKey(type, currentSchemaVersion(type)),
    JSON.stringify(items),
  );
}

/** Reads, migrates, and persists the stored items before returning them. */
export async function listItems<T>(
  type: LibraryItemType,
): Promise<LibraryItem<T>[]> {
  const version = currentSchemaVersion(type);
  const currentItems = await readStoredItems(type, storageKey(type, version));
  if (currentItems) {
    const migratedItems = currentItems.map((item) =>
      migrateLibraryItem(type, item),
    );
    if (currentItems.some((item) => item.schemaVersion !== version))
      await persist(type, migratedItems);
    return migratedItems as LibraryItem<T>[];
  }

  if (version === 1) return [];
  const legacyItems = await readStoredItems(type, storageKey(type, 1));
  if (!legacyItems) return [];

  const migratedItems = legacyItems.map((item) =>
    migrateLibraryItem(type, item),
  );
  await persist(type, migratedItems);
  await AsyncStorage.removeItem(storageKey(type, 1));
  return migratedItems as LibraryItem<T>[];
}

export async function readItem<T>(
  type: LibraryItemType,
  id: string,
): Promise<LibraryItem<T> | undefined> {
  const items = await listItems<T>(type);
  return items.find((item) => item.id === id);
}

/** Finds the lowest two-digit number not already used by an existing "<prefix> NN" name. */
export function nextAvailableName(
  type: LibraryItemType,
  existingNames: string[],
): string {
  const prefix = NAME_PREFIXES[type];
  const pattern = new RegExp(`^${prefix} (\\d{2,})$`);
  const usedNumbers = new Set(
    existingNames
      .map((name) => name.match(pattern)?.[1])
      .filter((value): value is string => value !== undefined)
      .map(Number),
  );
  let candidate = 1;
  while (usedNumbers.has(candidate)) candidate += 1;
  return `${prefix} ${String(candidate).padStart(2, "0")}`;
}

/** Saves as a new item, or upserts in place when `name` matches an existing item. */
export async function saveItem<T>(
  type: LibraryItemType,
  data: T,
  name?: string,
): Promise<LibraryItem<T>> {
  const items = await listItems<T>(type);
  const resolvedName =
    name?.trim() ||
    nextAvailableName(
      type,
      items.map((item) => item.name),
    );
  const existing = items.find((item) => item.name === resolvedName);
  const saved: LibraryItem<T> = {
    id: existing?.id ?? window.crypto.randomUUID(),
    name: resolvedName,
    schemaVersion: currentSchemaVersion(type),
    updatedAt: new Date().toISOString(),
    data,
  };
  const nextItems = existing
    ? items.map((item) => (item.id === existing.id ? saved : item))
    : [...items, saved];
  await persist(type, nextItems);
  return saved;
}

/** True when another item of this type (ignoring `exceptId`) already uses the name. */
export async function isNameTaken(
  type: LibraryItemType,
  name: string,
  exceptId?: string,
): Promise<boolean> {
  const wanted = name.trim().toLowerCase();
  return (await listItems(type)).some(
    (item) => item.id !== exceptId && item.name.trim().toLowerCase() === wanted,
  );
}

/** Updates an existing item in place by id, allowing a rename. Returns undefined if the id is unknown. */
export async function updateItem<T>(
  type: LibraryItemType,
  id: string,
  name: string,
  data: T,
): Promise<LibraryItem<T> | undefined> {
  const items = await listItems<T>(type);
  if (!items.some((item) => item.id === id)) return undefined;
  const updated: LibraryItem<T> = {
    id,
    name: name.trim(),
    schemaVersion: currentSchemaVersion(type),
    updatedAt: new Date().toISOString(),
    data,
  };
  await persist(
    type,
    items.map((item) => (item.id === id ? updated : item)),
  );
  return updated;
}

export async function deleteItem(
  type: LibraryItemType,
  id: string,
): Promise<void> {
  const items = await listItems(type);
  await persist(
    type,
    items.filter((item) => item.id !== id),
  );
}

const NEEDLE_TOLERANCE_MM = 0.01;

export async function findTension(
  yarnProfileId: string,
  needleSizeMm: number,
): Promise<LibraryItem<SavedTension> | undefined> {
  const items = await listItems<SavedTension>("tension");
  return items.find(
    (item) =>
      item.data.yarnProfileId === yarnProfileId &&
      Math.abs(item.data.needleSizeMm - needleSizeMm) < NEEDLE_TOLERANCE_MM,
  );
}

/** Saves a tension, replacing any existing one for the same profile and needle size. */
export async function saveTension(
  yarnProfileId: string,
  tension: YarnTension,
  name: string,
): Promise<LibraryItem<SavedTension>> {
  const data: SavedTension = { ...tension, yarnProfileId };
  const existing = await findTension(yarnProfileId, tension.needleSizeMm);
  return saveItem<SavedTension>("tension", data, existing?.name ?? name);
}

/** Deletes a yarn profile along with every tension that references it. */
export async function deleteYarnProfile(id: string): Promise<void> {
  await deleteItem("yarnProfile", id);
  const tensions = await listItems<SavedTension>("tension");
  await persist(
    "tension",
    tensions.filter((item) => item.data.yarnProfileId !== id),
  );
}

export function describeYarnProfile(profile: YarnProfile): string {
  const mix = profile.materials
    .map((m) => `${m.percent}% ${m.material}`)
    .join(", ");
  return `${profile.manufacturer} ${profile.weight} (${mix})`;
}
