import type { APIRoute, GetStaticPaths } from 'astro'
import { printSheets, sheetPdf, type PrintSheet } from '../../lib/print-sheets.ts'

export const getStaticPaths = (() =>
  printSheets.map((sheet) => ({
    params: { sheet: sheet.file },
    props: sheet,
  }))) satisfies GetStaticPaths

export const GET: APIRoute<PrintSheet> = ({ props }) =>
  new Response(sheetPdf(props), { headers: { 'content-type': 'application/pdf' } })
