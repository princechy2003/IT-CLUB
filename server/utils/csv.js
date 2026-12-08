/** Minimal CSV writer for admin exports (no dependency needed). */

const escape = (value) => {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (rows, columns) => {
  const header = columns.map((column) => escape(column.label)).join(',');
  const body = rows
    .map((row) =>
      columns
        .map((column) => escape(typeof column.value === 'function' ? column.value(row) : row[column.key]))
        .join(',')
    )
    .join('\n');
  return `${header}\n${body}\n`;
};

export const sendCsv = (res, filename, csv) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  // UTF-8 BOM so Excel opens Nepali names correctly.
  res.send(`\uFEFF${csv}`);
};
