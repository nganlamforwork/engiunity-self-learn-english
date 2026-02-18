"use client";
 
 import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AI_FEATURE_GROUPS, getFeatureInfo } from "@/constants/ai-usage";
import { useAIUsageHistory } from "@/hooks/features/use-ai-config";
import { getPaletteStyles, PaletteColorType } from "@/lib/palette-colors";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { History, Sparkles } from "lucide-react";
import Link from "next/link";
 
 const RecentActivity = () => {
   const { data, isLoading } = useAIUsageHistory(0, 5);
   const activities = data?.content || [];
 
   const getFeaturePalette = (feature: string): PaletteColorType => {
     const info = getFeatureInfo(feature);
     return (AI_FEATURE_GROUPS[info.group]?.palette as PaletteColorType) || "orange";
   };
 
   return (
     <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
       <CardHeader className="pb-2">
         <CardTitle className="text-lg font-bold flex items-center gap-2">
           <History size={20} className="text-primary" />
           Hoạt động AI gần đây
         </CardTitle>
       </CardHeader>
       <CardContent className="p-0">
         <div className="flex flex-col">
           {isLoading ? (
             Array.from({ length: 3 }).map((_, i) => (
               <div key={i} className="flex items-center justify-between p-4 border-b border-muted last:border-0">
                 <div className="flex items-center gap-3">
                   <Skeleton className="w-2 h-2 rounded-full" />
                   <div className="flex flex-col gap-1">
                     <Skeleton className="h-4 w-24" />
                     <Skeleton className="h-3 w-16" />
                   </div>
                 </div>
                 <Skeleton className="h-5 w-12 rounded-full" />
               </div>
             ))
           ) : activities.length === 0 ? (
             <EmptyState
               icon={Sparkles}
               title="Chưa có hoạt động"
               description="Bạn chưa thực hiện hoạt động AI nào gần đây."
               variant="ghost"
               className="py-10"
               iconClassName="h-14 w-14 bg-primary/5 text-primary/40"
             />
           ) : (
             activities.map((record) => {
               const featureInfo = getFeatureInfo(record.feature);
               const palette = getFeaturePalette(record.feature);
               const styles = getPaletteStyles(palette);
               const isError = record.status !== "success";
 
               return (
                 <div
                   key={record.id}
                   className="flex items-center justify-between p-4 border-b border-muted last:border-0 hover:bg-muted transition-colors cursor-pointer group"
                 >
                   <div className="flex items-center gap-3">
                     <div className={cn("w-2 h-2 rounded-full", isError ? "bg-destructive animate-pulse" : styles.bg)} />
                     <div className="flex flex-col">
                       <span className="text-sm font-semibold group-hover:text-primary transition-colors line-clamp-1">
                         {featureInfo.label}
                       </span>
                       <span className="text-xs text-muted-foreground">
                         {formatDistanceToNow(new Date(record.timestamp), { addSuffix: true, locale: vi })}
                       </span>
                     </div>
                   </div>
                   <div className="flex items-center gap-2">
                     {record.totalTokens > 0 && (
                        <Badge variant="secondary" >
                          {record.totalTokens} tokens
                        </Badge>
                     )}
                     <Badge variant={isError ? "destructive" : "success"} mode="subtle">
                       {isError ? "Lỗi" : "Hoàn tất"}
                     </Badge>
                   </div>
                 </div>
               );
             })
           )}
         </div>
         <div className="p-3">
           <Link href="/learning/history/ai" className="w-full">
             <Button
               variant="ghost"
               className="w-full"
             >
               Xem lịch sử đầy đủ
             </Button>
           </Link>
         </div>
       </CardContent>
     </Card>
   );
 };
 
 export default RecentActivity;
