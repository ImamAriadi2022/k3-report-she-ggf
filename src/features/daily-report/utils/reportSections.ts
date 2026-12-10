/**
 * Mengubah teks laporan menjadi daftar poin.
 * Mendukung teks multi-baris dengan awalan bullet atau nomor.
 */
export function parseReportPoints(value?: string | null): string[] {
  return (value ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((line) =>
      line
        .replace(/^[-*•]\s*/, '')
        .replace(/^\d+[.)]\s+/, '')
        .trim()
    )
    .filter((line) => line.length > 0);
}
