"use client";

import Header from "@/components/common/Header";
import { Footer } from "@/components/pages/home/footer";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, BookOpenText, Heart, Languages, Mic, ShieldCheck, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent -z-10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-20 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/40 rounded-full blur-[150px]" />
        </div>

        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-6xl mx-auto text-center space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary font-medium backdrop-blur-sm mb-4">
                <Heart className="h-3.5 w-3.5 mr-2 fill-primary" />
                Câu chuyện từ người sáng lập
              </div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
                Biến AI thành người thầy <br /> 
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">Tận tâm & Miễn phí</span>
              </h1>
              <div className="space-y-4 text-md md:text-lg text-muted-foreground leading-relaxed text-justify md:text-center max-w-5xl mx-auto">
                <p>
                  Tôi là <strong>Lê Vũ Ngân Lam</strong>. Engiunity không bắt đầu từ một kế hoạch kinh doanh quy mô, mà xuất phát từ chính nhu cầu thực tế trong hành trình tự học tiếng Anh của tôi.
                </p>
                <p>
                  Khi đó, vì không có điều kiện theo học tại các trung tâm, tôi chọn cách tự học hoàn toàn qua các công cụ AI. Tuy nhiên, việc học qua những dòng chat rời rạc gặp khá nhiều trở ngại. Tôi thường xuyên phải chuyển tab, soạn prompt, copy bài làm, chờ kết quả rồi lại tự tay lưu trữ... Những thao tác thủ công lặp đi lặp lại này làm tôi dễ mất tập trung và tốn quá nhiều thời gian cho việc "vận hành" thay vì thực sự học.
                </p>
                <p className="font-medium text-foreground italic">
                  "Tại sao không có một hệ thống tự động hóa những việc này, để mình chỉ cần tập trung vào kiến thức?"
                </p>
                <p>
                  Đó là lý do Engiunity ra đời. Thay vì những đoạn hội thoại rời rạc, tôi tạo ra một giao diện học tập chuyên nghiệp và hệ thống hơn. Mục tiêu của tôi là biến AI thành một người đồng hành thực thụ, giúp mọi người tự học tiếng Anh một cách tập trung, hiệu quả và hoàn toàn miễn phí.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-12 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative max-w-lg mx-auto w-full aspect-square"
            >
              {/* Creative Engiunity Card */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-primary/5 rounded-[3rem] -rotate-6 scale-95 blur-2xl -z-10 opacity-70" />
              <div className="relative h-full w-full bg-card border border-primary/20 rounded-[3rem] shadow-2xl p-6 flex flex-col items-center justify-center overflow-hidden group">
                
                {/* Decorative background patterns */}
                <div className="absolute top-0 right-0 p-10 opacity-15">
                  <div className="grid grid-cols-5 gap-3">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div key={i} className="h-1.5 w-1.5 rounded-full bg-primary" />
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 p-10 opacity-15 rotate-180">
                  <div className="grid grid-cols-5 gap-3">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div key={i} className="h-1 w-1 rounded-full bg-primary" />
                    ))}
                  </div>
                </div>

                {/* Sparkling particles */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/4 left-1/4 h-2 w-2 bg-primary/40 rounded-full animate-pulse blur-sm" />
                    <div className="absolute top-3/4 right-1/4 h-1 w-1 bg-primary/60 rounded-full animate-ping" />
                    <div className="absolute top-1/2 left-10 h-2 w-2 bg-success/40 rounded-full animate-bounce" />
                    <div className="absolute top-10 right-20 h-3 w-3 bg-orange/30 rounded-full blur-[1px]" />
                    <div className="absolute bottom-20 left-1/2 h-2 w-2 bg-primary/30 rounded-full animate-pulse" />
                </div>
                
                {/* Main Logo Content - SCALED UP */}
                <motion.div 
                  animate={{ y: [0, -15, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative z-10 flex flex-col items-center w-full"
                >
                  <div className="relative h-44 w-44 mb-6 group-hover:scale-110 transition-transform duration-700">
                    <div className="absolute inset-0 bg-primary/30 rounded-full blur-[60px] animate-pulse" />
                    <Image src="/Engiunity.svg" alt="Engiunity Logo" fill className="object-contain relative z-10 drop-shadow-[0_0_25px_rgba(var(--primary),0.4)]" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="font-bold text-4xl tracking-tight text-primary drop-shadow-md">Engiunity</h3>
                    <div className="h-1.5 w-24 bg-gradient-to-r from-transparent via-primary/50 to-transparent mx-auto rounded-full" />
                    <p className="text-muted-foreground font-bold text-lg">Học tập không giới hạn</p>
                  </div>
                </motion.div>

                {/* Richer Floating elements */}
                <div className="absolute top-12 left-12 -rotate-12 bg-primary/10 backdrop-blur-xl border border-primary/20 px-4 py-2 rounded-2xl text-[12px] font-black text-primary animate-float shadow-lg">
                  AI POWERED
                </div>
                <div className="absolute bottom-12 right-12 rotate-12 bg-success/10 backdrop-blur-xl border border-success/20 px-4 py-2 rounded-2xl text-[12px] font-black text-success animate-float shadow-lg" style={{ animationDelay: '1.5s' }}>
                  FREE FOREVER
                </div>
                
                {/* Floating Icons */}
                <motion.div 
                  animate={{ y: [0, -12, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-1/3 left-10 bg-primary/10 backdrop-blur-md border border-primary/20 p-3 rounded-2xl shadow-xl"
                >
                   <Mic className="h-5 w-5 text-primary" />
                </motion.div>
                <motion.div 
                  animate={{ y: [0, 12, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute top-1/4 -right-4 bg-orange/10 backdrop-blur-md border border-orange/20 p-3 rounded-2xl shadow-xl"
                >
                   <Zap className="h-5 w-5 text-orange" />
                </motion.div>
                <motion.div 
                  animate={{ y: [0, -10, 0], x: [0, 5, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-1/4 left-4 bg-success/10 backdrop-blur-md border border-success/20 p-3 rounded-2xl shadow-xl"
                >
                   <Languages className="h-5 w-5 text-success" />
                </motion.div>
                <motion.div 
                  animate={{ y: [0, 10, 0], x: [0, -5, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  className="absolute bottom-1/4 right-4 bg-primary/10 backdrop-blur-md border border-primary/20 p-3 rounded-2xl shadow-xl"
                >
                   <BookOpenText className="h-5 w-5 text-primary" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="space-y-4 text-justify md:text-left">
                <h2 className="text-3xl font-bold">Góc nhìn thẳng thắn về AI</h2>
                <p className="text-base text-muted-foreground leading-relaxed">
                  Tôi hiểu rằng AI vẫn có những hạn chế nhất định, chẳng hạn như điểm đánh giá có thể chênh lệch khoảng +/- 1.0 band.
                </p>
                <div className="space-y-4 bg-primary/5 p-5 rounded-3xl border border-primary/10">
                  <h3 className="font-bold text-sm text-primary">Minh bạch về lựa chọn</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Ngoài các trung tâm offline, các hệ thống học online có giáo viên chấm chữa cũng rất hiệu quả, nhưng rào cản lớn nhất vẫn là <strong>chi phí</strong>. 
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    AI hiện là công cụ duy nhất cung cấp <strong>hạn mức miễn phí (Free Quota)</strong> hoặc chi phí cực thấp. Đổi lại, chúng ta phải chấp nhận một sai số nhỏ so với con người. Tôi muốn minh bạch điều này ngay từ đầu để bạn không hiểu sai về hệ thống và có kỳ vọng đúng đắn nhất.
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed border-t border-primary/10 pt-3">
                    Bên cạnh đó, độ chính xác còn phụ thuộc vào <strong>mô hình AI</strong> bạn chọn. Các model cao cấp nhất sẽ cho kết quả sắc sảo hơn nhưng chi phí API sẽ cao hơn tương ứng.
                  </p>
                </div>
                <div className="space-y-3">
                  <h3 className="font-bold text-lg">Định hướng tương lai</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    Để đạt đến độ chính xác tuyệt đối, tôi đang ấp ủ kế hoạch mời các <strong>giáo viên thực thụ</strong> tham gia xác thực và chấm điểm lại. Tuy nhiên, điều này sẽ đòi hỏi chi phí nhân công và vận hành lớn, nên tôi sẽ cân nhắc kỹ và triển khai khi điều kiện cho phép.
                  </p>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    Hiện tại, Engiunity tập trung vào việc cung cấp một <strong>giao diện học tập tối ưu</strong>, thay thế cho những cửa sổ chat API rời rạc, giúp hành trình tự học của bạn chuyên nghiệp và có hệ thống hơn.
                  </p>
                </div>
              </div>

            </motion.div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-16 relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold">Tầm nhìn & Sứ mệnh</h2>
              <div className="max-w-2xl mx-auto">
                <p className="text-lg text-muted-foreground leading-relaxed italic">
                  "Tôi tin rằng giáo dục đỉnh cao không nên là một đặc quyền xa xỉ. Engiunity ra đời để xóa bỏ rào cản chi phí, trao cho mỗi người học một 'người thầy' AI tận tâm — giúp hành trình chinh phục ngôn ngữ trở nên dễ dàng, hiệu quả và hoàn toàn miễn phí."
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl border border-primary/10 bg-gradient-to-b from-primary/5 to-transparent text-center">
                <Sparkles className="h-7 w-7 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-lg mb-1.5">Tư duy CAM</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Làm chủ ngôn ngữ qua chuỗi: Khám phá → Ngữ cảnh hóa → Sản sinh tự nhiên.</p>
              </div>
              <div className="p-6 rounded-2xl border border-primary/10 bg-gradient-to-b from-primary/5 to-transparent text-center">
                <Heart className="h-7 w-7 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-lg mb-1.5">Cá nhân hóa</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Từng bài tập, từng phản hồi đều được AI tinh chỉnh để thấu hiểu trình độ của riêng bạn.</p>
              </div>
              <div className="p-6 rounded-2xl border border-primary/10 bg-gradient-to-b from-primary/5 to-transparent text-center sm:col-span-2 md:col-span-1">
                <ShieldCheck className="h-7 w-7 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-lg mb-1.5">Sự minh bạch</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Bạn giữ chìa khóa (API Key), bạn giữ dữ liệu. Công nghệ phục vụ bạn, không phải ngược lại.</p>
              </div>
            </div>

            <div className="pt-4">
              <Link href="/sign-up">
                <Button size="lg" className="rounded-full h-12 px-8 text-md group">
                  Bắt đầu hành trình cùng tôi
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
