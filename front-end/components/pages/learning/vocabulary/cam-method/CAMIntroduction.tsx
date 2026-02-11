import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Zap, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const pillars = [
  {
    letter: "C",
    title: "Contextual",
    label: "Ngữ cảnh hóa",
    description: "Thay vì học từ vựng rời rạc, CAM đưa bạn vào những câu chuyện (Narratives) được AI kiến tạo theo chủ đề. Khi từ vựng 'sống' trong bối cảnh, não bộ sẽ ghi nhớ tự nhiên và bền vững hơn.",
    color: "from-blue-500 to-cyan-400",
    shadow: "shadow-blue-500/20"
  },
  {
    letter: "A",
    title: "Active",
    label: "Tương tác chủ động",
    description: "Học không chỉ là tiếp nhận. Bạn sẽ trực tiếp tham gia vào quá trình 'tạo tác' (Production) và nhận phản hồi tức thì từ AI Coach để biến kiến thức lý thuyết thành kỹ năng thực thụ.",
    color: "from-orange-500 to-amber-400",
    shadow: "shadow-orange-500/20"
  },
  {
    letter: "M",
    title: "Memorable",
    label: "Ghi nhớ sâu sắc",
    description: "Dựa trên các nguyên lý khoa học não bộ như Dual Coding và Spaced Repetition, CAM tối ưu hóa lộ trình ôn tập để từ vựng được lưu trữ vĩnh viễn trong trí nhớ dài hạn của bạn.",
    color: "from-pink-500 to-pink-300",
    shadow: "shadow-pink-500/20"
  }
];

const problems = [
  "Học vẹt qua danh sách từ vựng (checklist) rời rạc, khô khan?",
  "Chép phạt hàng chục lần nhưng vẫn quên sạch chỉ sau vài ngày?",
  "Thử đọc ngay sách báo chuyên ngành và cảm thấy bị 'quá tải' vì quá nhiều từ mới?"
];

export const CAMIntroduction = () => {
  return (
    <div className="space-y-6 py-6">
      {/* Problems Hook Section - Keeping Simplified Version */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <h3 className="text-xl font-bold text-muted-foreground font-raleway tracking-tight">Bạn có đang gặp phải...</h3>
              <div className="space-y-4">
                {problems.map((prob, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="relative pl-6 group"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-border group-hover:bg-palette-red transition-colors rounded-full" />
                    <p className="text-base font-medium text-muted-foreground leading-relaxed italic group-hover:text-foreground transition-colors">{prob}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative p-10 overflow-hidden group"
          >
            <div className="relative space-y-4 text-primary">
              <h3 className="text-xl md:text-2xl font-black font-raleway tracking-tight leading-short">
                CAM Method sinh ra để thay đổi điều đó!
              </h3>
              <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed max-w-md">
                Chúng tôi không dạy bạn học thuộc lòng. Chúng tôi giúp bạn <b>kiến tạo</b> tư duy ngôn ngữ thông qua sự kết hợp giữa khoa học nhận thức và AI.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Intro - Restoring Stylized Version */}
      <div className="text-center max-w-4xl mx-auto space-y-6 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 text-primary font-bold text-sm uppercase"
        >
          <div className="w-8 h-px bg-primary/30" />
          Hành trình làm chủ ngôn ngữ
          <div className="w-8 h-px bg-primary/30" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-5xl font-black italic"
        >
          CAM Method là gì?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-lg text-muted-foreground font-medium leading-relaxed max-w-2xl mx-auto"
        >
          Một phương pháp học tập hiện đại kết hợp giữa tâm lý học nhận thức và trí tuệ nhân tạo, giúp bạn rút ngắn 70% thời gian làm chủ từ vựng mới.
        </motion.p>
      </div>

      {/* Pillars Section - Restoring Rich Visuals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 px-4 max-w-7xl mx-auto">
        {pillars.map((pillar, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 + 0.3 }}
            className="group relative"
          >
            <div className="space-y-8 relative">
              <div className="flex items-end gap-2 overflow-visible h-24">
                <span className={cn(
                  "text-9xl font-black italic tracking-tighter opacity-10 leading-none select-none group-hover:opacity-20 transition-all group-hover:-translate-y-2 duration-500",
                  "bg-clip-text text-transparent bg-gradient-to-br",
                  pillar.color
                )}>
                  {pillar.letter}
                </span>
                <div className="pb-4 space-y-1">
                  <h3 className="text-3xl font-black font-raleway tracking-tight group-hover:text-primary transition-colors">{pillar.title}</h3>
                  <p className="text-primary/60 font-bold text-xs uppercase tracking-[0.2em]">{pillar.label}</p>
                </div>
              </div>

                <p className="text-muted-foreground font-medium leading-relaxed text-base">
                  {pillar.description}
                </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
