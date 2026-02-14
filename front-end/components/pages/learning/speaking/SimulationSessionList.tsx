"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSimulationSessions } from "@/hooks/features/use-simulation-sessions";
import { SessionStatus, SpeakingSimulationSessionFilter } from "@/types/speaking-simulation";
import { FileText, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { SimulationSessionCard } from "./SimulationSessionCard";

export function SimulationSessionList() {
  const [currentTab, setCurrentTab] = useState<"active" | "archived">("active");
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 12;

  // Build filter based on current tab
  const filter: SpeakingSimulationSessionFilter = {
    status: currentTab === "active" ? undefined : SessionStatus.ARCHIVED,
  };

  // Exclude ARCHIVED when viewing active tab
  if (currentTab === "active") {
    // The backend will handle excluding ARCHIVED by default
  }

  const { data, isLoading, refetch, isFetching } = useSimulationSessions(
    filter,
    currentPage,
    pageSize
  );

  const handleTabChange = (value: string) => {
    setCurrentTab(value as "active" | "archived");
    setCurrentPage(0); // Reset to first page
  };

  const handleRefresh = () => {
    refetch();
  };

  const sessions = data?.content || [];
  const totalPages = data?.totalPages || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Speaking Simulation Sessions"
        description="Manage your IELTS speaking practice sessions"
        backHref="/learning/speaking"
      />

      {/* Tabs and Actions */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Tabs value={currentTab} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="archived">Archived</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </Button>
          <Button size="sm" className="gap-2">
            <Plus size={16} />
            New Session
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-2 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="h-10 w-full" />
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sessions.length === 0 && (
        <EmptyState
          icon={FileText}
          title={currentTab === "active" ? "No active sessions" : "No archived sessions"}
          description={
            currentTab === "active"
              ? "Create your first speaking simulation session to get started"
              : "You haven't archived any sessions yet"
          }
        />
      )}

      {/* Sessions Grid */}
      {!isLoading && sessions.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <SimulationSessionCard key={session.id} session={session} />
            ))}
          </div>

          {/* Simple Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0 || isFetching}
              >
                Previous
              </Button>
              <div className="flex items-center px-4 text-sm text-muted-foreground">
                Page {currentPage + 1} of {totalPages}
              </div>
              <Button
                variant="outline"
                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage >= totalPages - 1 || isFetching}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Missing import for Card in skeleton
import { Card } from "@/components/ui/card";
