// Serialize the current input list, including hidden detail columns.
// Prefix spreadsheet formula-like cells before quoting; never evaluate data.
export type FilaCsv = {
  numero: number; nombre: string; senal: string; phantom: boolean;
  mic: string; stand: string; fase: boolean; nota: string;
};
const cell = (value: unknown) => {
  const s = String(value ?? '').replaceAll('\0', '');
  const literal = /^(?:[\s\u200B\uFEFF]*[=+@-]|[\t\r\n])/.test(s) ? "'" + s : s;
  return '"' + literal.replaceAll('"', '""') + '"';
};
export function canalesCsv(canales: readonly FilaCsv[], idioma: 'es' | 'en' = 'es'): string {
  const es = idioma === 'es';
  const headers = es ? ['Canal','Fuente','Señal','48 V','Mic/DI','Pie','Fase Ø','Nota'] :
    ['Channel','Source','Signal','48 V','Mic/DI','Stand','Phase Ø','Note'];
  const seen = new Set<number>();
  const rows = canales.map(c => {
    if (!Number.isSafeInteger(c.numero) || c.numero < 1 || seen.has(c.numero)) {
      throw new TypeError('Invalid or duplicate channel number');
    }
    if (typeof c.phantom !== 'boolean' || typeof c.fase !== 'boolean') throw new TypeError('Invalid channel flags');
    seen.add(c.numero);
    const yes = es ? 'Sí' : 'Yes';
    return [c.numero,c.nombre,c.senal,c.phantom ? yes : 'No',c.mic,c.stand,c.fase ? yes : 'No',c.nota];
  });
  return '\uFEFF' + [headers,...rows].map(row => row.map(cell).join(es ? ';' : ',')).join('\r\n') + '\r\n';
}
export function descargarCanalesCsv(canales: readonly FilaCsv[], idioma: 'es' | 'en'): void {
  const url = URL.createObjectURL(new Blob([canalesCsv(canales, idioma)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = idioma === 'es' ? 'stageplot-canales.csv' : 'stageplot-channels.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
