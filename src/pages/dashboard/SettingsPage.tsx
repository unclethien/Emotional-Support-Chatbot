import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, AlertCircle } from "lucide-react";
import type { AdminSettings } from "@/types/dashboard";

// Default settings
const defaultSettings: AdminSettings = {
  systemName: "🌿 MindMate",
  maintenanceMode: false,
  maxSessionsPerUser: 100,
  costAlertThreshold: 10.0,
  sessionTimeoutMinutes: 30,
  allowedDomains: ["example.com", "mindmate.app"],
  features: {
    personalityToggle: true,
    modelUsageDisplay: true,
    sessionHistory: true,
  },
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AdminSettings>(defaultSettings);
  const [hasChanges, setHasChanges] = useState(false);

  const handleSave = () => {
    // TODO: Save settings to Convex
    console.log("Saving settings...", settings);
    setHasChanges(false);
  };

  const updateSettings = (updates: Partial<AdminSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const updateFeatures = (
    key: keyof AdminSettings["features"],
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      features: { ...prev.features, [key]: value },
    }));
    setHasChanges(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground mt-1">
              Configure system preferences and features
            </p>
          </div>
          {hasChanges && (
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          )}
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="limits">Limits & Alerts</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="mt-6">
            <Card className="p-6 space-y-6">
              <div>
                <Label htmlFor="systemName">System Name</Label>
                <Input
                  id="systemName"
                  value={settings.systemName}
                  onChange={(e) =>
                    updateSettings({ systemName: e.target.value })
                  }
                  className="mt-2"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Maintenance Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Temporarily disable user access for maintenance
                  </p>
                </div>
                <Switch
                  checked={settings.maintenanceMode}
                  onCheckedChange={(checked) =>
                    updateSettings({ maintenanceMode: checked })
                  }
                />
              </div>

              <div>
                <Label htmlFor="sessionTimeout">
                  Session Timeout (minutes)
                </Label>
                <Input
                  id="sessionTimeout"
                  type="number"
                  value={settings.sessionTimeoutMinutes}
                  onChange={(e) =>
                    updateSettings({
                      sessionTimeoutMinutes: parseInt(e.target.value) || 30,
                    })
                  }
                  className="mt-2"
                />
              </div>
            </Card>
          </TabsContent>

          {/* Features */}
          <TabsContent value="features" className="mt-6">
            <Card className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Personality Toggle</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow users to switch AI personalities
                  </p>
                </div>
                <Switch
                  checked={settings.features.personalityToggle}
                  onCheckedChange={(checked) =>
                    updateFeatures("personalityToggle", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Model Usage Display</Label>
                  <p className="text-sm text-muted-foreground">
                    Show token and cost metrics to users
                  </p>
                </div>
                <Switch
                  checked={settings.features.modelUsageDisplay}
                  onCheckedChange={(checked) =>
                    updateFeatures("modelUsageDisplay", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Session History</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable users to view past conversations
                  </p>
                </div>
                <Switch
                  checked={settings.features.sessionHistory}
                  onCheckedChange={(checked) =>
                    updateFeatures("sessionHistory", checked)
                  }
                />
              </div>
            </Card>
          </TabsContent>

          {/* Limits & Alerts */}
          <TabsContent value="limits" className="mt-6">
            <Card className="p-6 space-y-6">
              <div>
                <Label htmlFor="maxSessions">Max Sessions Per User</Label>
                <Input
                  id="maxSessions"
                  type="number"
                  value={settings.maxSessionsPerUser}
                  onChange={(e) =>
                    updateSettings({
                      maxSessionsPerUser: parseInt(e.target.value) || 100,
                    })
                  }
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Maximum number of sessions a user can create
                </p>
              </div>

              <div>
                <Label htmlFor="costThreshold">Cost Alert Threshold ($)</Label>
                <Input
                  id="costThreshold"
                  type="number"
                  step="0.01"
                  value={settings.costAlertThreshold}
                  onChange={(e) =>
                    updateSettings({
                      costAlertThreshold: parseFloat(e.target.value) || 10.0,
                    })
                  }
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Send alert when user costs exceed this amount
                </p>
              </div>

              <div className="flex items-start gap-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-900">
                    Cost Monitoring
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Configure alerts to monitor spending and prevent unexpected
                    costs
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="mt-6">
            <Card className="p-6 space-y-6">
              <div>
                <Label htmlFor="allowedDomains">Allowed Email Domains</Label>
                <Textarea
                  id="allowedDomains"
                  value={settings.allowedDomains.join("\n")}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    updateSettings({
                      allowedDomains: e.target.value
                        .split("\n")
                        .filter((d: string) => d.trim()),
                    })
                  }
                  className="mt-2 font-mono text-sm"
                  rows={5}
                  placeholder="example.com&#10;mindmate.app"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  One domain per line. Leave empty to allow all domains.
                </p>
              </div>

              <div className="flex items-start gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Domain Restrictions
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    Limit access to users with specific email domains for
                    enterprise deployments
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
