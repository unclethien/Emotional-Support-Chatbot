import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import DataTable, { type Column } from "@/components/dashboard/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Download, BarChart3 } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";
import {
  exportToCSV,
  formatDateForCSV,
  formatCurrencyForCSV,
} from "@/lib/csvExport";
import { toast } from "sonner";

export default function UsersPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const allUsers = useQuery(api.admin.getAllUsers);

  // Show loading state
  if (!allUsers) {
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

  // Filter users
  const filteredUsers = allUsers.filter((user) => {
    const matchesSearch =
      user.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns: Column<(typeof allUsers)[0]>[] = [
    {
      key: "email",
      label: "User",
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.picture} alt={user.name || user.email} />
            <AvatarFallback>
              {(user.name || user.email || "U")
                .slice(0, 2)
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">
              Joined{" "}
              {formatDistanceToNow(new Date(user.joinedAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (user) => (
        <Badge
          variant={
            user.status === "active"
              ? "default"
              : user.status === "new"
                ? "secondary"
                : "outline"
          }
        >
          {user.status}
        </Badge>
      ),
    },
    {
      key: "totalSessions",
      label: "Sessions",
      sortable: true,
    },
    {
      key: "totalMessages",
      label: "Messages",
      sortable: true,
    },
    {
      key: "totalCost",
      label: "Total Cost",
      sortable: true,
      render: (user) => (
        <div>
          <p className="font-medium">${user.totalCost.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">
            Chat: ${user.chatCost.toFixed(2)} | Gemini: $
            {user.geminiCost.toFixed(2)}
          </p>
        </div>
      ),
    },
    {
      key: "lastActive",
      label: "Last Active",
      sortable: true,
      render: (user) =>
        formatDistanceToNow(new Date(user.lastActive), { addSuffix: true }),
    },
    {
      key: "preferredPersona",
      label: "Preferred Persona",
      render: (user) => (
        <span className="capitalize">{user.preferredPersona || "N/A"}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (user) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/dashboard/users/${user.id}/metrics`);
          }}
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Metrics
        </Button>
      ),
    },
  ];

  const handleExport = () => {
    if (!allUsers || allUsers.length === 0) {
      toast.error("No data to export");
      return;
    }

    const columns = [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "id", label: "User ID" },
      { key: "status", label: "Status" },
      { key: "totalSessions", label: "Total Sessions" },
      { key: "totalMessages", label: "Total Messages" },
      {
        key: "chatCost",
        label: "Chat Cost",
        format: (value: unknown) => formatCurrencyForCSV(value as number),
      },
      {
        key: "geminiCost",
        label: "Gemini Cost",
        format: (value: unknown) => formatCurrencyForCSV(value as number),
      },
      {
        key: "totalCost",
        label: "Total Cost",
        format: (value: unknown) => formatCurrencyForCSV(value as number),
      },
      { key: "preferredPersona", label: "Preferred Persona" },
      {
        key: "joinedAt",
        label: "Joined Date",
        format: (value: unknown) => formatDateForCSV(value as number),
      },
      {
        key: "lastActive",
        label: "Last Active",
        format: (value: unknown) => formatDateForCSV(value as number),
      },
    ];

    const filename = `users-export-${new Date().toISOString().split("T")[0]}.csv`;

    exportToCSV(filteredUsers, columns, filename);
    toast.success(`Exported ${filteredUsers.length} users to CSV`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Users</h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor user activity
            </p>
          </div>
          <Button onClick={handleExport} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="new">New</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <DataTable
          data={filteredUsers}
          columns={columns}
          onRowClick={(user) => navigate(`/dashboard/users/${user.id}`)}
          pageSize={15}
        />
      </div>
    </DashboardLayout>
  );
}
