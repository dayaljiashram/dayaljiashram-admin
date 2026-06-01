"use client"

import { useState } from "react"
import { type ColumnDef, flexRender, getCoreRowModel, getPaginationRowModel, useReactTable, type SortingState, getSortedRowModel, type ColumnFiltersState, getFilteredRowModel, type PaginationState, type OnChangeFn } from "@tanstack/react-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  isLoading?: boolean
  searchField?: string
  filterField?: string
  filterOptions?: { label: string; value: string }[]
  manualPagination?: boolean
  pageCount?: number
  pagination?: PaginationState
  onPaginationChange?: OnChangeFn<PaginationState>
  onSearchChange?: (value: string) => void
  searchValue?: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  searchField,
  filterField,
  filterOptions,
  manualPagination = false,
  pageCount,
  pagination,
  onPaginationChange,
  onSearchChange,
  searchValue = "",
}: DataTableProps<TData, TValue>) {
  const [localSearchValue, setLocalSearchValue] = useState(searchValue)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})

  const table = useReactTable({
    data,
    columns,
    pageCount: pageCount,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    onPaginationChange: onPaginationChange,
    manualPagination: manualPagination,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      pagination: manualPagination ? pagination : undefined,
    },
  })

  return (
    <div className="space-y-4">
      {(searchField || filterField) && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {searchField && (
              <div className="flex items-center gap-2">
                <Input
                  placeholder={`Search ${searchField}...`}
                  value={manualPagination ? localSearchValue : (table.getColumn(searchField)?.getFilterValue() as string) ?? ""}
                  onChange={(event) => {
                    if (manualPagination) {
                      setLocalSearchValue(event.target.value)
                    } else {
                      table.getColumn(searchField)?.setFilterValue(event.target.value)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && manualPagination && onSearchChange) {
                      onSearchChange(localSearchValue)
                    }
                  }}
                  className="max-w-sm"
                />
                {manualPagination && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex items-center gap-2"
                    onClick={() => onSearchChange?.(localSearchValue)}
                  >
                    <Search className="h-4 w-4" />
                    <span>Search</span>
                  </Button>
                )}
              </div>
            )}
            {filterField && filterOptions && (
              <Select
                value={(table.getColumn(filterField)?.getFilterValue() as string) ?? "all"}
                onValueChange={(value) => {
                  if (value === "all") {
                    table.getColumn(filterField)?.setFilterValue("")
                  } else {
                    table.getColumn(filterField)?.setFilterValue(value)
                  }
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  {filterOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        {/* <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s)
          selected.
        </div> */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
