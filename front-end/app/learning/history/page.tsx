"use client";

import { ComingSoon } from "@/components/coming-soon";

export default function GeneralHistoryPage() {
  return (
    <div className="p-6 h-full">
      <ComingSoon 
        title="Lịch sử chung" 
        description="Tính năng theo dõi lịch sử học tập toàn diện đang được phát triển. Bạn sẽ sớm có thể xem lại quá trình tiến bộ của mình tại đây!"
        icon="construction"
        backLink="/learning/overview"
      />
    </div>
  );
}
