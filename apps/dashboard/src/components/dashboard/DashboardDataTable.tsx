import type { ReactNode } from 'react'
import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
  type ColumnHelper,
  type RowData,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

interface DashboardDataTableProps<Row extends RowData> {
  data: Row[]
  columns: ReturnType<ColumnHelper<typeof dashboardTableFeatures, Row>['columns']>
  caption: string
  emptyMessage?: ReactNode
  className?: string
}

export const dashboardTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
})

export function DashboardDataTable<Row extends RowData>({
  data,
  columns,
  caption,
  emptyMessage = 'Nenhum registro encontrado.',
  className = '',
}: DashboardDataTableProps<Row>) {
  const table = useTable({
    features: dashboardTableFeatures,
    data,
    columns,
  })

  return (
    <div className={`dashboard-table-scroll ${className}`}>
      <table className="dashboard-data-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const direction = header.column.getIsSorted()
                const canSort = header.column.getCanSort()
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      direction === 'asc'
                        ? 'ascending'
                        : direction === 'desc'
                          ? 'descending'
                          : 'none'
                    }
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        aria-label={`Ordenar por ${String(header.column.columnDef.header)}`}
                      >
                        <table.FlexRender header={header} />
                        {direction === 'asc' ? (
                          <ArrowUp aria-hidden="true" size={14} />
                        ) : direction === 'desc' ? (
                          <ArrowDown aria-hidden="true" size={14} />
                        ) : (
                          <ArrowUpDown aria-hidden="true" size={14} />
                        )}
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="dashboard-table-empty-cell" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
