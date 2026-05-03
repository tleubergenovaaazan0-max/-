/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Code, 
  Trophy, 
  ChevronRight, 
  Send, 
  Menu, 
  X, 
  GraduationCap, 
  Lock, 
  CheckCircle,
  Sparkles,
  Play,
  History,
  Terminal,
  Star
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { GoogleGenAI } from "@google/genai";
import { 
  SectionId, 
  TaskType, 
  SECTIONS, 
  INITIAL_TASKS, 
  Task, 
  Message,
  Difficulty,
  Question
} from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SAMPLE_QUESTIONS: Record<SectionId, Record<Difficulty, Question[]>> = {
  [SectionId.Intro]: {
    [Difficulty.Easy]: [
      { id: "1", text: "Python-да экранға мәтін шығару үшін қандай функция қолданылады?", options: ["input()", "print()", "write()", "output()"], correctAnswer: 1, explanation: "print() функциясы мәліметтерді стандартты шығару құрылғысына (экранға) шығарады." },
      { id: "2", text: "Python-ды кім ойлап тапты?", options: ["Билл Гейтс", "Гвидо ван Россум", "Марк Цукерберг", "Стив Джобс"], correctAnswer: 1, explanation: "Python 1980-ші жылдардың соңында Гвидо ван Россум тарапынан жасалған." },
      { id: "3", text: "Python-да комментарий қандай таңбадан басталады?", options: ["//", "/*", "#", "--"], correctAnswer: 2, explanation: "# таңбасы бір жолдық комментарийлер үшін қолданылады." },
      { id: "4", text: "Python файлдарының кеңейтілімі қандай?", options: [".py", ".python", ".pt", ".exe"], correctAnswer: 0, explanation: "Стандартты Python скриптінің кеңейтілімі .py болып табылады." },
      { id: "5", text: "Бұл код не шығарады: print(5 + 2)?", options: ["52", "7", "5+2", "Қате"], correctAnswer: 1, explanation: "5 және 2 сандарының қосындысы 7-ге тең." }
    ],
    [Difficulty.Medium]: [
      { id: "1", text: "Python-ның негізгі философиясы қалай аталады?", options: ["The Zen of Python", "Python Laws", "Clean Code", "Logic of Python"], correctAnswer: 0, explanation: "import this командасы арқылы көруге болатын 19 қағида 'The Zen of Python' деп аталады." },
      { id: "2", text: "Python қандай типтегі бағдарламалау тіліне жатады?", options: ["Компиляцияланатын", "Интерпретацияланатын", "Төменгі деңгейлі", "Тек мобильді"], correctAnswer: 1, explanation: "Python кодын интерпретатор оқиды." },
      { id: "3", text: "Python-да 'Indentation' (шегініс) не үшін қажет?", options: ["Тек әдемілік үшін", "Кодты циклдер мен функцияларға топтастыру үшін", "Қажет емес", "Түсініктемелер үшін"], correctAnswer: 1, explanation: "Python-да блоктарды шегіністер арқылы анықтайды." },
      { id: "4", text: "Python-ның ресми бренд белгісі (логотипі) ретінде қандай аң бейнеленген?", options: ["Панда", "Жылан", "Піл", "Арыстан"], correctAnswer: 1, explanation: "Python логотипінде екі жылан бейнеленген." },
      { id: "5", text: "print(type(5.0)) кодын орындасақ не шығады?", options: ["<class 'int'>", "<class 'str'>", "<class 'float'>", "5.0"], correctAnswer: 2, explanation: "5.0 - бұл жылжымалы нүктелі сан (float)." }
    ],
    [Difficulty.Hard]: [
      { id: "1", text: "Python 3 нұсқасы қай жылы шықты?", options: ["2000", "2008", "2012", "1991"], correctAnswer: 1, explanation: "Python 3.0 ресми түрде 2008 жылы 3 желтоқсанда шықты." },
      { id: "2", text: "PEP-8 дегеніміз не?", options: ["Python қатесі", "Стильдік нұсқаулық (Style Guide)", "Кітапхана аты", "Деректер базасы"], correctAnswer: 1, explanation: "PEP-8 кодыңды қалай форматтау керектігі туралы ережелер жиынтығы." },
      { id: "3", text: "Python-да __main__ айнымалысы не үшін қолданылады?", options: ["Тұрақты мән үшін", "Скрипттің негізгі орындалу нүктесін анықтау үшін", "Математикалық есептер үшін", "Тек қателерді жою үшін"], correctAnswer: 1, explanation: "if __name__ == '__main__': скрипттің тікелей орындалғанын тексереді." },
      { id: "4", text: "Python 2 мен Python 3 арасындағы негізгі айырмашылықтардың бірі?", options: ["Синтаксис өзгерістері (мысалы, print)", "Тек аты өзгерді", "Ешқандай айырмашылық жоқ", "Тек жылдамдығында"], correctAnswer: 0, explanation: "Python 3-те print() функцияға айналды, ал Python 2-де нұсқау болды." },
      { id: "5", text: "CPython дегеніміз не?", options: ["С++ тілінде жазылған Python кітапханасы", "Python тілінің негізгі интерпретаторы", "Python-ның мобильді нұсқасы", "Желілік протокол"], correctAnswer: 1, explanation: "CPython - Python тілінің C тілінде жазылған ең танымал интерпретаторы." }
    ]
  },
  // Default for others to avoid crashes
  [SectionId.Variables]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.Conditions]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.Loops]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.Functions]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.Lists]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.Dictionaries]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
  [SectionId.OOPBasics]: { [Difficulty.Easy]: [], [Difficulty.Medium]: [], [Difficulty.Hard]: [] },
};

export default function App() {
  // --- State ---
  const [points, setPoints] = useState(0);
  const [completedSections, setCompletedSections] = useState<SectionId[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<SectionId>(SectionId.Intro);
  const [activeTab, setActiveTab] = useState<TaskType>(TaskType.Theory);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [experienceLevel, setExperienceLevel] = useState<string | null>(null);
  
  // Practice specific
  const [userCode, setUserCode] = useState("# Мұнда кодты жазыңыз...\nprint('Hello Python!')");
  const [compilerOutput, setCompilerOutput] = useState("");
  const [isCompiling, setIsCompiling] = useState(false);

  // Test specific
  const [testDifficulty, setTestDifficulty] = useState<Difficulty | null>(null);
  const [testStatus, setTestStatus] = useState<'idle' | 'selecting' | 'running' | 'finished'>('idle');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testScore, setTestScore] = useState(0);
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Effects ---
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0) {
      handleStartSession();
    }
  }, []);

  // --- Helpers ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const currentSection = SECTIONS.find(s => s.id === activeSectionId)!;
  const isSectionUnlocked = (sectionId: SectionId) => {
    const index = SECTIONS.findIndex(s => s.id === sectionId);
    if (index === 0) return true;
    return completedSections.includes(SECTIONS[index - 1].id);
  };

  const addMessage = (role: "user" | "model", content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const updatePoints = (amount: number) => {
    setPoints(prev => prev + amount);
  };

  const handleStartSession = () => {
    const greeting = "Сәлем! Мен PyLearn AI — сенің Python бойынша жеке репетиторыңмын. Бастамас бұрын, Python-ды қаншалықты білетініңді айта кетші:\n\n" +
      "1. Жаңадан бастаушы (Beginner)\n" +
      "2. Аздап білемін (Some experience)\n" +
      "3. Қайталағым келеді (Review)\n\n" +
      "Қазір сен **Кіріспе** бөлімінің **Теория** қойындысындасың.";
    
    addMessage("model", greeting);
  };

  const runCode = () => {
    setIsCompiling(true);
    setCompilerOutput("Код орындалуда...");
    
    setTimeout(() => {
      const prints = userCode.match(/print\((['"])(.*?)\1\)/g);
      if (prints) {
        const outputs = prints.map(p => p.replace(/print\((['"])(.*?)\1\)/, '$2'));
        setCompilerOutput(outputs.join('\n'));
      } else {
        setCompilerOutput("Process finished with exit code 0");
      }
      setIsCompiling(false);
      
      if (activeTab === TaskType.Practice) {
        handleSendMessage(`[COMPILER OUTPUT]\n${compilerOutput || "No output"}\n\n[USER CODE]\n${userCode}`);
      }
    }, 1000);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    if (!text.startsWith("[COMPILER OUTPUT]")) {
      addMessage("user", text);
    }
    
    setInputValue("");
    setIsTyping(true);

    if (!experienceLevel && !text.startsWith("[COMPILER")) {
      let level = "";
      if (text.toLowerCase().includes("1") || text.toLowerCase().includes("бастаушы") || text.toLowerCase().includes("beginner")) level = "beginner";
      else if (text.toLowerCase().includes("2") || text.toLowerCase().includes("аздап") || text.toLowerCase().includes("some")) level = "some";
      else if (text.toLowerCase().includes("3") || text.toLowerCase().includes("қайталағым") || text.toLowerCase().includes("review")) level = "review";

      if (level) {
        setExperienceLevel(level);
        const response = `Керемет! Саған "${currentSection.name}" бөлімінен бастауды ұсынамын. Теориямен танысып болған соң, Практикаға өтуді ұмытпа!\n\n[Очко: +0 | Жалпы: 0]`;
        setTimeout(() => {
          addMessage("model", response);
          setIsTyping(false);
        }, 1000);
        return;
      }
    }

    try {
      const modePrompt = activeTab === TaskType.Theory 
        ? "ROLE 1 — THEORY ASSISTANT. Answer only theory questions. Award +10 points if they say they understood." 
        : activeTab === TaskType.Practice
        ? "ROLE 2 — PRACTICE ASSISTANT. Help with code. Evaluate the [COMPILER OUTPUT] if provided. Give hints. Award +20 on success."
        : "ROLE 3 — LEVEL TEST. 5 questions. Chat is limited to test answers. Award +50 if passed (>=4/5), +10 if failed, +70 if 5/5.";

      const systemInstruction = `
        You are PyLearn AI — a Python tutoring assistant.
        Current Mode: ${modePrompt}
        Current Section: ${currentSection.name}
        Current Points: ${points}
        
        STRICT RULES:
        - Language: Kazakh (default), switch to Russian if user does.
        - Code/Keywords: English.
        - Never give full solution in Practice unless 3 fails.
        - Format: [Очко: +XX | Жалпы: XXXX] at end of each response.
      `;

      const chat = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: "user", parts: [{ text: `System context: ${systemInstruction}\n\nUser Message: ${text}` }] }
        ],
      });

      const response = await chat;
      let respText = response.text || "Қате орын алды.";

      const match = respText.match(/Очко: \+(\d+)/);
      if (match) {
        updatePoints(parseInt(match[1]));
      }

      if (respText.includes("Келесі бөлім ашылды") || respText.includes("ӨТТІ!")) {
        setCompletedSections(prev => [...new Set([...prev, activeSectionId])]);
      }

      addMessage("model", respText);
    } catch (error) {
      console.error(error);
      addMessage("model", "Сервермен байланыс үзілді. Қайталап көріңіз.");
    } finally {
      setIsTyping(false);
    }
  };

  const changeTab = (tab: TaskType) => {
    setActiveTab(tab);
    setTestStatus('idle'); // Reset test status when changing tabs
    if (tab === TaskType.Theory) {
       addMessage("model", `Сен **${currentSection.name}** бөлімінің **Теория** бөліміне ауыстың. Сұрақтарың болса қоя бер!`);
       updatePoints(10);
    } else if (tab === TaskType.Practice) {
       addMessage("model", `Сен **Практика** бөліміне ауыстың. Сол жағыңдағы код редакторын қолданып, тапсырманы орында!`);
    } else if (tab === TaskType.LevelTest) {
       addMessage("model", `Сен **Тест** бөліміне келдің. Қызықты сынақ күтіп тұр!`);
    }
  };

  // --- Test Logic ---
  const startTestSelection = () => {
    setTestStatus('selecting');
  };

  const startTest = (diff: Difficulty) => {
    const questions = SAMPLE_QUESTIONS[activeSectionId]?.[diff] || [];
    if (questions.length === 0) {
      addMessage("model", "Кешіріңіз, бұл қиындық деңгейі үшін сұрақтар әлі дайын емес.");
      return;
    }
    setTestDifficulty(diff);
    setTestQuestions(questions);
    setTestStatus('running');
    setCurrentQuestionIndex(0);
    setTestScore(0);
    setSelectedOption(null);
    setShowExplanation(false);
  };

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    const isCorrect = index === testQuestions[currentQuestionIndex].correctAnswer;
    if (isCorrect) setTestScore(prev => prev + 1);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < testQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finishTest();
    }
  };

  const finishTest = () => {
    setTestStatus('finished');
    const passed = testScore >= 4;
    let earnedPoints = passed ? 50 : 10;
    if (testScore === 5) earnedPoints = 70;
    
    updatePoints(earnedPoints);
    if (passed) {
      setCompletedSections(prev => [...new Set([...prev, activeSectionId])]);
    }
    
    const resultMsg = passed 
      ? `Керемет! Сен тесттен өттің (${testScore}/5). +${earnedPoints} очко қосылды! Келесі бөлім ашылды.` 
      : `Мейлі, талпыныс жақсы (${testScore}/5). +${earnedPoints} очко қосылды. Теорияны қайта қарап шығуды ұсынамын.`;
    
    addMessage("model", resultMsg);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar - Navigation */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-white border-r border-slate-200 flex flex-col z-30"
      >
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-200">
            <GraduationCap size={24} />
          </div>
          <span className="font-extrabold text-xl tracking-tighter text-primary-950 overflow-hidden whitespace-nowrap">PYLEARN AI</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 px-2">Оқу жоспары</div>
          {SECTIONS.map((section) => {
            const unlocked = isSectionUnlocked(section.id);
            const active = activeSectionId === section.id;
            const completed = completedSections.includes(section.id);

            return (
              <button
                key={section.id}
                disabled={!unlocked}
                onClick={() => setActiveSectionId(section.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group relative ${
                  active
                    ? "bg-primary-600 text-white shadow-md shadow-primary-100"
                    : unlocked 
                      ? "text-slate-600 hover:bg-slate-50 hover:text-primary-600"
                      : "text-slate-300 cursor-not-allowed"
                }`}
              >
                <div className={`p-1.5 rounded-lg transition-colors ${
                  active ? "bg-white/20" : "bg-slate-100 group-hover:bg-primary-50"
                }`}>
                  {!unlocked ? <Lock size={16} /> : completed ? <CheckCircle size={16} /> : <BookOpen size={16} />}
                </div>
                <span className="text-sm font-semibold truncate">{section.name}</span>
                {active && <motion.div layoutId="active-indicator" className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-900 rounded-2xl p-4 text-white shadow-xl">
             <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Сенің жетістігің</span>
                <Trophy size={14} className="text-yellow-400" />
             </div>
             <div className="flex items-end gap-2">
                <span className="text-3xl font-black leading-none">{points}</span>
                <span className="text-xs font-bold text-slate-400 mb-0.5">ОЧКО</span>
             </div>
             <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(completedSections.length / 8) * 100}%` }}
                  className="h-full bg-primary-500 rounded-full" 
                />
             </div>
             <div className="mt-2 text-[10px] font-bold text-slate-500 text-right">
                {completedSections.length}/8 БӨЛІМ АЯҚТАЛДЫ
             </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Top Navigation / Tabs */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2" />
            <h2 className="font-bold text-slate-800 text-sm hidden md:block">
              {currentSection.name}
            </h2>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            {[
              { id: TaskType.Theory, label: "Теория", icon: BookOpen },
              { id: TaskType.Practice, label: "Практика", icon: Code },
              { id: TaskType.LevelTest, label: "Тест", icon: Trophy },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => changeTab(tab.id as TaskType)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-primary-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
             <div className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-[10px] font-bold border border-yellow-200">
                PREMIUM
             </div>
          </div>
        </header>

        {/* Content & Chat Split */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Theory Content OR Practice Compiler */}
          <section className={`flex-1 border-r border-slate-200 bg-white overflow-hidden flex flex-col transition-all duration-500 ${
            activeTab === TaskType.Theory ? "flex-[1.2]" : "flex-[1.5]"
          }`}>
            {activeTab === TaskType.Theory && (
              <div className="flex-1 overflow-y-auto p-8 prose prose-slate max-w-none">
                 <div className="flex items-center gap-2 text-primary-600 mb-6">
                    <BookOpen size={20} />
                    <span className="text-xs font-black uppercase tracking-widest">Теориялық материал</span>
                 </div>
                 <h1 className="text-3xl font-black text-slate-900 mb-6 italic">{currentSection.name} негіздері</h1>
                 <div className="bg-primary-50 border-l-4 border-primary-500 p-4 mb-8 rounded-r-xl">
                    <p className="text-sm text-primary-900 font-medium leading-relaxed m-0 italic">
                      "Python — бағдарламалауды үйренуге ең қолайлы тіл. Оның синтаксисі қарапайым әрі түсінікті."
                    </p>
                 </div>
                 <div className="space-y-6 text-slate-600 leading-relaxed font-medium">
                    <p>Бұл бөлімде біз Python-ның негізгі ұғымдарымен танысамыз. Оқуды бастау үшін оң жақтағы чат репетиторымен сөйлесіңіз. Ол сізге тақырыпты түсіндіріп, сұрақтарыңызға жауап береді.</p>
                    <div className="p-6 bg-slate-900 rounded-2xl overflow-hidden relative group">
                       <Terminal size={100} className="absolute -bottom-4 -right-4 text-white/5 group-hover:scale-110 transition-transform" />
                       <code className="text-primary-300 font-mono text-sm">
                          # Мысалы:<br />
                          print("Python-ға қош келдің!")
                       </code>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === TaskType.Practice && (
              <div className="flex-1 flex flex-col bg-slate-900">
                <div className="flex items-center justify-between px-6 py-3 bg-slate-800 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-primary-400" />
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">PyCompiler v1.0</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setUserCode("# Кодты тазалау...\n")}
                      className="p-1.5 text-slate-400 hover:text-white transition-colors"
                    >
                      <History size={16} />
                    </button>
                    <button 
                      onClick={runCode}
                      disabled={isCompiling}
                      className="flex items-center gap-2 bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-primary-500 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isCompiling ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Play size={14} />}
                      RUN CODE
                    </button>
                  </div>
                </div>
                <div className="flex-1 relative font-mono text-sm">
                   <textarea
                     value={userCode}
                     onChange={(e) => setUserCode(e.target.value)}
                     className="w-full h-full bg-transparent text-slate-300 p-6 focus:outline-none resize-none spellcheck-false"
                     spellCheck={false}
                   />
                </div>
                <div className="h-40 bg-black/40 border-t border-slate-800 p-4 font-mono text-xs">
                   <div className="text-slate-500 mb-2 flex items-center gap-2">
                      <ChevronRight size={12} />
                      <span>CONSOLE OUTPUT</span>
                   </div>
                   <div className={`${compilerOutput.includes('Error') ? 'text-red-400' : 'text-emerald-400'}`}>
                      {compilerOutput || "Ready to execute..."}
                   </div>
                </div>
              </div>
            )}

            {activeTab === TaskType.LevelTest && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center overflow-y-auto">
                {testStatus === 'idle' && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center text-yellow-500 mx-auto mb-8 border-2 border-yellow-200 border-dashed animate-bounce-subtle shadow-inner">
                      <Trophy size={48} />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-4 italic">Деңгейлік сынақ</h2>
                    <p className="max-w-md text-slate-500 mb-8 font-medium mx-auto">
                      Сен осы бөлім бойынша біліміңді тексеруге дайынсың ба? 5 сұраққа дұрыс жауап беріп, келесі бөлімге жолдама ал!
                    </p>
                    <div className="grid grid-cols-2 gap-4 w-full max-w-sm mx-auto mb-8">
                       <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Сұрақтар саны</div>
                          <div className="font-black text-slate-800">5 СҰРАҚ</div>
                       </div>
                       <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Өту балы</div>
                          <div className="font-black text-slate-800">4/5</div>
                       </div>
                    </div>
                    <button 
                      onClick={startTestSelection}
                      className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black italic tracking-widest hover:scale-105 transition-transform active:scale-95 shadow-xl shadow-slate-200"
                    >
                      ТЕСТТІ БАСТАУ
                    </button>
                  </motion.div>
                )}

                {testStatus === 'selecting' && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-lg">
                    <h2 className="text-2xl font-black text-slate-900 mb-2 italic">Қиындық деңгейін таңдаңыз</h2>
                    <p className="text-slate-500 mb-8 font-medium">Сұрақтар деңгейіне қарай очко саны өзгеруі мүмкін.</p>
                    <div className="space-y-4">
                      {[
                        { id: Difficulty.Easy, label: 'Жеңіл', desc: 'Бастаушылар үшін негізгі сұрақтар', color: 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300' },
                        { id: Difficulty.Medium, label: 'Орташа', desc: 'Теорияны жақсы меңгергендерге', color: 'bg-primary-50 text-primary-700 border-primary-100 hover:border-primary-300' },
                        { id: Difficulty.Hard, label: 'Қиын', desc: 'Python мамандарына арналған сынақ', color: 'bg-rose-50 text-rose-700 border-rose-100 hover:border-rose-300' },
                      ].map((diff) => (
                        <button
                          key={diff.id}
                          onClick={() => startTest(diff.id as Difficulty)}
                          className={`w-full p-6 border rounded-2xl text-left transition-all hover:shadow-lg flex items-center justify-between ${diff.color}`}
                        >
                          <div>
                            <div className="font-black text-lg italic">{diff.label}</div>
                            <div className="text-xs opacity-70 font-bold">{diff.desc}</div>
                          </div>
                          <ChevronRight size={24} className="opacity-40" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {testStatus === 'running' && testQuestions.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl">
                    <div className="flex items-center justify-between mb-8">
                       <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Сұрақ {currentQuestionIndex + 1} / {testQuestions.length}</span>
                       <div className="h-2 flex-1 bg-slate-100 rounded-full mx-4 relative overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentQuestionIndex + 1) / testQuestions.length) * 100}%` }}
                            className="absolute inset-y-0 left-0 bg-primary-500 rounded-full"
                          />
                       </div>
                       <span className="text-xs font-black text-primary-600 uppercase tracking-widest">Дұрыс: {testScore}</span>
                    </div>

                    <h3 className="text-2xl font-black text-slate-800 mb-8 leading-tight italic">
                       {testQuestions[currentQuestionIndex].text}
                    </h3>

                    <div className="grid grid-cols-1 gap-3 mb-8">
                       {testQuestions[currentQuestionIndex].options.map((option, idx) => {
                         const isSelected = selectedOption === idx;
                         const isCorrect = testQuestions[currentQuestionIndex].correctAnswer === idx;
                         let btnClass = "bg-white border-slate-200 text-slate-700 hover:border-primary-300 hover:bg-primary-50";
                         
                         if (selectedOption !== null) {
                           if (isCorrect) btnClass = "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-emerald-100 shadow-lg";
                           else if (isSelected) btnClass = "bg-rose-50 border-rose-500 text-rose-700";
                           else btnClass = "bg-white border-slate-100 text-slate-300 opacity-50";
                         }

                         return (
                           <button
                             key={idx}
                             disabled={selectedOption !== null}
                             onClick={() => handleOptionSelect(idx)}
                             className={`w-full p-5 border-2 rounded-2xl text-left font-bold transition-all relative ${btnClass}`}
                           >
                             <div className="flex items-center gap-4">
                               <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border-2 ${
                                 isSelected ? "border-current" : "border-slate-100"
                               }`}>
                                 {String.fromCharCode(65 + idx)}
                               </div>
                               <span>{option}</span>
                             </div>
                             {selectedOption !== null && isCorrect && <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500" size={24} />}
                             {selectedOption !== null && isSelected && !isCorrect && <X className="absolute right-4 top-1/2 -translate-y-1/2 text-rose-500" size={24} />}
                           </button>
                         );
                       })}
                    </div>

                    <AnimatePresence>
                      {showExplanation && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8 text-left"
                        >
                          <div className="flex items-center gap-2 mb-2">
                             <Sparkles size={16} className="text-primary-500" />
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Түсіндірме</span>
                          </div>
                          <p className="text-sm font-medium text-slate-600 leading-relaxed italic">
                            {testQuestions[currentQuestionIndex].explanation}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {selectedOption !== null && (
                      <button
                        onClick={nextQuestion}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black italic tracking-widest hover:bg-primary-600 transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200"
                      >
                        {currentQuestionIndex < testQuestions.length - 1 ? "КЕЛЕСІ СҰРАҚ" : "НӘТИЖЕНІ КӨРУ"}
                        <ChevronRight size={20} />
                      </button>
                    )}
                  </motion.div>
                )}

                {testStatus === 'finished' && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border-2 border-dashed ${
                      testScore >= 4 ? "bg-emerald-50 text-emerald-500 border-emerald-200" : "bg-rose-50 text-rose-500 border-rose-200"
                    }`}>
                      {testScore >= 4 ? <CheckCircle size={48} /> : <X size={48} />}
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 mb-2 italic">
                      {testScore >= 4 ? "ҚҰТТЫҚТАЙМЫЗ!" : "ӨКІНІШТІ..."}
                    </h2>
                    <p className="text-lg font-bold text-slate-500 mb-8 italic">
                      Сен {testScore} / {testQuestions.length} балл жинадың. 
                    </p>
                    <div className="flex flex-col gap-4 max-w-xs mx-auto">
                      <button 
                        onClick={() => startTest(testDifficulty!)}
                        className="px-8 py-4 border-2 border-slate-900 rounded-2xl font-black italic tracking-widest hover:bg-slate-900 hover:text-white transition-all"
                      >
                        ҚАЙТА ТАПСЫРУ
                      </button>
                      <button 
                        onClick={() => changeTab(TaskType.Theory)}
                        className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black italic tracking-widest hover:scale-105 transition-all shadow-xl shadow-slate-200"
                      >
                        ТЕОРИЯҒА ОРАЛУ
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </section>

          {/* Right Panel: Chat Tutoring */}
          <section className="flex-1 bg-slate-50 flex flex-col min-w-0">
             {/* Chat Header */}
             <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                   <div className="relative">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700">
                         <GraduationCap size={20} />
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
                   </div>
                   <div>
                      <h3 className="text-sm font-black text-slate-900 leading-none">PyLearn AI</h3>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Сенің репетиторың</span>
                   </div>
                </div>
                <div className="flex gap-2">
                   <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors">
                      <Sparkles size={16} />
                   </div>
                </div>
             </div>

             {/* Messages Container */}
             <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                <AnimatePresence initial={false}>
                   {messages.map((msg, i) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                         <div className={`group relative max-w-[85%] md:max-w-[80%] rounded-2xl p-4 md:p-5 shadow-sm ${
                           msg.role === "user"
                             ? "bg-slate-900 text-white rounded-tr-none shadow-slate-200"
                             : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-slate-100"
                         }`}>
                           <div className="markdown-body">
                             <ReactMarkdown remarkPlugins={[remarkGfm]}>
                               {msg.content}
                             </ReactMarkdown>
                           </div>
                           <div className={`absolute bottom-0 ${msg.role === "user" ? "right-full mr-2" : "left-full ml-2"} opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-[10px] font-medium text-slate-400 py-2`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </div>
                         </div>
                      </motion.div>
                   ))}
                </AnimatePresence>
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-200 flex gap-1.5 items-center">
                       <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                       <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                       <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce"></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
             </div>

             {/* Input Area */}
             <div className="p-4 bg-white border-t border-slate-200 relative">
                {activeTab === TaskType.LevelTest && messages.length > 5 && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex items-center justify-center z-10">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Lock size={12} /> Тест кезінде чат шектелген
                     </p>
                  </div>
                )}
                <div className="max-w-4xl mx-auto flex gap-2">
                   <div className="relative flex-1 group">
                      <input
                        type="text"
                        placeholder={activeTab === TaskType.Practice ? "Код бойынша сұрақ қой..." : "Сұрақ қой..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
                        className="w-full pl-4 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white transition-all text-sm font-medium placeholder:text-slate-400"
                      />
                      <button 
                        onClick={() => handleSendMessage(inputValue)}
                        disabled={!inputValue.trim() || isTyping}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-slate-900 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 disabled:grayscale transition-all active:scale-95 shadow-md shadow-slate-200 group-focus-within:bg-primary-600"
                      >
                         <Send size={18} />
                      </button>
                   </div>
                </div>
             </div>
          </section>
        </div>
      </main>
    </div>
  );
}
