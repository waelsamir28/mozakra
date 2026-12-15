import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { DEFAULT_PRICING, type PricingConfig } from "@/lib/pricing";

export const LIBRARY_DEFAULTS = {
  name: "مكتبة ومطبعة ALG-BOOKS",
  phone: "",
  developer: "",
  academicYear: "2025/2026",
  theme: "dark",
  language: "ar-EG",
  logo: "openbook",
};

export const PRINTING_DEFAULTS = {
  defaultDuplex: true,
};

export const BACKUP_DEFAULTS = {
  auto: true,
  intervalHours: 24,
  keep: 10,
  lastRun: null as string | null,
};

let inflight: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!inflight) {
    inflight = run().catch((e) => {
      inflight = null;
      throw e;
    });
  }
  return inflight;
}

async function put(key: string, value: unknown) {
  await db
    .insert(t.settings)
    .values({ key, value: JSON.stringify(value), updatedAt: new Date() })
    .onConflictDoNothing({ target: t.settings.key });
}

async function run() {
  const flag = await db.select().from(t.settings).where(eq(t.settings.key, "seeded")).limit(1);
  if (flag.length) return;

  const stages = await db.select().from(t.educationalStages).limit(1);
  if (!stages.length) {
    const stageRows = await db
      .insert(t.educationalStages)
      .values([
        { name: "المرحلة الابتدائية", sortOrder: 1 },
        { name: "المرحلة الإعدادية", sortOrder: 2 },
        { name: "المرحلة الثانوية", sortOrder: 3 },
      ])
      .returning();
    for (const stage of stageRows) {
      const grades = stage.sortOrder === 1
        ? ["الصف الرابع الابتدائي", "الصف الخامس الابتدائي", "الصف السادس الابتدائي"]
        : stage.sortOrder === 2
          ? ["الصف الأول الإعدادي", "الصف الثاني الإعدادي", "الصف الثالث الإعدادي"]
          : ["الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"];
      await db.insert(t.grades).values(grades.map((name, i) => ({ stageId: stage.id, name, sortOrder: i + 1 })));
      const subjects = stage.sortOrder === 3
        ? ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "الفيزياء", "الكيمياء", "الأحياء"]
        : ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "العلوم"];
      await db.insert(t.subjects).values(subjects.map((name, i) => ({ stageId: stage.id, name, sortOrder: i + 1 })));
    }
  }

  await put("library", LIBRARY_DEFAULTS);
  await put("pricing", DEFAULT_PRICING satisfies PricingConfig);
  await put("printing", PRINTING_DEFAULTS);
  await put("backup", BACKUP_DEFAULTS);
  await put("theme", "dark");
  await put("seeded", true);
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const rows = await db.select().from(t.settings).where(eq(t.settings.key, key)).limit(1);
  if (!rows.length) return fallback;
  try {
    return JSON.parse(rows[0].value) as T;
  } catch {
    return fallback;
  }
}

export async function setSetting(key: string, value: unknown) {
  await db
    .insert(t.settings)
    .values({ key, value: JSON.stringify(value), updatedAt: new Date() })
    .onConflictDoUpdate({ target: t.settings.key, set: { value: JSON.stringify(value), updatedAt: new Date() } });
}
