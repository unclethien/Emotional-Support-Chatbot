import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

interface ModelUsageSectionProps {
  currentSessionId: Id<"sessions"> | null;
}

export default function ModelUsageSection({
  currentSessionId,
}: ModelUsageSectionProps) {
  const currentSession = useQuery(
    api.stats.getCurrentSessionStats,
    currentSessionId ? { sessionId: currentSessionId } : "skip"
  );
  const todayStats = useQuery(api.stats.getTodayStats);
  const allTimeStats = useQuery(api.stats.getAllTimeStats);

  const totalCost = allTimeStats?.totalCost ?? 0;

  const exportUsage = () => {
    const data = {
      currentSession: currentSession ?? {},
      today: todayStats ?? {},
      allTime: allTimeStats ?? {},
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `usage-report-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-b">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="usage" className="border-none">
          <AccordionTrigger className="px-4 py-3 hover:no-underline">
            <div className="flex items-center justify-between w-full pr-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">💰</span>
                <span className="text-sm font-medium">Model Usage</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                ${totalCost.toFixed(3)}
              </Badge>
            </div>
          </AccordionTrigger>

          <AccordionContent className="px-4 pb-4 space-y-3">
            {/* Current Session */}
            {currentSessionId && (
              <Card className="p-3">
                <h4 className="text-xs font-semibold mb-2 text-muted-foreground">
                  CURRENT SESSION
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cost:</span>
                    <span className="font-mono">
                      ${(currentSession?.cost ?? 0).toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Input tokens:</span>
                    <span className="font-mono">
                      {(currentSession?.inputTokens ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Output tokens:
                    </span>
                    <span className="font-mono">
                      {(currentSession?.outputTokens ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </Card>
            )}

            {/* Today's Usage */}
            <Card className="p-3">
              <h4 className="text-xs font-semibold mb-2 text-muted-foreground">
                TODAY
              </h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total cost:</span>
                  <span className="font-mono">
                    ${(todayStats?.totalCost ?? 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total tokens:</span>
                  <span className="font-mono">
                    {(todayStats?.totalTokens ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </Card>

            {/* All-Time Stats */}
            <Card className="p-3">
              <h4 className="text-xs font-semibold mb-2 text-muted-foreground">
                ALL TIME
              </h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total cost:</span>
                  <span className="font-mono">
                    ${(allTimeStats?.totalCost ?? 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sessions:</span>
                  <span className="font-mono">
                    {allTimeStats?.sessionCount ?? 0}
                  </span>
                </div>
              </div>
            </Card>

            {/* Export Button */}
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={exportUsage}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Usage Report
            </Button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
