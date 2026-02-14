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
        new: { value: "/learning/speaking/new" },
        history: { value: "/learning/speaking/history" },
      },
      practice: {
        listening: { value: "/learning/practice/listening" },
        reading: { value: "/learning/practice/reading" },
        writing: { value: "/learning/practice/writing" },
        exercises: { value: "/learning/practice/writing/exercises" },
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
      { name: "New session", url: "/learning/speaking/new" },
      { name: "History", url: "/learning/speaking/history" },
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
    items: [{ name: "Exercises", url: "/learning/practice/writing" }],
  },
  {
    name: "Listening",
    icon: Headphones,
    items: [{ name: "Practice", url: "/learning/practice/listening" }],
  },
];
