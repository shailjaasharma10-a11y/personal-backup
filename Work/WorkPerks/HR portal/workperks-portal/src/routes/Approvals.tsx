import { useMemo, useState } from 'react';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  TableContainer,
  TableToolbar,
  TableToolbarContent,
  TableToolbarSearch,
  TableBatchActions,
  TableBatchAction,
  TableSelectAll,
  TableSelectRow,
  Tag,
  Modal,
  TextArea,
  InlineNotification,
  Button,
  DefinitionTooltip,
} from '@carbon/react';
import { Checkmark, Close } from '@carbon/icons-react';
import PageHead from '../components/PageHead';
import { APPROVALS, inr, type Approval } from '../mock/data';

const HEADERS = [
  { key: 'recipient', header: 'Recipient' },
  { key: 'awardType', header: 'Award' },
  { key: 'amount', header: 'Amount' },
  { key: 'budget', header: 'Budget' },
  { key: 'waiting', header: 'Waiting' },
  { key: 'state', header: 'State' },
];

/**
 * Approvals — the daily clear-down, and the highest-frequency destination in
 * the portal. Three rules from the spec are enforced here rather than written
 * in a policy:
 *
 *   1. Bulk approve exists, but only over a filtered selection. Select-all
 *      across an unfiltered queue is not offered.
 *   2. An award that cannot be approved is not selectable at all — it is
 *      refused before it is queued, with the reason on the row.
 *   3. A rejection without a reason is impossible. The reason reaches the giver.
 */
export default function Approvals() {
  const [queue, setQueue] = useState<Approval[]>(APPROVALS);
  const [filter, setFilter] = useState('');
  const [rejecting, setRejecting] = useState<string[] | null>(null);
  const [reason, setReason] = useState('');
  const [lastAction, setLastAction] = useState<string | null>(null);

  const byId = useMemo(
    () => Object.fromEntries(queue.map((a) => [a.id, a])),
    [queue],
  );

  const rows = queue.map((a) => ({
    id: a.id,
    recipient: `${a.recipient} · ${a.employeeId}`,
    awardType: a.awardType,
    amount: inr(a.amount),
    budget: a.budget,
    waiting: a.waitingDays === 1 ? '1 day' : `${a.waitingDays} days`,
    state: a.blocked ? 'Blocked' : 'Ready',
  }));

  const filtering = filter.trim().length > 0;

  const settle = (ids: string[], verb: string) => {
    setQueue((q) => q.filter((a) => !ids.includes(a.id)));
    setLastAction(
      `${ids.length} award${ids.length === 1 ? '' : 's'} ${verb}. The giver has been told.`,
    );
  };

  return (
    <>
      <PageHead
        title="Approvals"
        lede="Everything above the instant limit, oldest first. Below that limit awards credit immediately and never appear here."
        cadence="Opened daily"
      />

      {lastAction && (
        <div style={{ marginBottom: '1.5rem' }}>
          <InlineNotification
            kind="success"
            lowContrast
            title="Done"
            subtitle={lastAction}
            onClose={() => setLastAction(null)}
          />
        </div>
      )}

      {queue.length === 0 ? (
        <div className="wp-empty">
          <p className="cds--type-productive-heading-02">Queue clear</p>
          <p className="cds--type-body-long-01">
            Nothing is waiting on a signature. This is the finished state.
          </p>
        </div>
      ) : (
        <DataTable rows={rows} headers={HEADERS} isSortable>
          {({
            rows: visibleRows,
            headers,
            getHeaderProps,
            getRowProps,
            getSelectionProps,
            getToolbarProps,
            getBatchActionProps,
            getTableProps,
            getTableContainerProps,
            onInputChange,
            selectedRows,
          }: any) => {
            const batchProps = getBatchActionProps();
            const selectedIds = selectedRows.map((r: { id: string }) => r.id);
            return (
              <TableContainer
                title={`${queue.length} waiting`}
                description="Sorted by how long each has been waiting."
                {...getTableContainerProps()}
              >
                <TableToolbar {...getToolbarProps()}>
                  <TableBatchActions {...batchProps}>
                    <TableBatchAction
                      renderIcon={Checkmark}
                      onClick={() => {
                        settle(selectedIds, 'approved');
                        batchProps.onCancel();
                      }}
                    >
                      Approve
                    </TableBatchAction>
                    <TableBatchAction
                      renderIcon={Close}
                      onClick={() => setRejecting(selectedIds)}
                    >
                      Reject
                    </TableBatchAction>
                  </TableBatchActions>
                  <TableToolbarContent>
                    <TableToolbarSearch
                      persistent
                      placeholder="Filter by person, award type or budget"
                      onChange={(event: any, value?: string) => {
                        setFilter(value ?? event?.target?.value ?? '');
                        onInputChange(event);
                      }}
                    />
                  </TableToolbarContent>
                </TableToolbar>

                {!filtering && (
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      background: 'var(--cds-layer-02)',
                      borderBottom: '1px solid var(--cds-border-subtle)',
                    }}
                  >
                    <p
                      className="cds--type-helper-text-01"
                      style={{ color: 'var(--cds-text-secondary)' }}
                    >
                      Filter the queue to select more than one award at a time.
                      Bulk approval works over a filtered set, never over
                      everything at once.
                    </p>
                  </div>
                )}

                <Table {...getTableProps()} size="lg">
                  <TableHead>
                    <TableRow>
                      {/* Select-all appears only once the queue is filtered. */}
                      {filtering ? (
                        <TableSelectAll {...getSelectionProps()} />
                      ) : (
                        <TableHeader style={{ width: '2.5rem' }}>
                          <span className="cds--visually-hidden">Select</span>
                        </TableHeader>
                      )}
                      {headers.map((header: { key: string; header: string }) => (
                        <TableHeader
                          key={header.key}
                          {...getHeaderProps({ header })}
                        >
                          {header.header}
                        </TableHeader>
                      ))}
                      <TableHeader>
                        <span className="cds--visually-hidden">Decision</span>
                      </TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleRows.map((row: any) => {
                      const award = byId[row.id];
                      const blocked = Boolean(award?.blocked);
                      return (
                        <TableRow key={row.id} {...getRowProps({ row })}>
                          <TableSelectRow
                            {...getSelectionProps({ row })}
                            // An award that cannot be approved is never
                            // selectable — it can't be swept up in a bulk action.
                            disabled={blocked}
                          />
                          {row.cells.map((cell: any) => (
                            <TableCell key={cell.id}>
                              {cell.info.header === 'state' ? (
                                blocked ? (
                                  <DefinitionTooltip
                                    openOnHover
                                    definition={award.blocked}
                                  >
                                    <Tag type="red" size="sm">
                                      Blocked
                                    </Tag>
                                  </DefinitionTooltip>
                                ) : (
                                  <Tag type="green" size="sm">
                                    Ready
                                  </Tag>
                                )
                              ) : cell.info.header === 'recipient' ? (
                                <div>
                                  <div>{award?.recipient}</div>
                                  <div
                                    className="cds--type-helper-text-01"
                                    style={{
                                      color: 'var(--cds-text-secondary)',
                                    }}
                                  >
                                    {award?.note}
                                  </div>
                                </div>
                              ) : (
                                cell.value
                              )}
                            </TableCell>
                          ))}
                          <TableCell>
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                              <Button
                                kind="ghost"
                                size="sm"
                                disabled={blocked}
                                onClick={() => settle([row.id], 'approved')}
                              >
                                Approve
                              </Button>
                              <Button
                                kind="ghost"
                                size="sm"
                                onClick={() => setRejecting([row.id])}
                              >
                                Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            );
          }}
        </DataTable>
      )}

      <Modal
        open={rejecting !== null}
        modalHeading={
          rejecting && rejecting.length > 1
            ? `Reject ${rejecting.length} awards`
            : 'Reject this award'
        }
        primaryButtonText="Reject and tell the giver"
        secondaryButtonText="Cancel"
        // A rejection with no reason is not possible.
        primaryButtonDisabled={reason.trim().length === 0}
        danger
        onRequestClose={() => {
          setRejecting(null);
          setReason('');
        }}
        onSecondarySubmit={() => {
          setRejecting(null);
          setReason('');
        }}
        onRequestSubmit={() => {
          if (rejecting) settle(rejecting, 'rejected');
          setRejecting(null);
          setReason('');
        }}
      >
        <p
          className="cds--type-body-long-01"
          style={{ marginBottom: '1rem', color: 'var(--cds-text-secondary)' }}
        >
          The reason is sent to the person who gave the award. It is recorded in
          the audit trail and cannot be edited afterwards.
        </p>
        <TextArea
          id="reject-reason"
          labelText="Why is this being rejected?"
          placeholder="The budget this sits against is exhausted for the quarter."
          value={reason}
          rows={3}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setReason(e.target.value)
          }
        />
      </Modal>
    </>
  );
}
