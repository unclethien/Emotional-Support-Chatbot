// Admin Management Page - Manage user roles
import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import DataTable, { type Column } from "@/components/dashboard/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ShieldCheck, ShieldOff, UserCog } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function AdminManagementPage() {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const users = useQuery(api.users.getAllUsersWithRoles);
  const promoteToAdmin = useMutation(api.users.promoteToAdmin);
  const demoteToUser = useMutation(api.users.demoteToUser);

  // Show loading state
  if (!users) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handlePromote = async (userId: string) => {
    setActionLoading(userId);
    try {
      await promoteToAdmin({ userId });
      toast.success("User promoted to admin successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to promote user";
      toast.error(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDemote = async (userId: string) => {
    setActionLoading(userId);
    try {
      await demoteToUser({ userId });
      toast.success("Admin demoted to user successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to demote admin";
      toast.error(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const columns: Column<(typeof users)[0]>[] = [
    {
      key: "email",
      label: "User",
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.picture} alt={user.name || user.email} />
            <AvatarFallback>
              {(user.name || user.email).slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      sortable: true,
      render: (user) => (
        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
          {user.role === "admin" ? (
            <ShieldCheck className="w-3 h-3 mr-1" />
          ) : (
            <ShieldOff className="w-3 h-3 mr-1" />
          )}
          {user.role.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      sortable: true,
      render: (user) =>
        formatDistanceToNow(new Date(user.createdAt), { addSuffix: true }),
    },
    {
      key: "lastLoginAt",
      label: "Last Login",
      sortable: true,
      render: (user) =>
        formatDistanceToNow(new Date(user.lastLoginAt), { addSuffix: true }),
    },
    {
      key: "actions",
      label: "Actions",
      render: (user) => (
        <div className="flex gap-2">
          {user.role === "user" ? (
            <Button
              size="sm"
              onClick={() => handlePromote(user.userId)}
              disabled={actionLoading === user.userId}
            >
              <ShieldCheck className="w-4 h-4 mr-1" />
              Promote to Admin
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDemote(user.userId)}
              disabled={actionLoading === user.userId}
            >
              <ShieldOff className="w-4 h-4 mr-1" />
              Demote to User
            </Button>
          )}
        </div>
      ),
    },
  ];

  const adminCount = users.filter((u) => u.role === "admin").length;
  const userCount = users.filter((u) => u.role === "user").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <UserCog className="w-8 h-8" />
              Admin Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage user roles and permissions
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-white rounded-lg border p-4">
            <p className="text-sm font-medium text-muted-foreground">
              Total Users
            </p>
            <p className="text-2xl font-bold mt-2">{users.length}</p>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <p className="text-sm font-medium text-muted-foreground">
              Administrators
            </p>
            <p className="text-2xl font-bold mt-2 text-green-600">
              {adminCount}
            </p>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <p className="text-sm font-medium text-muted-foreground">
              Regular Users
            </p>
            <p className="text-2xl font-bold mt-2">{userCount}</p>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Important Notes</p>
              <ul className="text-sm text-amber-800 mt-2 space-y-1 list-disc list-inside">
                <li>Admin users have full access to the dashboard</li>
                <li>You cannot demote yourself</li>
                <li>Ensure at least one admin exists at all times</li>
                <li>Role changes take effect immediately</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg border">
          <DataTable data={users} columns={columns} pageSize={10} />
        </div>
      </div>
    </DashboardLayout>
  );
}
