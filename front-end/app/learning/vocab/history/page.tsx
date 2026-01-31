import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function VocabHistoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử học từ vựng</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Nội dung sẽ được cập nhật sau.
        </p>
      </CardContent>
    </Card>
  );
}
