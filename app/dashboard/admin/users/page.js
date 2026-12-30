"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import { apiRequest, formatDate } from "../../../lib/api";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

const ROLE_FILTERS = [
  { key: "All", label: "All Roles" },
  { key: "user", label: "Users (Buyers)" },
  { key: "operator", label: "Operators (Farms)" },
  { key: "admin", label: "Admins" },
];

export default function AdminManageUsersPage() {
  const [roleFilter, setRoleFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (roleFilter !== "All") qs.set("role", roleFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiRequest(`/admin/users?${qs.toString()}`);
      setUsers(Array.isArray(res?.users) ? res.users : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleToggleVerify = async (u) => {
    const nextState = !u.isVerified;
    setUpdatingId(u._id);
    try {
      await apiRequest(`/admin/users/${u._id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: nextState }),
      });
      toast.success(
        nextState
          ? `Verified operator "${u.farmName || u.name}".`
          : `Unverified operator "${u.farmName || u.name}".`
      );
      loadUsers();
    } catch (err) {
      toast.error(err?.message || "Could not update verification status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-brand-500">Platform Governance</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
          Manage Users & Operators
        </h1>
        <p className="mt-0.5 text-sm text-ink-soft">
          Audit registered accounts by role and verify or unverify farmer
          cooperatives.
        </p>
      </div>

      {/* Unified Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTERS.map((rf) => {
            const active = roleFilter === rf.key;
            return (
              <button
                key={rf.key}
                type="button"
                onClick={() => setRoleFilter(rf.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white dark:text-[#09120B]"
                    : "text-ink-soft hover:bg-subtle hover:text-ink"
                }`}
              >
                {rf.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, farm..."
            className="kh-input py-2 pl-8 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : users.length === 0 ? (
        <EmptyState
          title="No matching accounts"
          description="Try clearing your role filter or search query."
          actionLabel="Reset Filters"
          onAction={() => {
            setRoleFilter("All");
            setSearch("");
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">District</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Operator Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => {
                  const initials = (u.name || "U")
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr key={u._id} className="hover:bg-subtle/35 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {u.image ? (
                            <img
                              src={u.image}
                              alt={u.name}
                              className="h-10 w-10 shrink-0 rounded-xl object-cover bg-subtle"
                            />
                          ) : (
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-xs font-semibold text-brand-500">
                              {initials}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">
                              {u.name}
                            </p>
                            <p className="truncate text-xs text-ink-muted">
                              {u.email}
                              {u.farmName ? ` · ${u.farmName}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={u.role} />
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft">
                        {u.district || "—"}
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        {u.role === "operator" ? (
                          <StatusBadge
                            status={u.isVerified ? "verified" : "unverified"}
                          />
                        ) : (
                          <span className="text-xs text-ink-muted">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        {u.role === "operator" ? (
                          <button
                            type="button"
                            disabled={updatingId === u._id}
                            onClick={() => handleToggleVerify(u)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                              u.isVerified
                                ? "border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/18"
                                : "bg-brand-500 text-white dark:text-[#09120B] hover:bg-brand-600"
                            }`}
                          >
                            {u.isVerified ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5" />
                                <span>
                                  {updatingId === u._id ? "..." : "Unverify"}
                                </span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>
                                  {updatingId === u._id ? "..." : "Verify"}
                                </span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-ink-muted">Standard</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
