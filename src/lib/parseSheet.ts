import * as XLSX from 'xlsx';

export async function parseSheet(
  file: File,
): Promise<{ columns: string[]; rows: object[] }> {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('No sheets found in file');
  }

  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];

  if (!sheet) {
    throw new Error('No sheets found in file');
  }

  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (jsonRows.length === 0) {
    throw new Error('Sheet appears to be empty');
  }

  const firstRow = jsonRows[0];
  const columns = Object.keys(firstRow).map((key) => String(key));

  const rows = jsonRows.filter((row) =>
    Object.values(row).some((value) => value !== ''),
  ) as object[];

  if (rows.length === 0) {
    throw new Error('Sheet appears to be empty');
  }

  return { columns, rows };
}

