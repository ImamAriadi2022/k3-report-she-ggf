/**
 * Format Date or ISO date string into YYYYMMDD.
 */
export function formatDateKey(date?: Date | string): string {
  const d = date ? new Date(date) : new Date();
  const safeDate = Number.isNaN(d.getTime()) ? new Date() : d;
  const year = safeDate.getFullYear();
  const month = String(safeDate.getMonth() + 1).padStart(2, '0');
  const day = String(safeDate.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Generates daily auto-incremented Incident Number: INS/YYYYMMDD/001
 * Automatically resets to 001 on each new transaction date.
 */
export function generateIncidentNumber(
  existingCodes: string[],
  date?: Date | string
): string {
  const dateKey = formatDateKey(date);
  const prefix = `INS/${dateKey}/`;

  const maxSeq = existingCodes
    .filter((code) => code.startsWith(prefix))
    .reduce((max, code) => {
      const seqPart = Number.parseInt(code.slice(prefix.length), 10);
      return Number.isNaN(seqPart) ? max : Math.max(max, seqPart);
    }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * Generates daily auto-incremented CAPA Number: CAPA/YYYYMMDD/0001
 * Automatically resets to 0001 on each new transaction date.
 */
export function generateCapaNumber(
  existingCodes: string[],
  date?: Date | string
): string {
  const dateKey = formatDateKey(date);
  const prefix = `CAPA/${dateKey}/`;

  const maxSeq = existingCodes
    .filter((code) => code.startsWith(prefix))
    .reduce((max, code) => {
      const seqPart = Number.parseInt(code.slice(prefix.length), 10);
      return Number.isNaN(seqPart) ? max : Math.max(max, seqPart);
    }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

/**
 * Generates daily auto-incremented Inspection Number: INSP/YYYYMMDD/001
 * Automatically resets to 001 on each new transaction date.
 */
export function generateInspectionNumber(
  existingCodes: string[],
  date?: Date | string
): string {
  const dateKey = formatDateKey(date);
  const prefix = `INSP/${dateKey}/`;

  const maxSeq = existingCodes
    .filter((code) => code.startsWith(prefix))
    .reduce((max, code) => {
      const seqPart = Number.parseInt(code.slice(prefix.length), 10);
      return Number.isNaN(seqPart) ? max : Math.max(max, seqPart);
    }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}
