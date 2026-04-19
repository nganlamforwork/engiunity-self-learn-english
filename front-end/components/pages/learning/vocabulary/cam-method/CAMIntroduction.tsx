import { cn } from '@/lib/utils';

const pillars = [
  {
    letter: "C",
    title: "Contextual",
    label: "Ngữ cảnh hóa",
    description: "Thay vì học từ vựng rời rạc, CAM đưa bạn vào những câu chuyện (Narratives) được AI kiến tạo theo chủ đề. Khi từ vựng 'sống' trong bối cảnh, não bộ sẽ ghi nhớ tự nhiên và bền vững hơn.",
    gradient: "from-blue-500 to-cyan-400",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    border: "border-blue-100 dark:border-blue-500/20",
    text: "text-blue-600 dark:text-blue-400",
  },
  {
    letter: "A",
    title: "Active",
    label: "Tương tác chủ động",
    description: "Học không chỉ là tiếp nhận. Bạn sẽ trực tiếp tham gia vào quá trình 'tạo tác' (Production) và nhận phản hồi tức thì từ AI Coach để biến kiến thức lý thuyết thành kỹ năng thực thụ.",
    gradient: "from-orange-500 to-amber-400",
    bg: "bg-orange-50 dark:bg-orange-500/10",
    border: "border-orange-100 dark:border-orange-500/20",
    text: "text-orange-600 dark:text-orange-400",
  },
  {
    letter: "M",
    title: "Memorable",
    label: "Ghi nhớ sâu sắc",
    description: "Dựa trên các nguyên lý khoa học não bộ như Dual Coding và Spaced Repetition, CAM tối ưu hóa lộ trình ôn tập để từ vựng được lưu trữ vĩnh viễn trong trí nhớ dài hạn của bạn.",
    gradient: "from-pink-500 to-pink-300",
    bg: "bg-pink-50 dark:bg-pink-500/10",
    border: "border-pink-100 dark:border-pink-500/20",
    text: "text-pink-600 dark:text-pink-400",
  },
];

export const CAMIntroduction = () => {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold">CAM Method là gì?</h2>
        <p className="text-muted-foreground">
          Phương pháp học tập kết hợp tâm lý học nhận thức và AI, giúp rút ngắn 70% thời gian làm chủ từ vựng mới.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pillars.map((pillar) => (
          <div
            key={pillar.letter}
            className={cn(
              "flex gap-4 p-5 rounded-xl border",
              pillar.bg,
              pillar.border
            )}
          >
            <span className={cn(
              "text-4xl font-black italic leading-none select-none shrink-0 bg-gradient-to-br bg-clip-text text-transparent",
              pillar.gradient
            )}>
              {pillar.letter}
            </span>

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-bold text-base">{pillar.title}</span>
                <span className={cn("text-xs font-bold uppercase", pillar.text)}>{pillar.label}</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {pillar.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
