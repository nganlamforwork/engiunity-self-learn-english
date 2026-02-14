import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HighlightedText } from '@/components/ui/highlighted-text';
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { toSentenceCase } from '@/lib/utils';
import { VocabWordbook } from '@/types/vocab';
import { format } from 'date-fns';
import { ArrowRight, BookOpenText, History as HistoryIcon, Plus } from 'lucide-react';

interface WordbookDialogsProps {
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  handleDelete: () => void;
  isDeleting: boolean;

  detailWord: VocabWordbook | null;
  setDetailWord: (word: VocabWordbook | null) => void;

  discoveryWord: VocabWordbook | null;
  setDiscoveryWord: (word: VocabWordbook | null) => void;

  reviewHistoryWord: VocabWordbook | null;
  setReviewHistoryWord: (word: VocabWordbook | null) => void;

  batchDeleteCount?: number;
  onBatchDeleteConfirm?: () => void;
  setBatchDeleteCount?: (count: number) => void;
}

export function WordbookDialogs({
  deleteId,
  setDeleteId,
  handleDelete,
  isDeleting,
  detailWord,
  setDetailWord,
  discoveryWord,
  setDiscoveryWord,
  reviewHistoryWord,
  setReviewHistoryWord,
  batchDeleteCount = 0,
  onBatchDeleteConfirm,
  setBatchDeleteCount
}: WordbookDialogsProps) {
  return (
    <>
      {/* Delete Confirmation Dialog */}
      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={!!deleteId || batchDeleteCount > 0} 
        onOpenChange={(open) => {
          if (!open) {
            setDeleteId(null);
            setBatchDeleteCount?.(0);
          }
        }}
      >
        <DialogContent variant="error" separator={false}>
          <DialogHeader>
            <DialogTitle>
              {batchDeleteCount > 0 
                ? `Xác nhận xóa ${batchDeleteCount} từ vựng` 
                : 'Xác nhận xóa từ vựng'}
            </DialogTitle>
            <DialogDescription>
              {batchDeleteCount > 0 
                ? `Bạn có chắc chắn muốn xóa vĩnh viễn ${batchDeleteCount} từ vựng đã chọn khỏi Wordbook không? Hành động này không thể hoàn tác.`
                : 'Bạn có chắc chắn muốn xóa từ vựng này khỏi Wordbook không? Hành động này sẽ không xóa lịch sử trong các Session cũ.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="ghost" 
              onClick={() => {
                setDeleteId(null);
                setBatchDeleteCount?.(0);
              }}
              disabled={isDeleting}
            >
              Hủy
            </Button>
            <Button 
              variant="destructive" 
              onClick={batchDeleteCount > 0 ? onBatchDeleteConfirm : handleDelete} 
              isLoading={isDeleting}
            >
              {batchDeleteCount > 0 ? `Xóa ${batchDeleteCount} từ` : 'Xóa ngay'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailWord} onOpenChange={(open) => !open && setDetailWord(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Chi tiết từ vựng</DialogTitle>
          </DialogHeader>
          {detailWord && (
            <div className="space-y-4">

              {/* Metadata Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Chủ đề
                  </span>
                  <p className="text-sm font-bold text-foreground line-clamp-1 truncate" title={detailWord.topic}>
                    {detailWord.topic || '---'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Chủ đề phụ
                  </span>
                  <p className="text-sm font-semibold text-muted-foreground line-clamp-1 truncate" title={detailWord.subTopic}>
                    {detailWord.subTopic || '---'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Trình độ
                  </span>
                  <div className="flex items-center pt-0.5">
                    {detailWord.level ? (
                      <CEFRBadge level={detailWord.level} mode="full" size="sm" />
                    ) : (
                      <span className="text-sm font-semibold text-muted-foreground">---</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2">
                <h2 className="text-2xl font-bold text-primary">{toSentenceCase(detailWord.word)}</h2>
                <div className="flex items-center gap-2"><WordPOSTag pos={detailWord.lexicalData.pos} variant="solid" />
                  <WordTranscription transcription={detailWord.lexicalData.transliteration} />
                  <TTSButton text={detailWord.word} size={16} /></div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1 dark:bg-primary/20">V</span>
                  <p className="text-sm text-foreground font-bold">
                    {detailWord.lexicalData.defVi || 'Chưa cập nhật'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <span className="shrink-0 text-xs font-black w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20">E</span>
                  <p className="text-sm text-muted-foreground font-medium italic">
                    {detailWord.lexicalData.defEn || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              {/* Examples */}
              {(detailWord.lexicalData.exampleEn || detailWord.lexicalData.exampleVi) && (
                <div className="relative pl-5 space-y-2 py-4">
                    <div className="absolute left-0 top-4 bottom-4 w-1 bg-primary/20 rounded-full dark:bg-primary/30" />
                    <div className="flex items-start gap-2">
                        <p className="text-sm text-foreground/80 font-medium italic">
                            "
                            <HighlightedText 
                                text={detailWord.lexicalData.exampleEn || ''} 
                                highlights={detailWord.word} 
                                highlightClassName="text-primary underline-offset-4"
                            />
                            "
                        </p>
                        <TTSButton text={detailWord.lexicalData.exampleEn || ''} size={12} className="p-1 mt-0.5 shrink-0" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                        {detailWord.lexicalData.exampleVi}
                    </p>
                </div>
              )}

              <div className="bg-muted rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground font-medium">Lần cuối ôn tập:</span>
                  <span className="font-bold">
                    {detailWord.masteryStats.lastReviewedAt 
                      ? format(detailWord.masteryStats.lastReviewedAt, 'HH:mm dd/MM/yyyy')
                      : 'Chưa từng ôn'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground font-medium">Tổng số lần ôn:</span>
                  <Badge variant="brandPrimary" className="font-bold" mode="subtle">
                    {detailWord.masteryStats.reviewCount}
                  </Badge>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discovery History Dialog */}
      <Dialog open={!!discoveryWord} onOpenChange={(open) => !open && setDiscoveryWord(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <BookOpenText size={22} className="text-primary" />
              Nguồn gốc từ vựng: <span className="text-primary">{discoveryWord?.word}</span>
            </DialogTitle>
            <p className="text-xs text-muted-foreground font-medium italic">
              Những nguồn bạn đã thêm từ này vào.
            </p>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-1 scrollbar-hide">
            {discoveryWord && (
              <div className="relative space-y-4 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted-foreground/10 before:to-transparent">
                {discoveryWord.sources.map((source, index) => {
                  const isSession = source.type === 'SESSION';
                  return (
                    <div key={index} className="relative flex items-start gap-4">
                      {/* Icon Container */}
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background shadow-sm z-10 shrink-0">
                        {isSession ? <BookOpenText size={18} /> : <Plus size={18} />}
                      </div>
                      {/* Card content */}
                      <div className="flex-1 p-4 rounded-xl border space-y-4">
                        <div className="flex items-center justify-between">
                          <Badge 
                            variant={isSession ? "info" : "success"} 
                            mode="subtle" 
                          >
                            {isSession ? 'CAM Method Session' : 'Manual Entry'}
                          </Badge>
                          <time className="text-xs text-muted-foreground">
                            {format(source.addedAt, 'dd/MM/yyyy • HH:mm')}
                          </time>
                        </div>
                        <div className="text-sm font-bold text-foreground leading-relaxed">
                          {isSession ? (
                            <div className="flex items-center gap-2">
                              <span className="w-full line-clamp-1">Được add thông qua session</span>
                              <Badge variant="brandPrimary" mode="subtle" className="w-full line-clamp-1">
                                #{source.referenceId}
                              </Badge>
                            </div>
                          ) : (
                            'Đã thêm thủ công vào Wordbook cá nhân'
                          )}
                        </div>
                        {isSession && source.referenceId && (
                            <Button 
                              variant="link" 
                              size="link"
                              onClick={() => window.open(`/learning/vocabulary/cam-method/sessions/${source.referenceId}`, '_blank')}
                              endIcon={<ArrowRight size={14} />}
                            >
                              Chi tiết Session
                            </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscoveryWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review History Dialog */}
      <Dialog open={!!reviewHistoryWord} onOpenChange={(open) => !open && setReviewHistoryWord(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <HistoryIcon size={22} className="text-primary" />
              Lịch sử ôn tập: <span className="text-primary">{reviewHistoryWord?.word}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-1 scrollbar-hide">
            {reviewHistoryWord && (
              <div className="py-4 space-y-4">
                {reviewHistoryWord.masteryStats.reviewHistory?.length > 0 ? (
                  <div className="space-y-3">
                    {[...reviewHistoryWord.masteryStats.reviewHistory]
                      .sort((a, b) => b - a)
                      .map((timestamp, index) => {
                        const reviewNumber = reviewHistoryWord.masteryStats.reviewHistory.length - index;
                        return (
                          <div key={index} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                {reviewNumber}
                              </div>
                              <span className="text-sm font-medium">Ôn tập lần {reviewNumber}</span>
                            </div>
                            <time className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                              {format(timestamp, 'dd/MM/yyyy • HH:mm:ss')}
                            </time>
                          </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
                    <HistoryIcon size={48} strokeWidth={1} />
                    <p className="font-medium">Chưa có lịch sử ôn tập nào</p>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewHistoryWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
