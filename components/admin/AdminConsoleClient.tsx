'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Flag,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  usePreferences,
  type ManagedRole,
} from '@/components/providers/PreferencesProvider';
import { formatPropertyPrice } from '@/lib/format/currency';
import { cn } from '@/lib/utils';
import type { PropertyRecord } from '@/types/property';

type AdminTab = 'roles' | 'listings' | 'enquiries' | 'reports';

const ROLE_LABELS: Record<ManagedRole, string> = {
  buyer: 'Buyer',
  owner: 'Owner',
  dealer: 'Dealer',
};

const ROLE_BADGE_STYLES: Record<ManagedRole, string> = {
  buyer: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  owner: 'border-[#B9E2CE] bg-[#EAF7F1] text-[#0F5132]',
  dealer: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#334155]',
};

export function AdminConsoleClient({
  seedListings,
}: {
  seedListings: PropertyRecord[];
}) {
  const {
    managedAccounts,
    updateAccountRole,
    toggleAccountActive,
    addManagedAccount,
    demoListings,
    removeDemoListing,
    pausedListingIds,
    toggleListingPaused,
    enquiriesLog,
    reportRecords,
    updateReportStatus,
  } = usePreferences();

  const [activeTab, setActiveTab] = useState<AdminTab>('roles');
  const [roleFilter, setRoleFilter] = useState<'all' | ManagedRole>('all');
  const [accountSearch, setAccountSearch] = useState('');
  const [listingRoleFilter, setListingRoleFilter] = useState<'all' | 'owner' | 'dealer'>('all');
  const [listingSearch, setListingSearch] = useState('');

  // Quick-add account form (demo session only, zero PII persisted)
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<ManagedRole>('buyer');
  const [newCity, setNewCity] = useState('Vadodara');
  const [newNote, setNewNote] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const counts = useMemo(() => {
    const buyers = managedAccounts.filter((a) => a.role === 'buyer').length;
    const owners = managedAccounts.filter((a) => a.role === 'owner').length;
    const dealers = managedAccounts.filter((a) => a.role === 'dealer').length;
    const openReports = reportRecords.filter((r) => r.status === 'open').length;
    return { buyers, owners, dealers, openReports };
  }, [managedAccounts, reportRecords]);

  const filteredAccounts = useMemo(() => {
    const q = accountSearch.trim().toLowerCase();
    return managedAccounts.filter((a) => {
      if (roleFilter !== 'all' && a.role !== roleFilter) return false;
      if (q && !a.name.toLowerCase().includes(q) && !a.city.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [managedAccounts, roleFilter, accountSearch]);

  const allListings = useMemo(() => {
    const submittedIds = new Set(demoListings.map((d) => d.id));
    const combined = [...demoListings, ...seedListings];
    const q = listingSearch.trim().toLowerCase();
    return combined
      .filter((item) => {
        if (listingRoleFilter !== 'all' && item.postedByType !== listingRoleFilter) return false;
        if (
          q &&
          !item.title.toLowerCase().includes(q) &&
          !item.city.toLowerCase().includes(q) &&
          !item.locality.toLowerCase().includes(q) &&
          !item.id.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((item) => ({
        item,
        isSubmittedDraft: submittedIds.has(item.id),
        paused: pausedListingIds.includes(item.id),
      }));
  }, [demoListings, seedListings, listingRoleFilter, listingSearch, pausedListingIds]);

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2) return;
    addManagedAccount({
      name: trimmed,
      role: newRole,
      city: newCity.trim() || 'Vadodara',
      activityNote: newNote.trim() || `Added as ${ROLE_LABELS[newRole]} by Main Admin`,
    });
    setNewName('');
    setNewNote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#246BFD]">
              <ShieldCheck className="h-4 w-4" />
              Main Admin · Single Oversight Console
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
              Manage Buyers, Owners &amp; Dealers
            </h1>
            <p className="text-sm leading-relaxed text-[#667386]">
              All platform roles are strictly limited to <strong>Buyer</strong>,{' '}
              <strong>Owner</strong>, and <strong>Dealer</strong> — overseen equally here by the
              Main Admin with no paid tiers or verified badges. Changes update live in this browser
              session (frontend prototype; no backend database).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/sell?role=owner"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#142238] hover:bg-[#F5F7FA]"
            >
              + Owner Intake
            </Link>
            <Link
              href="/sell?role=dealer"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#246BFD] px-4 text-xs font-semibold text-white hover:bg-[#1857D6]"
            >
              + Dealer Intake
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#667386]">Buyers</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#142238] tabular-nums">{counts.buyers}</p>
          </div>
          <div className="rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#667386]">Owners</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#142238] tabular-nums">{counts.owners}</p>
          </div>
          <div className="rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#667386]">Dealers</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#142238] tabular-nums">{counts.dealers}</p>
          </div>
          <div className="rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#667386]">Total Listings</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#142238] tabular-nums">
              {demoListings.length + seedListings.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#667386]">Open Reports</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#C03221] tabular-nums">
              {counts.openReports}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Main Admin sections"
        className="flex flex-wrap gap-2 border-b border-[#E1E7EF] pb-3"
      >
        {(
          [
            { id: 'roles', label: `Buyers, Owners & Dealers (${managedAccounts.length})`, icon: Users },
            { id: 'listings', label: `Listings (${demoListings.length + seedListings.length})`, icon: Building2 },
            { id: 'enquiries', label: `Property Enquiries (${enquiriesLog.length})`, icon: MessageSquare },
            { id: 'reports', label: `Reported Listings (${reportRecords.length})`, icon: Flag },
          ] as { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs sm:text-sm font-semibold transition-colors',
                active
                  ? 'border-[#142238] bg-[#142238] text-white'
                  : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Role Directory (Buyers, Owners, Dealers) */}
      {activeTab === 'roles' && (
        <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'buyer', 'owner', 'dealer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={cn(
                    'h-9 rounded-lg border px-3 text-xs font-semibold transition-colors',
                    roleFilter === r
                      ? 'border-[#246BFD] bg-[#EEF4FF] text-[#1857D6]'
                      : 'border-[#E1E7EF] bg-white text-[#526277] hover:bg-[#F8FAFC]'
                  )}
                >
                  {r === 'all' ? 'All Roles' : `${ROLE_LABELS[r]}s`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667386]" />
                <input
                  type="text"
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  placeholder="Search name or city..."
                  aria-label="Search accounts"
                  className="h-9 w-full rounded-lg border border-[#CBD5E1] pl-8 pr-3 text-xs text-[#142238] focus:border-[#246BFD] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#246BFD] px-3.5 text-xs font-semibold text-white hover:bg-[#1857D6]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Record
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAccount}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#D8E2F0] bg-[#F8FAFC] p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name or firm (demo)"
                className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#142238]"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as ManagedRole)}
                aria-label="Select role"
                className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#142238]"
              >
                <option value="buyer">Buyer</option>
                <option value="owner">Owner</option>
                <option value="dealer">Dealer</option>
              </select>
              <input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="City (e.g. Vadodara)"
                className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#142238]"
              />
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#142238] px-4 text-xs font-semibold text-white hover:bg-[#243857]"
              >
                Save to Session
              </button>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Optional note (e.g. Looking for 2 BHK rental)"
                className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#142238] sm:col-span-4"
              />
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E1E7EF] text-[11px] font-bold uppercase tracking-wider text-[#667386]">
                  <th className="py-2.5 pr-4">Account (Demo)</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">City</th>
                  <th className="py-2.5 pr-4">Activity Note</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {filteredAccounts.map((acct) => (
                  <tr key={acct.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-semibold text-[#142238]">
                      {acct.name}
                      <span className="block font-mono text-[10px] font-normal text-[#667386]">
                        {acct.id}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={acct.role}
                        aria-label={`Change role for ${acct.name}`}
                        onChange={(e) => updateAccountRole(acct.id, e.target.value as ManagedRole)}
                        className={cn(
                          'h-7 rounded border px-2 text-[11px] font-semibold focus:outline-none',
                          ROLE_BADGE_STYLES[acct.role]
                        )}
                      >
                        <option value="buyer">Buyer</option>
                        <option value="owner">Owner</option>
                        <option value="dealer">Dealer</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4 text-[#526277]">{acct.city}</td>
                    <td className="py-3 pr-4 text-[#526277]">{acct.activityNote}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold',
                          acct.active
                            ? 'bg-[#EAF7F1] text-[#0F5132]'
                            : 'bg-[#FEF3F2] text-[#C03221]'
                        )}
                      >
                        {acct.active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleAccountActive(acct.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-semibold text-[#263445] hover:bg-[#F5F7FA]"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {acct.active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Listings (Owner & Dealer) */}
      {activeTab === 'listings' && (
        <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'owner', 'dealer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setListingRoleFilter(r)}
                  className={cn(
                    'h-9 rounded-lg border px-3 text-xs font-semibold transition-colors',
                    listingRoleFilter === r
                      ? 'border-[#246BFD] bg-[#EEF4FF] text-[#1857D6]'
                      : 'border-[#E1E7EF] bg-white text-[#526277] hover:bg-[#F8FAFC]'
                  )}
                >
                  {r === 'all' ? 'All Listings' : `${ROLE_LABELS[r]} Listings`}
                </button>
              ))}
            </div>
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667386]" />
              <input
                type="text"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
                placeholder="Search title, ID, locality..."
                aria-label="Search listings"
                className="h-9 w-full rounded-lg border border-[#CBD5E1] pl-8 pr-3 text-xs text-[#142238] focus:border-[#246BFD] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E1E7EF] text-[11px] font-bold uppercase tracking-wider text-[#667386]">
                  <th className="py-2.5 pr-4">Listing</th>
                  <th className="py-2.5 pr-4">Posted By</th>
                  <th className="py-2.5 pr-4">Price</th>
                  <th className="py-2.5 pr-4">Flags</th>
                  <th className="py-2.5 pr-4">Visibility</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {allListings.map(({ item, isSubmittedDraft, paused }) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#142238] line-clamp-1">{item.title}</p>
                      <p className="text-[11px] text-[#667386]">
                        {item.locality}, {item.city} · <span className="font-mono">{item.id}</span>
                        {isSubmittedDraft && (
                          <span className="ml-1.5 rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-bold text-[#1857D6]">
                            New Intake
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase',
                          ROLE_BADGE_STYLES[item.postedByType]
                        )}
                      >
                        {item.postedByType === 'owner' ? 'Owner' : 'Dealer'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#142238] tabular-nums whitespace-nowrap">
                      {formatPropertyPrice(item.price, true)}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        {item.zeroBrokerage && (
                          <span className="rounded bg-[#EAF7F1] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F5132]">
                            Zero Brokerage
                          </span>
                        )}
                        {item.legal.reraNumber && (
                          <span className="rounded bg-[#E6F7F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                            RERA
                          </span>
                        )}
                        {item.subtype === 'pg' && (
                          <span className="rounded bg-[#EEF2F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#142238]">
                            PG
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'rounded px-2 py-0.5 text-[11px] font-semibold',
                          paused
                            ? 'bg-[#FEF6E4] text-[#7A5000]'
                            : 'bg-[#EAF7F1] text-[#0F5132]'
                        )}
                      >
                        {paused ? 'Paused' : 'Visible'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleListingPaused(item.id)}
                          aria-label={`${paused ? 'Resume' : 'Pause'} ${item.title}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-semibold text-[#263445] hover:bg-[#F5F7FA]"
                        >
                          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                          {paused ? 'Resume' : 'Pause'}
                        </button>
                        {isSubmittedDraft ? (
                          <button
                            type="button"
                            onClick={() => removeDemoListing(item.id)}
                            aria-label={`Remove draft ${item.title}`}
                            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#F2C7C2] bg-[#FEF3F2] px-2 text-[#C03221] hover:bg-[#FDE2E0]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <Link
                            href={`/property/${item.slug}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-semibold text-[#246BFD] hover:bg-[#EEF4FF]"
                          >
                            View
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Property-Linked Enquiries */}
      {activeTab === 'enquiries' && (
        <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
          {enquiriesLog.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <MessageSquare className="mx-auto h-8 w-8 text-[#94A3B8]" />
              <p className="text-sm font-bold text-[#142238]">No property-linked enquiries in this session yet</p>
              <p className="text-xs text-[#667386] max-w-md mx-auto">
                Open any listing and submit an enquiry to unlock its demo phone number. Each submission is linked to that exact property and appears here without storing personal phone or email in browser storage.
              </p>
              <Link
                href="/properties"
                className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#246BFD] px-4 text-xs font-semibold text-white hover:bg-[#1857D6]"
              >
                Browse Properties
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E1E7EF] text-[11px] font-bold uppercase tracking-wider text-[#667386]">
                    <th className="py-2.5 pr-4">Property Enquired</th>
                    <th className="py-2.5 pr-4">Enquirer Role</th>
                    <th className="py-2.5 pr-4">Target Listing Role</th>
                    <th className="py-2.5 pr-4">Time</th>
                    <th className="py-2.5 text-right">Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7]">
                  {enquiriesLog.map((enq, idx) => (
                    <tr key={`${enq.propertyId}-${idx}`}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#142238]">{enq.propertyTitle}</p>
                        <p className="text-[11px] text-[#667386]">
                          {enq.locality}, {enq.city} · <span className="font-mono">{enq.propertyId}</span>
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={cn(
                            'rounded border px-2 py-0.5 text-[10px] font-bold uppercase',
                            ROLE_BADGE_STYLES[enq.enquirerType]
                          )}
                        >
                          {enq.enquirerType === 'buyer' ? 'Buyer' : 'Dealer'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-[#526277]">{enq.roleLabel}</td>
                      <td className="py-3 pr-4 text-[#667386] tabular-nums">
                        {new Date(enq.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/property/${enq.propertySlug}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#246BFD] hover:underline"
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Reported Listings */}
      {activeTab === 'reports' && (
        <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
          {reportRecords.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Flag className="mx-auto h-8 w-8 text-[#94A3B8]" />
              <p className="text-sm font-bold text-[#142238]">No reported listings in this session yet</p>
              <p className="text-xs text-[#667386] max-w-md mx-auto">
                Click the <strong>Report</strong> button on any property detail page to flag an issue. Main Admin can review, resolve, or dismiss reports here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reportRecords.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#142238]">{rep.propertyTitle}</p>
                      <span className="font-mono text-[10px] text-[#667386]">{rep.propertyId}</span>
                      <span
                        className={cn(
                          'rounded px-2 py-0.5 text-[10px] font-bold uppercase',
                          rep.status === 'open'
                            ? 'bg-[#FEF3F2] text-[#C03221]'
                            : rep.status === 'resolved'
                              ? 'bg-[#EAF7F1] text-[#0F5132]'
                              : 'bg-[#E2E8F0] text-[#475569]'
                        )}
                      >
                        {rep.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {rep.reasons.map((r) => (
                        <span
                          key={r}
                          className="rounded border border-[#E1E7EF] bg-white px-2 py-0.5 text-[11px] font-medium text-[#263445]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                    {rep.details && (
                      <p className="text-xs text-[#526277]">{rep.details}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'resolved')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0F766E] px-3 text-[11px] font-semibold text-white hover:bg-[#0D635D]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'dismissed')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[11px] font-semibold text-[#526277] hover:bg-[#F1F5F9]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
