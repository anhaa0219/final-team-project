// Lesson numbering and unlock rules, shared by /simulation and /simulation/[lesson].

export const LESSONS_PER_CATEGORY = 40;
export const TOTAL_LESSONS = 800;

// Draft names for the 20 topics of the traffic rules — replace with the official chapter names.
export const CATEGORIES = [
  'Ерөнхий ойлголт',
  'Жолоочийн үүрэг',
  'Замын тэмдэг',
  'Замын тэмдэглэл',
  'Гэрлэн дохио',
  'Зохицуулагчийн дохио',
  'Хөдөлгөөн эхлэх, маневр',
  'Зорчих хэсэгт байрлах',
  'Хурд',
  'Гүйцэж түрүүлэх',
  'Зогсох, зогсоол',
  'Уулзвар нэвтрэх',
  'Явган хүний гарц',
  'Төмөр замын гарам',
  'Авто зам',
  'Суурин газар',
  'Гэрэлтүүлэг, дохио',
  'Чирэх, ачаа тээвэр',
  'Техникийн нөхцөл',
  'Анхны тусламж',
] as const;

export function isValidLesson(lessonNumber: number): boolean {
  return Number.isInteger(lessonNumber) && lessonNumber >= 1 && lessonNumber <= TOTAL_LESSONS;
}

/** 0-based category index of a lesson. */
export function categoryOf(lessonNumber: number): number {
  return Math.floor((lessonNumber - 1) / LESSONS_PER_CATEGORY);
}

/** 1-based position of the lesson inside its category (1..40). */
export function positionInCategory(lessonNumber: number): number {
  return ((lessonNumber - 1) % LESSONS_PER_CATEGORY) + 1;
}

export function lessonsOfCategory(categoryIndex: number): number[] {
  const first = categoryIndex * LESSONS_PER_CATEGORY + 1;
  return Array.from({ length: LESSONS_PER_CATEGORY }, (_, i) => first + i);
}

/** First lesson of every category is open; any other lesson opens when the one before it is passed. */
export function isUnlocked(lessonNumber: number, passed: ReadonlySet<number>): boolean {
  if (!isValidLesson(lessonNumber)) return false;
  if (positionInCategory(lessonNumber) === 1) return true;
  return passed.has(lessonNumber - 1);
}

export function nextLesson(lessonNumber: number): number | null {
  if (positionInCategory(lessonNumber) === LESSONS_PER_CATEGORY) return null;
  return lessonNumber + 1;
}
