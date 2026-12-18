export const COLUMNS = [
    { key: 'number', label: 'Number', sortable: true, locked: true, default: true },
    { key: 'customer', label: 'Customer', sortable: true, default: true },
    { key: 'status', label: 'Status', default: true },
    { key: 'created_at', label: 'Created', sortable: true, default: true },
    { key: 'total', label: 'Total', sortable: true, align: 'right', default: true },
    { key: 'notes', label: 'Notes' },
];

export const SORT_OPTIONS = COLUMNS.filter((column) => column.sortable).map((column) => ({ field: column.key, label: column.label }));
