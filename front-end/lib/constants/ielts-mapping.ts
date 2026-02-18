export interface IELTSBandMetadata {
  band: number;
  cefr: string;
  labelEn: string;
  labelVi: string;
  descriptionEn: string;
  descriptionVi: string;
  colorClass: string;
}

export const IELTS_BAND_MAPPING: IELTSBandMetadata[] = [
  {
    band: 9.0,
    cefr: 'C2',
    labelEn: 'Expert User',
    labelVi: 'Thông thạo',
    descriptionEn: 'The test taker has fully operational command of the language: appropriate, accurate and fluent with complete understanding.',
    descriptionVi: 'Người thi có khả năng sử dụng ngôn ngữ hoàn toàn thành thạo: phù hợp, chính xác và trôi chảy với sự hiểu biết đầy đủ.',
    colorClass: 'text-success dark:text-success'
  },
  {
    band: 8.5,
    cefr: 'C2',
    labelEn: 'Very Good User',
    labelVi: 'Rất tốt',
    descriptionEn: 'Has fully operational command of the language with only occasional unsystematic inaccuracies and inappropriacies.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ rất tốt, chỉ thỉnh thoảng mắc lỗi không hệ thống và không phù hợp.',
    colorClass: 'text-success dark:text-success'
  },
  {
    band: 8.0,
    cefr: 'C2',
    labelEn: 'Very Good User',
    labelVi: 'Rất tốt',
    descriptionEn: 'Has fully operational command of the language with only occasional unsystematic inaccuracies and inappropriacies.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ rất tốt, chỉ thỉnh thoảng mắc lỗi không hệ thống và không phù hợp.',
    colorClass: 'text-success dark:text-success'
  },
  {
    band: 7.5,
    cefr: 'C1',
    labelEn: 'Good User',
    labelVi: 'Tốt',
    descriptionEn: 'Has operational command of the language, though with occasional inaccuracies, inappropriacies and misunderstandings in some situations.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ tốt, tuy nhiên đôi khi còn thiếu chính xác, không phù hợp và hiểu lầm trong một số tình huống.',
    colorClass: 'text-success dark:text-success'
  },
  {
    band: 7.0,
    cefr: 'C1',
    labelEn: 'Good User',
    labelVi: 'Tốt',
    descriptionEn: 'Has operational command of the language, though with occasional inaccuracies, inappropriacies and misunderstandings in some situations.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ tốt, tuy nhiên đôi khi còn thiếu chính xác, không phù hợp và hiểu lầm trong một số tình huống.',
    colorClass: 'text-success dark:text-success'
  },
  {
    band: 6.5,
    cefr: 'B2',
    labelEn: 'Competent User',
    labelVi: 'Khá tốt',
    descriptionEn: 'Has generally effective command of the language despite some inaccuracies, inappropriacies and misunderstandings. Can use and understand fairly complex language, particularly in familiar situations.',
    descriptionVi: 'Nhìn chung có khả năng sử dụng ngôn ngữ hiệu quả mặc dù còn một số sai sót, không phù hợp và hiểu lầm. Có thể sử dụng và hiểu ngôn ngữ khá phức tạp, đặc biệt là trong các tình huống quen thuộc.',
    colorClass: 'text-warning dark:text-warning'
  },
  {
    band: 6.0,
    cefr: 'B2',
    labelEn: 'Competent User',
    labelVi: 'Khá tốt',
    descriptionEn: 'Has generally effective command of the language despite some inaccuracies, inappropriacies and misunderstandings. Can use and understand fairly complex language, particularly in familiar situations.',
    descriptionVi: 'Nhìn chung có khả năng sử dụng ngôn ngữ hiệu quả mặc dù còn một số sai sót, không phù hợp và hiểu lầm. Có thể sử dụng và hiểu ngôn ngữ khá phức tạp, đặc biệt là trong các tình huống quen thuộc.',
    colorClass: 'text-warning dark:text-warning'
  },
  {
    band: 5.5,
    cefr: 'B2',
    labelEn: 'Modest User',
    labelVi: 'Khá',
    descriptionEn: 'Has partial command of the language, coping with overall meaning in most situations, though is likely to make many mistakes. Should be able to handle basic communication in own field.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ một phần, nắm bắt được ý nghĩa tổng thể trong hầu hết các tình huống, mặc dù có khả năng mắc nhiều lỗi. Có thể xử lý giao tiếp cơ bản trong lĩnh vực riêng.',
    colorClass: 'text-warning dark:text-warning'
  },
  {
    band: 5.0,
    cefr: 'B1',
    labelEn: 'Modest User',
    labelVi: 'Khá',
    descriptionEn: 'Has partial command of the language, coping with overall meaning in most situations, though is likely to make many mistakes. Should be able to handle basic communication in own field.',
    descriptionVi: 'Có khả năng sử dụng ngôn ngữ một phần, nắm bắt được ý nghĩa tổng thể trong hầu hết các tình huống, mặc dù có khả năng mắc nhiều lỗi. Có thể xử lý giao tiếp cơ bản trong lĩnh vực riêng.',
    colorClass: 'text-warning dark:text-warning'
  },
  {
    band: 4.5,
    cefr: 'B1',
    labelEn: 'Limited User',
    labelVi: 'Trung bình',
    descriptionEn: 'Basic competence is limited to familiar situations. Has frequent problems in understanding and expression. Is not able to use complex language.',
    descriptionVi: 'Năng lực cơ bản bị giới hạn trong các tình huống quen thuộc. Thường xuyên gặp vấn đề trong việc hiểu và diễn đạt. Không có khả năng sử dụng ngôn ngữ phức tạp.',
    colorClass: 'text-destructive'
  },
  {
    band: 4.0,
    cefr: 'B1',
    labelEn: 'Limited User',
    labelVi: 'Trung bình',
    descriptionEn: 'Basic competence is limited to familiar situations. Has frequent problems in understanding and expression. Is not able to use complex language.',
    descriptionVi: 'Năng lực cơ bản bị giới hạn trong các tình huống quen thuộc. Thường xuyên gặp vấn đề trong việc hiểu và diễn đạt. Không có khả năng sử dụng ngôn ngữ phức tạp.',
    colorClass: 'text-destructive'
  },
  {
    band: 3.5,
    cefr: 'A2',
    labelEn: 'Extremely Limited User',
    labelVi: 'Yếu',
    descriptionEn: 'Conveys and understands only general meaning in very familiar situations. Frequent breakdowns in communication occur.',
    descriptionVi: 'Chỉ truyền đạt và hiểu ý nghĩa chung trong những tình huống rất quen thuộc. Thường xuyên xảy ra sự đứt đoạn trong giao tiếp.',
    colorClass: 'text-destructive'
  },
  {
    band: 3.0,
    cefr: 'A2',
    labelEn: 'Extremely Limited User',
    labelVi: 'Yếu',
    descriptionEn: 'Conveys and understands only general meaning in very familiar situations. Frequent breakdowns in communication occur.',
    descriptionVi: 'Chỉ truyền đạt và hiểu ý nghĩa chung trong những tình huống rất quen thuộc. Thường xuyên xảy ra sự đứt đoạn trong giao tiếp.',
    colorClass: 'text-destructive'
  }
];

export function getIELTSBandInfo(band: number): IELTSBandMetadata {
  // Normalize band to nearest 0.5
  const roundedBand = Math.round(band * 2) / 2;
  
  // Find exact match or closest lower
  const info = IELTS_BAND_MAPPING.find(m => m.band === roundedBand);
  
  if (info) return info;
  
  // Return beginner if not found (very low score)
  return {
    band: Math.max(0, roundedBand),
    cefr: 'A1',
    labelEn: 'Beginner',
    labelVi: 'Mới bắt đầu',
    descriptionEn: 'Essentially has no ability to use the language beyond possibly a few isolated words.',
    descriptionVi: 'Về cơ bản không có khả năng sử dụng ngôn ngữ ngoài một vài từ riêng biệt.',
    colorClass: 'text-destructive'
  };
}

/** Map IELTS band score to CEFR level code (shared for badges, labels, etc.). */
export function getCEFRFromIELTSBand(band: number): string {
  return getIELTSBandInfo(band).cefr;
}
