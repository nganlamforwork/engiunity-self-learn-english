import { BookOpenText, Headphones, Mic, Pencil } from "lucide-react";

export const routes = {
  pages: {
    landingPage: {
      home: {
        value: "/",
        title: "Trang chủ",
      },
      about: {
        value: "/about",
        title: "Về chúng tôi",
      },
      howToUse: {
        value: "/how-to-use",
        title: "Cách sử dụng",
      },
      demo: {
        value: "/demo",
        title: "Xem demo",
      },
      reviews: {
        value: "/reviews",
        title: "Đánh giá",
      },
      pricing: {
        value: "/pricing",
        title: "Chi phí",
      },
    },
    auth: {
      logIn: { value: "/log-in" },
      signUp: { value: "/sign-up" },
    },
    learning: {
      value: "/learning",
      overview: {
        value: "/learning/overview",
      },
      settings: {
        value: "/learning/settings",
      },
      vocab: {
        camSession: { value: "/learning/practice/others/vocabulary" },
        history: { value: "/learning/vocab/history" },
      },
      speaking: {
        value: "/learning/speaking",
        overview: { value: "/learning/speaking" },
        simulation: { value: "/learning/speaking/simulation/sessions" },
      },
      writing: {
        value: "/learning/writing",
        overview: { value: "/learning/writing" },
        test: { value: "/learning/writing/test" },
      },
      practice: {
        listening: { value: "/learning/practice/listening" },
        reading: { value: "/learning/practice/reading" },
      },
    },
    exercises: {
      writing: { value: "/exercises/writing" },
    },
    admin: {
      value: "/admin",
      users: { value: "/admin/users" },
      settings: { value: "/admin/settings" },
    },
  },
};

/** Learning sidebar: skill-based structure. Each skill can have multiple methods (sub-items). */
export const learningSidebarSkills = [
  {
    name: "Vocab learning",
    icon: BookOpenText,
    items: [
      { 
        name: "CAM Method", 
        url: "/learning/vocabulary/cam-method",
        items: [
            { name: "Overview", url: "/learning/vocabulary/cam-method" },
            { name: "My Sessions", url: "/learning/vocabulary/cam-method/sessions" },
        ]
      },
      { name: "Wordbook", url: "/learning/vocabulary/wordbook" },
    ],
  },
  {
    name: "Speaking",
    icon: Mic,
    items: [
      { name: "Overview", url: "/learning/speaking" },
      { name: "Simulation mode", url: "/learning/speaking/simulation/sessions" },
    ],
  },
  {
    name: "Reading",
    icon: BookOpenText,
    items: [{ name: "Practice", url: "/learning/practice/reading" }],
  },
  {
    name: "Writing",
    icon: Pencil,
    items: [
      { name: "Overview", url: "/learning/writing" },
      { name: "Làm bài writing", url: "/learning/writing/test" },
    ],
  },
  {
    name: "Listening",
    icon: Headphones,
    items: [{ name: "Practice", url: "/learning/practice/listening" }],
  },
];
