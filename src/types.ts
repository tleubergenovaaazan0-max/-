export enum SectionId {
  Intro = "intro",
  Variables = "variables",
  Conditions = "conditions",
  Loops = "loops",
  Functions = "functions",
  Lists = "lists",
  Dictionaries = "dictionaries",
  OOPBasics = "oop-basics",
}

export enum TaskType {
  Theory = "theory",
  Practice = "practice",
  LevelTest = "level-test",
}

export interface Section {
  id: SectionId;
  name: string;
  russianName: string;
}

export interface Task {
  id: string;
  sectionId: SectionId;
  type: TaskType;
  title: string;
  russianTitle: string;
  isLocked: boolean;
  isCompleted: boolean;
}

export interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: number;
}

export enum Difficulty {
  Easy = "easy",
  Medium = "medium",
  Hard = "hard",
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface UserProgress {
  points: number;
  completedSections: SectionId[];
  completedTasks: string[];
  experienceLevel?: "beginner" | "some" | "review";
}

export const SECTIONS: Section[] = [
  { id: SectionId.Intro, name: "Кіріспе", russianName: "Введение" },
  { id: SectionId.Variables, name: "Айнымалылар", russianName: "Переменные" },
  { id: SectionId.Conditions, name: "Шарттар", russianName: "Условия" },
  { id: SectionId.Loops, name: "Циклдер", russianName: "Циклы" },
  { id: SectionId.Functions, name: "Функциялар", russianName: "Функции" },
  { id: SectionId.Lists, name: "Тізімдер", russianName: "Списки" },
  { id: SectionId.Dictionaries, name: "Сөздіктер", russianName: "Словари" },
  { id: SectionId.OOPBasics, name: "ООП негіздері", russianName: "Основы ООП" },
];

export const INITIAL_TASKS: Task[] = SECTIONS.flatMap((section) => [
  {
    id: `${section.id}-theory`,
    sectionId: section.id,
    type: TaskType.Theory,
    title: "Теория",
    russianTitle: "Теория",
    isLocked: section.id !== SectionId.Intro,
    isCompleted: false,
  },
  {
    id: `${section.id}-practice`,
    sectionId: section.id,
    type: TaskType.Practice,
    title: "Практика",
    russianTitle: "Практика",
    isLocked: true,
    isCompleted: false,
  },
  {
    id: `${section.id}-test`,
    sectionId: section.id,
    type: TaskType.LevelTest,
    title: "Деңгейлік тест",
    russianTitle: "Уровневый тест",
    isLocked: true,
    isCompleted: false,
  },
]);
