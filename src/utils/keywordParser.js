import * as XLSX from 'xlsx'

export async function parseKeywordSheet(file) {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const firstSheetName = workbook.SheetNames[0]
  if (!firstSheetName) {
    throw new Error('The uploaded file contains no sheets.')
  }

  const sheet = workbook.Sheets[firstSheetName]
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
  if (!rows.length) {
    throw new Error('The uploaded sheet is empty.')
  }

  // Find columns matching "low" and "high" bid
  const headers = Object.keys(rows[0])
  const lowKey = headers.find((h) => h.toLowerCase().includes('low'))
  const highKey = headers.find((h) => h.toLowerCase().includes('high'))
  const kwKey =
    headers.find((h) => h.toLowerCase().includes('keyword')) ||
    headers.find((h) => h !== lowKey && h !== highKey) ||
    headers[0]

  if (!lowKey || !highKey) {
    throw new Error(
      'Could not find "low" and "high" bid columns. Please include columns like "Low Bid" and "High Bid".'
    )
  }

  const keywords = []
  for (const row of rows) {
    const rawLow = String(row[lowKey] ?? '').replace(/[^0-9.-]/g, '')
    const rawHigh = String(row[highKey] ?? '').replace(/[^0-9.-]/g, '')
    const low = parseFloat(rawLow)
    const high = parseFloat(rawHigh)

    if (!Number.isNaN(low) && !Number.isNaN(high) && (low > 0 || high > 0)) {
      const midpoint = (low + high) / 2
      keywords.push({
        keyword: String(row[kwKey] || `Keyword ${keywords.length + 1}`),
        low,
        high,
        midpoint,
      })
    }
  }

  if (!keywords.length) {
    throw new Error('No valid numeric low/high bid rows found in the sheet.')
  }

  const avgCpc =
    keywords.reduce((sum, item) => sum + item.midpoint, 0) / keywords.length

  return {
    fileName: file.name,
    keywords,
    avgCpc: Math.round(avgCpc * 100) / 100,
  }
}
