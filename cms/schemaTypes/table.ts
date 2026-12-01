import { defineArrayMember, defineField, defineType } from 'sanity'

// A plain table inside a post's text (spec comparisons, test conditions): rows of text cells, the first row shown as the header
export const table = defineType({
  name: 'table',
  title: 'Table',
  type: 'object',
  fields: [
    defineField({
      name: 'rows', title: 'Rows', type: 'array', description: 'The first row is the header.',
      of: [defineArrayMember({ type: 'object', name: 'row', fields: [defineField({ name: 'cells', title: 'Cells', type: 'array', of: [{ type: 'string' }] })], preview: { select: { cells: 'cells' }, prepare: ({ cells }) => ({ title: (cells ?? []).join(' | ') }) } })],
    }),
  ],
  preview: { select: { rows: 'rows' }, prepare: ({ rows }) => ({ title: `Table, ${rows?.length ?? 0} rows`, subtitle: (rows?.[0]?.cells ?? []).join(' | ') }) },
})
