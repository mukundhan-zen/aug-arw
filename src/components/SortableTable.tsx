import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Filter, Search } from 'lucide-react';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface SortableTableProps {
  data: any[];
  columns: TableColumn[];
  onRowClick?: (row: any) => void;
  className?: string;
  showFilters?: boolean;
  searchPlaceholder?: string;
}

type SortDirection = 'asc' | 'desc' | null;

const SortableTable: React.FC<SortableTableProps> = ({
  data,
  columns,
  onRowClick,
  className = '',
  showFilters = true,
  searchPlaceholder = 'Search...'
}) => {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState('');

  // Handle sorting
  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      } else {
        setSortDirection('asc');
      }
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  // Handle column filters
  const handleFilterChange = (columnKey: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [columnKey]: value
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({});
    setGlobalSearch('');
  };

  // Process data with filters and sorting
  const processedData = useMemo(() => {
    let filtered = [...data];

    // Apply global search
    if (globalSearch.trim()) {
      const searchTerm = globalSearch.toLowerCase();
      filtered = filtered.filter(row =>
        columns.some(col => {
          const value = row[col.key];
          return value?.toString().toLowerCase().includes(searchTerm);
        })
      );
    }

    // Apply column filters
    Object.entries(filters).forEach(([columnKey, filterValue]) => {
      if (filterValue.trim()) {
        const filterTerm = filterValue.toLowerCase();
        filtered = filtered.filter(row => {
          const value = row[columnKey];
          return value?.toString().toLowerCase().includes(filterTerm);
        });
      }
    });

    // Apply sorting
    if (sortColumn && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];
        
        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return sortDirection === 'asc' ? 1 : -1;
        if (bValue == null) return sortDirection === 'asc' ? -1 : 1;
        
        // Handle different data types
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        // String comparison
        const aStr = aValue.toString().toLowerCase();
        const bStr = bValue.toString().toLowerCase();
        
        if (aStr < bStr) return sortDirection === 'asc' ? -1 : 1;
        if (aStr > bStr) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, filters, globalSearch, sortColumn, sortDirection, columns]);

  const getSortIcon = (columnKey: string) => {
    if (sortColumn !== columnKey) {
      return <ChevronUp className="sort-icon w-4 h-4 opacity-30" />;
    }
    return sortDirection === 'asc' 
      ? <ChevronUp className="sort-icon w-4 h-4" />
      : <ChevronDown className="sort-icon w-4 h-4" />;
  };

  const hasActiveFilters = globalSearch.trim() || Object.values(filters).some(f => f.trim());

  return (
    <div className={`table-container ${className}`}>
      {/* Filter Controls */}
      {showFilters && (
        <div className="filter-container">
          {/* Global Search */}
          <div className="filter-group">
            <label className="filter-label">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-tertiary" />
              </div>
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>

          {/* Column Filters */}
          {columns.filter(col => col.filterable).map(column => (
            <div key={column.key} className="filter-group">
              <label className="filter-label">{column.label}</label>
              <input
                type="text"
                placeholder={`Filter ${column.label.toLowerCase()}...`}
                value={filters[column.key] || ''}
                onChange={(e) => handleFilterChange(column.key, e.target.value)}
                className="input"
              />
            </div>
          ))}

          {/* Clear Filters */}
          {hasActiveFilters && (
            <div className="filter-group">
              <label className="filter-label">&nbsp;</label>
              <button
                onClick={clearFilters}
                className="btn-primary"
                style={{ backgroundColor: 'var(--accent-warning)' }}
              >
                <Filter className="w-4 h-4" />
                Clear Filters
              </button>
            </div>
          )}

          {/* Results Count */}
          <div className="filter-group">
            <label className="filter-label">Results</label>
            <div className="text-secondary text-small">
              {processedData.length} of {data.length} rows
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {columns.map(column => (
                <th
                  key={column.key}
                  className={column.sortable ? 'sortable-header' : ''}
                  style={{ width: column.width }}
                  onClick={column.sortable ? () => handleSort(column.key) : undefined}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate">{column.label}</span>
                    {column.sortable && getSortIcon(column.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {processedData.length > 0 ? (
              processedData.map((row, index) => (
                <tr
                  key={index}
                  className={onRowClick ? 'cursor-pointer' : ''}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map(column => (
                    <td key={column.key} className="truncate">
                      {column.render 
                        ? column.render(row[column.key], row)
                        : row[column.key]?.toString() || 'N/A'
                      }
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center text-muted py-8">
                  {hasActiveFilters ? 'No results match your filters' : 'No data available'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SortableTable;