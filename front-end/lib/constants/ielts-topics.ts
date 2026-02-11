export const IELTS_TOPICS = {
  EDUCATION: {
    title: "Education & Research",
    subtopics: {
      METHODOLOGY: ["Rote learning", "Critical thinking", "Inquiry-based learning", "Pedagogy", "Didactic"],
      TERTIARY: ["Higher education", "Vocational training", "Tuition fees", "Scholarship", "Academic autonomy"],
      CURRICULUM: ["Core subjects", "Extracurricular activities", "Elective courses", "Comprehensive syllabus"],
      ASSESSMENT: ["Standardized tests", "Continuous assessment", "Academic transcript", "Plagiarism"]
    }
  },
  ENVIRONMENT: {
    title: "Environment & Nature",
    subtopics: {
      CLIMATE_CHANGE: ["Greenhouse effect", "Carbon footprint", "Global warming", "Ecological imbalance"],
      POLLUTION: ["Biodegradable", "Microplastics", "Contamination", "Industrial waste", "Effluent"],
      CONSERVATION: ["Biodiversity", "Endangered species", "Natural habitat", "Preservation", "Reforestation"],
      ENERGY: ["Renewable energy", "Fossil fuels", "Nuclear power", "Sustainability"]
    }
  },
  TECHNOLOGY: {
    title: "Technology & Innovation",
    subtopics: {
      DIGITAL_ERA: ["Cybersecurity", "Data privacy", "Digital literacy", "Automation", "Technological breakthrough"],
      AI: ["Machine learning", "Algorithm", "Human-robot interaction", "Artificial Intelligence"],
      SOCIAL_MEDIA: ["Cyberbullying", "Echo chambers", "Viral content", "Social isolation", "Connectivity"],
      EVOLUTION: ["State-of-the-art", "Cutting-edge", "Obsolete", "User-friendly interface"]
    }
  },
  SOCIETY: {
    title: "Society & Global Issues",
    subtopics: {
      URBANIZATION: ["Metropolis", "Infrastructure", "Overcrowding", "Rural-to-urban migration", "Slums"],
      DEMOGRAPHICS: ["Ageing population", "Birth rate", "Dependency ratio", "Social welfare"],
      CRIME: ["Juvenile delinquency", "Rehabilitation", "Deterrence", "Re-offending", "Capital punishment"],
      CULTURE: ["Cultural assimilation", "Heritage preservation", "Tradition vs Modernity", "Ethnocentrism"]
    }
  },
  WORK_ECONOMY: {
    title: "Employment & Economy",
    subtopics: {
      LABOR_MARKET: ["Remote work", "Gig economy", "Job security", "Vocational skills", "Career prospects"],
      CORPORATE: ["Work-life balance", "Glass ceiling", "Redundancy", "Perks and benefits"],
      GLOBALIZATION: ["Multi-national corporations", "Outsourcing", "Trade barriers", "Economic integration"],
      CONSUMERISM: ["Disposable income", "Materialism", "Purchase power", "Market saturation"]
    }
  },
  HEALTH: {
    title: "Health & Wellbeing",
    subtopics: {
      PUBLIC_HEALTH: ["Epidemic", "Vaccination", "Healthcare system", "Preventative medicine"],
      LIFESTYLE: ["Sedentary lifestyle", "Obesity", "Nutritional deficiency", "Mental well-being"],
      MODERN_MEDICINE: ["Life expectancy", "Gene therapy", "Clinical trials", "Ethical dilemmas"]
    }
  }
} as const;

export type IeltsTopicKey = keyof typeof IELTS_TOPICS;
