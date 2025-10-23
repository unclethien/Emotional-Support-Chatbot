import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DataTable, { type Column } from "@/components/dashboard/DataTable";
import { ArrowLeft, User as UserIcon } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const userDetail = useQuery(
    api.admin.getUserDetail,
    userId ? { userId } : "skip"
  );

  if (!userDetail) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading user details...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const sessionColumns: Column<(typeof userDetail.sessions)[0]>[] = [
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      render: (session) =>
        formatDistanceToNow(new Date(session.createdAt), { addSuffix: true }),
    },
    {
      key: "persona",
      label: "Persona",
      render: (session) => (
        <span className="capitalize">{session.persona}</span>
      ),
    },
    {
      key: "messageCount",
      label: "Messages",
      sortable: true,
    },
    {
      key: "totalCost",
      label: "Cost",
      sortable: true,
      render: (session) => `$${session.totalCost.toFixed(4)}`,
    },
    {
      key: "preview",
      label: "Preview",
      render: (session) => (
        <span className="text-sm text-muted-foreground line-clamp-1">
          {session.preview || "No preview"}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard/users")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Users
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <UserIcon className="w-8 h-8 text-muted-foreground" />
                <div>
                  <h1 className="text-3xl font-bold">User Details</h1>
                  <p className="text-muted-foreground mt-1 font-mono text-sm">
                    ID: {userDetail.userId}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">Total Sessions</p>
            <p className="text-2xl font-bold mt-1">
              {userDetail.totalSessions}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">Total Messages</p>
            <p className="text-2xl font-bold mt-1">
              {userDetail.totalMessages}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">Total Cost</p>
            <p className="text-2xl font-bold mt-1">
              ${userDetail.totalCost.toFixed(4)}
            </p>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sessions" className="w-full">
          <TabsList>
            <TabsTrigger value="sessions">Sessions History</TabsTrigger>
          </TabsList>

          <TabsContent value="sessions" className="mt-6">
            <DataTable
              data={userDetail.sessions}
              columns={sessionColumns}
              pageSize={10}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
