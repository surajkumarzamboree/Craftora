'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from '@/features/audit-logs/auditLogsApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';
import { AuditLog } from '@/types';
import { ShieldCheck, Eye, Terminal } from 'lucide-react';

export default function AuditLogsPage() {
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit-logs', action, entityType, page],
    queryFn: () => auditLogsApi.list({ action: action || undefined, entity_type: entityType || undefined, page, limit: 20 }),
  });

  const logs = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 20 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrative Security Audit Trail"
        description="Immutable chronological record of administrative actions, verification decisions, and security events."
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <SearchInput
            placeholder="Filter by action (e.g. SELLER_APPROVED)..."
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setAction('');
              setPage(1);
            }}
            className="w-full sm:w-72"
          />

          <Select
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-48 text-xs h-9"
          >
            <option value="">All Entity Types</option>
            <option value="seller_profiles">Seller Profiles</option>
            <option value="products">Products</option>
            <option value="categories">Categories</option>
            <option value="orders">Orders</option>
            <option value="users">Users</option>
          </Select>
        </div>

        <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
          Recorded events: <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
        </div>
      </div>

      {/* Audit Log Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Timestamp</TableHead>
            <TableHead>Actor / Admin</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Target Entity</TableHead>
            <TableHead>IP Address</TableHead>
            <TableHead className="text-right">Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading audit trail records...
              </TableCell>
            </TableRow>
          ) : logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                No audit log entries recorded matching this filter.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {formatDate(log.created_at, true)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-xs text-brand-text-primary">
                      {log.user_name || (log.user_id ? `Admin #${log.user_id}` : 'System Engine')}
                    </span>
                    <span className="text-[11px] text-brand-text-secondary">
                      {log.user_email || ''}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-brand-surface-muted text-brand-primary border border-brand-neutral-border">
                    {log.action}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary">
                  {log.entity_type ? `${log.entity_type} #${log.entity_id ?? ''}` : '—'}
                </TableCell>
                <TableCell className="text-xs font-mono text-brand-text-secondary">
                  {log.ip_address || '127.0.0.1'}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedLog(log)}
                    title="Inspect Metadata"
                    className="h-8 w-8 p-0"
                  >
                    <Eye className="h-4 w-4 text-brand-text-secondary" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination
        page={meta.page}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(p) => setPage(p)}
      />

      {/* Detail Inspection Modal */}
      {selectedLog && (
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
                <Terminal className="h-4 w-4 text-brand-primary" />
                Audit Event Metadata: {selectedLog.action}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-3 py-2 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-brand-surface-muted border border-brand-neutral-border">
                <div>
                  <span className="text-brand-text-secondary block">Event ID:</span>
                  <span className="font-semibold text-brand-text-primary tabular-nums">#{selectedLog.id}</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Timestamp:</span>
                  <span className="font-medium text-brand-text-primary tabular-nums">
                    {formatDate(selectedLog.created_at, true)}
                  </span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">IP Address:</span>
                  <span className="font-mono text-brand-text-primary">{selectedLog.ip_address || '127.0.0.1'}</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Target:</span>
                  <span className="font-medium text-brand-text-primary">
                    {selectedLog.entity_type} #{selectedLog.entity_id}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-brand-text-secondary font-medium block mb-1">
                  Structured Payload Details:
                </span>
                <pre className="p-3 rounded-md bg-neutral-900 text-neutral-100 font-mono text-[11px] overflow-x-auto max-h-60 leading-relaxed">
                  {selectedLog.details
                    ? typeof selectedLog.details === 'string'
                      ? selectedLog.details
                      : JSON.stringify(selectedLog.details, null, 2)
                    : 'No additional metadata payload attached.'}
                </pre>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setSelectedLog(null)}>
                Dismiss
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
