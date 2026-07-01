"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Loader2, Users, Activity, ShieldAlert, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [analyticsData, usersData, reportsData] = await Promise.all([
          fetchApi("/admin/analytics"),
          fetchApi("/admin/users"),
          fetchApi("/admin/reports")
        ]);
        setAnalytics(analyticsData);
        setUsers(usersData);
        setReports(reportsData);
      } catch (err) {
        console.error("Failed to load admin data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8">
      <div className="flex justify-between items-center border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-red-600">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Platform management and security overview.</p>
        </div>
        <Button variant="outline" className="text-muted-foreground">
          <Settings className="w-4 h-4 mr-2" /> System Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-blue-500/10 p-4 rounded-full">
            <Users className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Users</p>
            <h3 className="text-2xl font-bold">{analytics?.total_users || 0}</h3>
          </div>
        </div>
        <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-green-500/10 p-4 rounded-full">
            <Activity className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Active Discussions</p>
            <h3 className="text-2xl font-bold">{analytics?.active_discussions || 0}</h3>
          </div>
        </div>
        <div className="bg-card border border-red-500/30 rounded-xl p-6 shadow-sm flex items-center gap-4">
          <div className="bg-red-500/10 p-4 rounded-full">
            <ShieldAlert className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Reported Spam</p>
            <h3 className="text-2xl font-bold text-red-600">{analytics?.reported_spam || 0}</h3>
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Recent Users</h2>
          <Button variant="secondary" size="sm">Manage Users</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-6 py-3 rounded-tl-lg">User ID</th>
                <th className="px-6 py-3">Username</th>
                <th className="px-6 py-3 rounded-tr-lg">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-muted/20">
                  <td className="px-6 py-4 font-mono text-xs">{u.id}</td>
                  <td className="px-6 py-4 font-medium">{u.username}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${u.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-card border border-red-500/20 rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-red-600">Pending Moderation Reports</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-6 py-3 rounded-tl-lg">Report ID</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Target</th>
                <th className="px-6 py-3">Reported By</th>
                <th className="px-6 py-3 rounded-tr-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/20">
                  <td className="px-6 py-4 font-mono text-xs">{r.id}</td>
                  <td className="px-6 py-4 font-medium capitalize">{r.type}</td>
                  <td className="px-6 py-4 text-xs font-mono">{r.target_type}: {r.target_id}</td>
                  <td className="px-6 py-4">{r.reported_by}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button variant="outline" size="sm" onClick={async () => {
                      await fetchApi(`/admin/reports/${r.id}/resolve?action=dismiss`, { method: "PUT" });
                      setReports(reports.filter(rep => rep.id !== r.id));
                    }}>Dismiss</Button>
                    <Button variant="destructive" size="sm" onClick={async () => {
                      await fetchApi(`/admin/reports/${r.id}/resolve?action=ban`, { method: "PUT" });
                      setReports(reports.filter(rep => rep.id !== r.id));
                    }}>Take Action</Button>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No pending reports.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
