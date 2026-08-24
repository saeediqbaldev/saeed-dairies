'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  User,
  ShieldCheck,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { useModalDismiss } from '@/lib/hooks/useModalDismiss';
import { PendingUpdateApproval } from '@/lib/types';
import { formatTime12h, formatDateUTC5, formatDateTimeUTC5 } from '@/lib/dateUtils';

interface ApprovalRequestsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApprovalRequestsModal({ isOpen, onClose }: ApprovalRequestsModalProps) {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { pendingApprovals, approveUpdateRequest, rejectUpdateRequest } = useData();

  const { modalRef, handleBackdropClick } = useModalDismiss({ isOpen, onClose });

  const [selectedReq, setSelectedReq] = useState<PendingUpdateApproval | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  if (!isOpen) return null;

  const pendingList = pendingApprovals.filter(p => p.status === 'PENDING');
  const pastList = pendingApprovals.filter(p => p.status !== 'PENDING');

  const handleApprove = (id: string) => {
    approveUpdateRequest(id, currentUser?.fullName || 'Super Admin');
    setSelectedReq(null);
  };

  const handleReject = (id: string) => {
    rejectUpdateRequest(id, currentUser?.fullName || 'Super Admin', rejectReason);
    setSelectedReq(null);
    setShowRejectInput(false);
    setRejectReason('');
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                Record Update Approvals
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Staff record modification requests requiring leadership sign-off (PKT / UTC+5)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="mt-4 space-y-4">
          {pendingList.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
              All staff update requests have been reviewed and approved.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingList.map(req => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {req.entityType}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {req.entityTitle}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Requested by <span className="font-semibold text-slate-700 dark:text-slate-300">{req.requestedByUserName}</span> ({req.requestedByUserRole}) • <span className="font-mono text-emerald-600 font-semibold">{formatDateTimeUTC5(req.requestedAt)}</span>
                    </p>

                    {/* Proposed changes preview */}
                    <div className="mt-2 rounded-xl bg-white p-2 text-[11px] font-mono text-slate-700 dark:bg-slate-900 dark:text-slate-300 border border-border">
                      <span className="font-bold text-slate-400 text-[10px] uppercase block mb-0.5">Proposed Modifications:</span>
                      {Object.entries(req.proposedChanges).map(([k, v]) => (
                        <span key={k} className="inline-block mr-3">
                          <span className="text-emerald-600 font-semibold">{k}:</span> {String(v)}
                        </span>
                      ))}
                    </div>
                  </div>

                  {isAdminOrChief && (
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedReq(req);
                          setShowRejectInput(true);
                        }}
                        className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 transition"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Rejection reason modal input */}
          {showRejectInput && selectedReq && (
            <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50/80 p-3.5 dark:border-rose-900/50 dark:bg-rose-950/30">
              <label className="block text-xs font-bold text-rose-800 dark:text-rose-300 mb-1">
                Reason for Rejection (Optional)
              </label>
              <input
                type="text"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="e.g. Incomplete lab report / conflicting tag numbers"
                className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  onClick={() => setShowRejectInput(false)}
                  className="px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReject(selectedReq.id)}
                  className="rounded-xl bg-rose-600 px-3.5 py-1 text-xs font-bold text-white shadow-sm"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
