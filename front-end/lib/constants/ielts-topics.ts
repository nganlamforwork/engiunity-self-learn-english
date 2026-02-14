export interface VocabItem {
  en: string;
  vi: string;
}

export interface TopicData {
  title: { en: string; vi: string };
  vocab: VocabItem[];
}

export const IELTS_TOPICS: Record<string, TopicData> = {
  // =================================================================
  // 1. TECHNOLOGY & MEDIA (Công nghệ & Truyền thông) - MỞ RỘNG MẠNH
  // =================================================================
  TECH_DEVICE: {
    title: { en: "Gadgets & Devices", vi: "Thiết bị điện tử" },
    vocab: [
      { en: "Obsolete", vi: "Lỗi thời (không còn được dùng)" },
      { en: "State-of-the-art", vi: "Hiện đại nhất/Tiên tiến nhất" },
      { en: "User-friendly", vi: "Thân thiện với người dùng" },
      { en: "Glued to the screen", vi: "Dán mắt vào màn hình" },
      { en: "Digital native", vi: "Người lớn lên trong thời đại số" },
      { en: "Technophile", vi: "Người yêu công nghệ" },
      { en: "Technophobe", vi: "Người sợ công nghệ" },
      { en: "Portable", vi: "Di động/Dễ mang theo" }
    ]
  },
  TECH_AI_ROBOT: {
    title: { en: "AI & Future Technology", vi: "AI & Công nghệ tương lai" },
    vocab: [
      { en: "Artificial Intelligence", vi: "Trí tuệ nhân tạo" },
      { en: "Automation", vi: "Tự động hóa" },
      { en: "Machine learning", vi: "Học máy" },
      { en: "Autonomous vehicle", vi: "Xe tự hành" },
      { en: "Algorithm", vi: "Thuật toán" },
      { en: "Virtual reality", vi: "Thực tế ảo" },
      { en: "Labor-saving", vi: "Tiết kiệm sức lao động" }
    ]
  },
  TECH_INTERNET: {
    title: { en: "Internet & Security", vi: "Internet & Bảo mật" },
    vocab: [
      { en: "Cybersecurity", vi: "An ninh mạng" },
      { en: "Data privacy", vi: "Bảo mật dữ liệu" },
      { en: "Identity theft", vi: "Trộm cắp danh tính" },
      { en: "Phishing", vi: "Lừa đảo qua mạng" },
      { en: "Digital footprint", vi: "Dấu vết số" },
      { en: "Cloud computing", vi: "Điện toán đám mây" }
    ]
  },
  MEDIA_NEWS: {
    title: { en: "News & Journalism", vi: "Báo chí & Tin tức" },
    vocab: [
      { en: "Sensationalism", vi: "Xu hướng giật gân/câu view" },
      { en: "Bias", vi: "Thiên kiến/Thành kiến" },
      { en: "Censorship", vi: "Sự kiểm duyệt" },
      { en: "Broadsheet", vi: "Báo chính luận (khổ lớn)" },
      { en: "Tabloid", vi: "Báo lá cải" },
      { en: "Paparazzi", vi: "Thợ săn ảnh" },
      { en: "Public interest", vi: "Lợi ích công cộng" }
    ]
  },
  MEDIA_ADVERT: {
    title: { en: "Advertising", vi: "Quảng cáo" },
    vocab: [
      { en: "Target audience", vi: "Khán giả mục tiêu" },
      { en: "Brand awareness", vi: "Nhận diện thương hiệu" },
      { en: "Commercial break", vi: "Giờ giải lao quảng cáo" },
      { en: "Celebrity endorsement", vi: "Sự đại diện của người nổi tiếng" },
      { en: "Consumerism", vi: "Chủ nghĩa tiêu dùng" },
      { en: "Manipulative", vi: "Có tính thao túng" }
    ]
  },

  // =================================================================
  // 2. SOCIAL LIFE (Đời sống xã hội) - THÊM GIA ĐÌNH, NHÀ CỬA
  // =================================================================
  SOC_FAMILY: {
    title: { en: "Family & Children", vi: "Gia đình & Trẻ em" },
    vocab: [
      { en: "Nuclear family", vi: "Gia đình hạt nhân (2 thế hệ)" },
      { en: "Extended family", vi: "Gia đình đa thế hệ" },
      { en: "Upbringing", vi: "Sự nuôi dạy" },
      { en: "Adolescence", vi: "Thời thanh thiếu niên" },
      { en: "Generation gap", vi: "Khoảng cách thế hệ" },
      { en: "Sibling rivalry", vi: "Sự ganh đua giữa anh chị em" },
      { en: "Dual-income family", vi: "Gia đình cả 2 vợ chồng đều đi làm" }
    ]
  },
  SOC_RELATIONSHIP: {
    title: { en: "Friendship & Relations", vi: "Mối quan hệ xã hội" },
    vocab: [
      { en: "Acquaintance", vi: "Người quen (xã giao)" },
      { en: "Peer pressure", vi: "Áp lực đồng trang lứa" },
      { en: "Conflict resolution", vi: "Giải quyết xung đột" },
      { en: "Social circle", vi: "Vòng tròn quan hệ xã hội" },
      { en: "Estranged", vi: "Xa lạ/Ly thân/Bị ghẻ lạnh" }
    ]
  },
  SOC_URBAN: {
    title: { en: "Cities & Housing", vi: "Đô thị & Nhà ở" },
    vocab: [
      { en: "Skyscraper", vi: "Tòa nhà chọc trời" },
      { en: "Residential area", vi: "Khu dân cư" },
      { en: "Suburb", vi: "Ngoại ô" },
      { en: "Amenity", vi: "Tiện nghi (hồ bơi, gym...)" },
      { en: "Affordable housing", vi: "Nhà ở giá rẻ/vừa túi tiền" },
      { en: "Overcrowding", vi: "Quá tải dân số" },
      { en: "Traffic congestion", vi: "Ùn tắc giao thông" },
      { en: "Slums", vi: "Khu ổ chuột" }
    ]
  },
  SOC_CRIME: {
    title: { en: "Crime & Law", vi: "Tội phạm & Luật pháp" },
    vocab: [
      { en: "Juvenile delinquency", vi: "Tội phạm vị thành niên" },
      { en: "Rehabilitation", vi: "Cải tạo" },
      { en: "Capital punishment", vi: "Án tử hình" },
      { en: "Deterrence", vi: "Sự răn đe" },
      { en: "White-collar crime", vi: "Tội phạm kinh tế" },
      { en: "Vandalism", vi: "Tội phá hoại của công" }
    ]
  },

  // =================================================================
  // 3. ENVIRONMENT & NATURE (Môi trường) - CHIA NHỎ HƠN
  // =================================================================
  ENV_CLIMATE: {
    title: { en: "Climate Change", vi: "Biến đổi khí hậu" },
    vocab: [
      { en: "Global warming", vi: "Sự nóng lên toàn cầu" },
      { en: "Greenhouse effect", vi: "Hiệu ứng nhà kính" },
      { en: "Extreme weather", vi: "Thời tiết cực đoan" },
      { en: "Carbon footprint", vi: "Dấu chân carbon" },
      { en: "Deforestation", vi: "Nạn phá rừng" },
      { en: "Drought", vi: "Hạn hán" }
    ]
  },
  ENV_WILDLIFE: {
    title: { en: "Animals & Wildlife", vi: "Động vật & Hoang dã" },
    vocab: [
      { en: "Endangered species", vi: "Các loài nguy cấp" },
      { en: "Habitat loss", vi: "Mất môi trường sống" },
      { en: "Poaching", vi: "Săn bắn trộm" },
      { en: "Biodiversity", vi: "Đa dạng sinh học" },
      { en: "Captivity", vi: "Tình trạng bị nuôi nhốt" },
      { en: "Extinction", vi: "Sự tuyệt chủng" },
      { en: "Ecosystem", vi: "Hệ sinh thái" }
    ]
  },
  ENV_POLLUTION: {
    title: { en: "Waste & Pollution", vi: "Rác thải & Ô nhiễm" },
    vocab: [
      { en: "Biodegradable", vi: "Phân hủy sinh học" },
      { en: "Landfill", vi: "Bãi chôn lấp rác" },
      { en: "Contamination", vi: "Sự ô nhiễm" },
      { en: "Single-use plastic", vi: "Nhựa dùng một lần" },
      { en: "Recycling", vi: "Tái chế" },
      { en: "Toxic waste", vi: "Chất thải độc hại" }
    ]
  },

  // =================================================================
  // 4. HEALTH & FOOD (Sức khỏe & Ẩm thực) - RẤT QUAN TRỌNG
  // =================================================================
  HEALTH_DIET: {
    title: { en: "Food & Nutrition", vi: "Ẩm thực & Dinh dưỡng" },
    vocab: [
      { en: "Processed food", vi: "Thực phẩm chế biến sẵn" },
      { en: "Nutrient", vi: "Chất dinh dưỡng" },
      { en: "Obesity", vi: "Béo phì" },
      { en: "Organic", vi: "Hữu cơ" },
      { en: "Preservative", vi: "Chất bảo quản" },
      { en: "Calorie intake", vi: "Lượng calo nạp vào" },
      { en: "Malnutrition", vi: "Suy dinh dưỡng" }
    ]
  },
  HEALTH_MENTAL: {
    title: { en: "Mental Health", vi: "Sức khỏe tinh thần" },
    vocab: [
      { en: "Stress management", vi: "Quản lý căng thẳng" },
      { en: "Depression", vi: "Trầm cảm" },
      { en: "Anxiety", vi: "Lo âu" },
      { en: "Well-being", vi: "Sự khỏe mạnh/hạnh phúc" },
      { en: "Work-life balance", vi: "Cân bằng công việc-cuộc sống" },
      { en: "Therapy", vi: "Trị liệu" }
    ]
  },
  HEALTH_MED: {
    title: { en: "Medicine & Healthcare", vi: "Y học & Chăm sóc SK" },
    vocab: [
      { en: "Epidemic", vi: "Dịch bệnh" },
      { en: "Vaccination", vi: "Tiêm chủng" },
      { en: "Preventative medicine", vi: "Y học dự phòng" },
      { en: "Life expectancy", vi: "Tuổi thọ" },
      { en: "Sedentary lifestyle", vi: "Lối sống ít vận động" },
      { en: "Diagnosis", vi: "Chẩn đoán" }
    ]
  },

  // =================================================================
  // 5. EDUCATION & WORK (Học tập & Làm việc)
  // =================================================================
  EDU_SCHOOL: {
    title: { en: "School & Education", vi: "Trường học & Giáo dục" },
    vocab: [
      { en: "Curriculum", vi: "Chương trình học" },
      { en: "Extracurricular activity", vi: "Hoạt động ngoại khóa" },
      { en: "Rote learning", vi: "Học vẹt" },
      { en: "Literacy", vi: "Khả năng đọc viết" },
      { en: "Discipline", vi: "Kỷ luật" },
      { en: "Peer group", vi: "Nhóm bạn cùng lứa" }
    ]
  },
  EDU_UNI: {
    title: { en: "University & Research", vi: "Đại học & Nghiên cứu" },
    vocab: [
      { en: "Tertiary education", vi: "Giáo dục đại học" },
      { en: "Vocational training", vi: "Đào tạo nghề" },
      { en: "Tuition fees", vi: "Học phí" },
      { en: "Major", vi: "Chuyên ngành" },
      { en: "Bachelor's degree", vi: "Bằng cử nhân" },
      { en: "Plagiarism", vi: "Đạo văn" }
    ]
  },
  WORK_JOB: {
    title: { en: "Job & Employment", vi: "Công việc & Việc làm" },
    vocab: [
      { en: "Remote work", vi: "Làm việc từ xa" },
      { en: "Gig economy", vi: "Nền kinh tế Gig" },
      { en: "Freelancer", vi: "Người làm tự do" },
      { en: "Unemployment", vi: "Thất nghiệp" },
      { en: "Promotion", vi: "Thăng chức" },
      { en: "Salary", vi: "Tiền lương" },
      { en: "Resign", vi: "Từ chức" }
    ]
  },
  WORK_BIZ: {
    title: { en: "Business & Management", vi: "Kinh doanh & Quản lý" },
    vocab: [
      { en: "Entrepreneur", vi: "Doanh nhân/Khởi nghiệp" },
      { en: "Start-up", vi: "Công ty khởi nghiệp" },
      { en: "Productivity", vi: "Năng suất" },
      { en: "Market research", vi: "Nghiên cứu thị trường" },
      { en: "Revenue", vi: "Doanh thu" },
      { en: "Monopoly", vi: "Độc quyền" }
    ]
  },

  // =================================================================
  // 6. TRANSPORT & TRAVEL (Giao thông & Du lịch)
  // =================================================================
  TRANS_PUBLIC: {
    title: { en: "Transport", vi: "Giao thông" },
    vocab: [
      { en: "Public transport", vi: "Giao thông công cộng" },
      { en: "Commute", vi: "Quãng đường đi làm" },
      { en: "Traffic jam", vi: "Tắc đường" },
      { en: "Pedestrian", vi: "Người đi bộ" },
      { en: "Infrastructure", vi: "Cơ sở hạ tầng" },
      { en: "Carpooling", vi: "Đi chung xe" },
      { en: "Emission", vi: "Khí thải" }
    ]
  },
  TRAVEL_TOURISM: {
    title: { en: "Tourism & Travel", vi: "Du lịch" },
    vocab: [
      { en: "Ecotourism", vi: "Du lịch sinh thái" },
      { en: "Tourist trap", vi: "Bẫy du lịch" },
      { en: "Itinerary", vi: "Lịch trình" },
      { en: "Low-cost airline", vi: "Hàng không giá rẻ" },
      { en: "Cultural heritage", vi: "Di sản văn hóa" },
      { en: "Souvenir", vi: "Quà lưu niệm" },
      { en: "Local cuisine", vi: "Ẩm thực địa phương" }
    ]
  },

  // =================================================================
  // 7. ARTS, CULTURE & HISTORY (Văn hóa & Lịch sử)
  // =================================================================
  ART_CULTURE: {
    title: { en: "Art & Culture", vi: "Nghệ thuật & Văn hóa" },
    vocab: [
      { en: "Masterpiece", vi: "Kiệt tác" },
      { en: "Exhibition", vi: "Triển lãm" },
      { en: "Contemporary art", vi: "Nghệ thuật đương đại" },
      { en: "Preservation", vi: "Bảo tồn" },
      { en: "Indigenous", vi: "Bản địa" },
      { en: "Global village", vi: "Ngôi làng toàn cầu (ẩn dụ)" },
      { en: "Tradition", vi: "Truyền thống" }
    ]
  },
  LANG_STUDY: {
    title: { en: "Languages", vi: "Ngôn ngữ" },
    vocab: [
      { en: "Mother tongue", vi: "Tiếng mẹ đẻ" },
      { en: "Bilingual", vi: "Song ngữ" },
      { en: "Language barrier", vi: "Rào cản ngôn ngữ" },
      { en: "Fluency", vi: "Sự trôi chảy" },
      { en: "Dialect", vi: "Phương ngữ" },
      { en: "Lingua franca", vi: "Ngôn ngữ chung (dùng để giao tiếp giữa các nhóm khác ngôn ngữ)" }
    ]
  },
  HISTORY: {
    title: { en: "History", vi: "Lịch sử" },
    vocab: [
      { en: "Ancestor", vi: "Tổ tiên" },
      { en: "Artifact", vi: "Cổ vật" },
      { en: "Era", vi: "Kỷ nguyên" },
      { en: "Colonialism", vi: "Chủ nghĩa thực dân" },
      { en: "Revolution", vi: "Cách mạng" },
      { en: "Archaeology", vi: "Khảo cổ học" }
    ]
  },
  SPACE: {
    title: { en: "Space & Universe", vi: "Vũ trụ" },
    vocab: [
      { en: "Astronomy", vi: "Thiên văn học" },
      { en: "Solar system", vi: "Hệ mặt trời" },
      { en: "Planet", vi: "Hành tinh" },
      { en: "Gravity", vi: "Trọng lực" },
      { en: "Space exploration", vi: "Thám hiểm vũ trụ" },
      { en: "Satellite", vi: "Vệ tinh" }
    ]
  }
} as const;

export type IeltsTopicKey = keyof typeof IELTS_TOPICS;