"use client"
import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Send,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  Award,
  MessageSquare,
  BarChart3,
} from "lucide-react";

// Types
interface ResumeData {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
}

interface Message {
  type: "user" | "ai";
  text: string;
  difficulty?: "easy" | "medium" | "hard";
  timestamp: Date;
  score?: number;
  timeLimit?: number;
}

interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  score: number;
  duration: number;
  questions: number;
  timestamp: Date;
  messages: Message[];
  profile: ResumeData;
}

const AIInterviewAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"interviewee" | "dashboard">("interviewee");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState<string>("");
  const [interviewStarted, setInterviewStarted] = useState<boolean>(false);
  const [interviewComplete, setInterviewComplete] = useState<boolean>(false);
  const [timer, setTimer] = useState<number>(0);
  const [questionTimer, setQuestionTimer] = useState<number>(0);
  const [currentQuestionTimeLimit, setCurrentQuestionTimeLimit] = useState<number>(0);
  const [questionCount, setQuestionCount] = useState<{ easy: number; medium: number; hard: number }>({ easy: 0, medium: 0, hard: 0 });
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [showMissingFieldsModal, setShowMissingFieldsModal] = useState<boolean>(false);
  const [fieldInputs, setFieldInputs] = useState<Partial<ResumeData>>({});
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer effect
  useEffect(() => {
    if (interviewStarted && !interviewComplete) {
      timerRef.current = setInterval(() => setTimer((prev) => prev + 1), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [interviewStarted, interviewComplete]);

  // Question timer effect
  useEffect(() => {
    if (currentQuestionTimeLimit > 0 && !interviewComplete) {
      setQuestionTimer(currentQuestionTimeLimit);
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);

      questionTimerRef.current = setInterval(() => {
        setQuestionTimer((prev) => {
          if (prev <= 1) {
            if (questionTimerRef.current) clearInterval(questionTimerRef.current);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    };
  }, [currentQuestionTimeLimit]);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Generate AI Question
  const generateAIQuestion = (): { question: string; difficulty: string; timeLimit: number } | null => {
    const questions = {
      easy: [
        "What is the virtual DOM in React and why is it useful?",
        "Explain the difference between props and state in React.",
        "What is the purpose of package.json in a Node.js project?",
        "What are React hooks and why were they introduced?",
        "Explain what Express.js is and its role in Node.js applications.",
      ],
      medium: [
        "How would you implement user authentication in a MERN stack application?",
        "Explain the concept of middleware in Express.js and provide a use case.",
        "How do you handle asynchronous operations in React? Compare useEffect with async/await.",
        "What is the difference between SQL and NoSQL databases? When would you use each?",
        "Describe how you would optimize the performance of a React application.",
        "Explain RESTful API design principles and best practices.",
      ],
      hard: [
        "Design a scalable real-time chat application using React and Node.js. Describe your architecture, database choice, and how you'd handle concurrent connections.",
        "How would you implement server-side rendering (SSR) in a React application? What are the trade-offs compared to client-side rendering?",
        "Explain how you would design and implement a microservices architecture for an e-commerce platform. Include considerations for data consistency and inter-service communication.",
        "Describe your approach to implementing a comprehensive error handling and logging system across a full-stack application.",
      ],
    };

    const totalAsked = questionCount.easy + questionCount.medium + questionCount.hard;
    if (totalAsked >= 6) return null;

    let difficulty: "easy" | "medium" | "hard";
    let timeLimit: number;

    if (questionCount.easy < 2) {
      difficulty = "easy";
      timeLimit = 20;
    } else if (questionCount.medium < 2) {
      difficulty = "medium";
      timeLimit = 60;
    } else {
      difficulty = "hard";
      timeLimit = 120;
    }

    const questionList = questions[difficulty];
    const availableQuestions = questionList.filter((q) => {
      return !messages.some(m => m.text === q);
    });

    const question = availableQuestions.length > 0
      ? availableQuestions[Math.floor(Math.random() * availableQuestions.length)]
      : questionList[Math.floor(Math.random() * questionList.length)];

    setQuestionCount((prev) => ({ ...prev, [difficulty]: prev[difficulty] + 1 }));
    return { question, difficulty, timeLimit };
  };

  // Evaluate candidate answer
  const evaluateAnswer = (answer: string, difficulty: "easy" | "medium" | "hard"): number => {
    const wordCount = answer.trim().split(/\s+/).length;

    let baseScore = 0;
    if (difficulty === "easy") {
      if (wordCount < 15) baseScore = Math.floor(Math.random() * 20) + 40;
      else if (wordCount < 30) baseScore = Math.floor(Math.random() * 15) + 65;
      else baseScore = Math.floor(Math.random() * 15) + 75;
    } else if (difficulty === "medium") {
      if (wordCount < 25) baseScore = Math.floor(Math.random() * 20) + 35;
      else if (wordCount < 50) baseScore = Math.floor(Math.random() * 20) + 55;
      else baseScore = Math.floor(Math.random() * 20) + 70;
    } else {
      if (wordCount < 40) baseScore = Math.floor(Math.random() * 25) + 30;
      else if (wordCount < 80) baseScore = Math.floor(Math.random() * 20) + 50;
      else baseScore = Math.floor(Math.random() * 20) + 65;
    }

    return Math.min(100, baseScore);
  };

  // Handle time up
  const handleTimeUp = () => {
    if (interviewComplete) return;

    const autoAnswer = currentMessage.trim() || "(No answer provided - Time's up)";
    handleSendMessage(autoAnswer, true);
  };

  // Resume upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setShowWelcome(false);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload_resume", {
        method: "POST",
        body: formData,
      });

      const textResponse = await response.text();
      console.log("Raw server response:", textResponse);

      let data: any = {};
      try {
        data = JSON.parse(textResponse);
      } catch (err) {
        console.warn("Failed to parse JSON response:", err);
      }

      const extractedData = data.extracted_data || data.resume || {};
      console.log("Extracted resume data:", extractedData);

      const parsedData: ResumeData = {
        name: extractedData.name || "",
        email: extractedData.email || "",
        phone: extractedData.phone || "",
        skills: Array.isArray(extractedData.skills) ? extractedData.skills : [],
        experience: extractedData.experience || "",
      };

      setResumeData(parsedData);
      setFieldInputs(parsedData);

      if (!parsedData.name && !parsedData.email && !parsedData.phone) {
        alert("Resume uploaded but no data was extracted. Please fill in details manually.");
      }
    } catch (error) {
      console.error("Error uploading resume:", error);
      alert("Failed to process resume. Please try again or fill in the details manually.");

      const emptyData: ResumeData = {
        name: "",
        email: "",
        phone: "",
        skills: [],
        experience: "",
      };
      setResumeData(emptyData);
      setFieldInputs(emptyData);
    } finally {
      setIsUploading(false);
    }
  };

  // Start interview
  const startInterview = () => {
    if (!resumeData) return alert("Please upload a resume first!");

    const missing: string[] = [];
    if (!resumeData.email?.trim()) missing.push("email");
    if (!resumeData.phone?.trim()) missing.push("phone");

    if (missing.length > 0) {
      setMissingFields(missing);
      setFieldInputs({});
      setShowMissingFieldsModal(true);
      return;
    }

    proceedWithInterview();
  };

  const proceedWithInterview = () => {
    if (!resumeData) return;

    setInterviewStarted(true);
    setShowWelcome(false);

    const welcomeMsg: Message = {
      type: "ai",
      text: `Welcome ${resumeData.name}! Thank you for applying for the Full Stack (React/Node) Developer position. This interview consists of 6 technical questions: 2 Easy (20s each), 2 Medium (60s each), and 2 Hard (120s each). Each question will have a time limit. Let's begin!`,
      timestamp: new Date(),
    };

    setMessages([welcomeMsg]);

    setTimeout(() => {
      const firstQuestion = generateAIQuestion();
      if (firstQuestion) {
        const questionMsg: Message = {
          type: "ai",
          text: firstQuestion.question,
          difficulty: firstQuestion.difficulty as "easy" | "medium" | "hard",
          timestamp: new Date(),
          timeLimit: firstQuestion.timeLimit,
        };
        setMessages((prev) => [...prev, questionMsg]);
        setCurrentQuestionTimeLimit(firstQuestion.timeLimit);
      }
    }, 1000);
  };

  const handleMissingFieldsSubmit = () => {
    for (const field of missingFields) {
      const value = fieldInputs[field as keyof ResumeData];
      if (!value || (typeof value === "string" && value.trim() === "") || (Array.isArray(value) && value.length === 0)) {
        return alert(`Please enter your ${field}`);
      }
      if (field === "email" && typeof value === "string" && !value.includes("@")) {
        return alert("Please enter a valid email address");
      }
    }

    if (!resumeData) return;

    const updatedData: ResumeData = { ...resumeData };
    missingFields.forEach((field) => {
      const value = fieldInputs[field as keyof ResumeData];
      updatedData[field as keyof ResumeData] = typeof value === "string" ? value.trim() as any : value as any;
    });

    setResumeData(updatedData);
    setShowMissingFieldsModal(false);
    setMissingFields([]);
    setFieldInputs({});

    setTimeout(() => proceedWithInterview(), 100);
  };

  const handleSendMessage = (messageText?: string, isAutoSubmit: boolean = false) => {
    const textToSend = messageText || currentMessage;
    if (!textToSend.trim() && !isAutoSubmit) return;
    if (interviewComplete) return;

    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    setCurrentQuestionTimeLimit(0);

    const userMsg: Message = { type: "user", text: textToSend, timestamp: new Date() };

    const lastAIMessage = messages.filter(m => m.type === "ai" && m.difficulty).slice(-1)[0];
    const difficulty = lastAIMessage?.difficulty || "easy";
    const score = evaluateAnswer(textToSend, difficulty);

    setMessages((prev) => {
      const updated = [...prev];
      if (updated[updated.length - 1]?.type === "ai") {
        updated[updated.length - 1].score = score;
      }
      return [...updated, userMsg];
    });

    setCurrentMessage("");

    setTimeout(() => {
      const nextQuestion = generateAIQuestion();
      if (!nextQuestion && resumeData) {
        const allScores = messages.filter(m => m.score).map(m => m.score as number);
        allScores.push(score);
        const finalScore = Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);

        const easyAvg = allScores.slice(0, 2).reduce((a, b) => a + b, 0) / 2;
        const mediumAvg = allScores.slice(2, 4).reduce((a, b) => a + b, 0) / 2;
        const hardAvg = allScores.slice(4, 6).reduce((a, b) => a + b, 0) / 2;

        const summary = `
**Interview Complete!**

**Candidate:** ${resumeData.name}
**Position:** Full Stack Developer (React/Node.js)
**Overall Score:** ${finalScore}/100

**Performance Breakdown:**
• Easy Questions: ${easyAvg.toFixed(0)}/100
• Medium Questions: ${mediumAvg.toFixed(0)}/100  
• Hard Questions: ${hardAvg.toFixed(0)}/100

**Summary:** ${finalScore >= 80 ? "Excellent performance! Strong understanding of full-stack concepts with detailed technical responses." :
            finalScore >= 65 ? "Good performance. Shows solid foundation in React and Node.js with room for deeper technical knowledge." :
              finalScore >= 50 ? "Average performance. Basic understanding demonstrated but needs improvement in technical depth." :
                "Below average. Significant gaps in full-stack knowledge. Recommend additional training before proceeding."
          }

**Recommendation:** ${finalScore >= 70 ? "Move to next round" : finalScore >= 50 ? "Consider for junior position" : "Not recommended at this time"}

We'll review your responses and contact you within 3-5 business days. Thank you for your time!
        `.trim();

        setMessages((prev) => [
          ...prev,
          { type: "ai", text: summary, timestamp: new Date() },
        ]);
        setInterviewComplete(true);
        if (timerRef.current) clearInterval(timerRef.current);

        const candidateData: Candidate = {
          id: Date.now(),
          name: resumeData.name,
          email: resumeData.email,
          phone: resumeData.phone,
          score: finalScore,
          duration: timer,
          questions: 6,
          timestamp: new Date(),
          messages: [...messages, userMsg],
          profile: resumeData,
        };

        setCandidates((prev) => [...prev, candidateData].sort((a, b) => b.score - a.score));
      } else if (nextQuestion) {
        const questionMsg: Message = {
          type: "ai",
          text: nextQuestion.question,
          difficulty: nextQuestion.difficulty as "easy" | "medium" | "hard",
          timestamp: new Date(),
          timeLimit: nextQuestion.timeLimit,
        };
        setMessages((prev) => [...prev, questionMsg]);
        setCurrentQuestionTimeLimit(nextQuestion.timeLimit);
      }
    }, 1500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const viewCandidateDetails = (candidate: Candidate) => setSelectedCandidate(candidate);


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-4 max-w-7xl">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <MessageSquare className="w-8 h-8" />
              AI Interview Assistant
            </h1>
            <p className="text-blue-100 mt-2">Intelligent automated interview system</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('interviewee')}
              className={`flex-1 py-4 px-6 font-semibold transition-all ${activeTab === 'interviewee'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
            >
              <User className="inline w-5 h-5 mr-2" />
              Interviewee Chat
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 py-4 px-6 font-semibold transition-all ${activeTab === 'dashboard'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
            >
              <BarChart3 className="inline w-5 h-5 mr-2" />
              Interviewer Dashboard
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'interviewee' ? (
              <div className="space-y-6">
                {/* Resume Upload Section */}
                {!interviewStarted && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-dashed border-blue-300 rounded-lg p-8 text-center">
                    <Upload className="w-16 h-16 mx-auto text-blue-500 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Upload Your Resume</h3>
                    <p className="text-gray-600 mb-4">PDF or DOCX format (optional)</p>
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label
                      htmlFor="resume-upload"
                      className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors"
                    >
                      Choose File
                    </label>
                  </div>
                )}

                {/* Candidate Info */}
                {/* Candidate Info */}
                {resumeData && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Candidate Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <User className="inline w-4 h-4 mr-2 text-blue-600" />
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={resumeData.name}
                          onChange={(e) => setResumeData({ ...resumeData, name: e.target.value })}
                          placeholder="Enter your full name"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Mail className="inline w-4 h-4 mr-2 text-blue-600" />
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={resumeData.email}
                          onChange={(e) => setResumeData({ ...resumeData, email: e.target.value })}
                          placeholder="your.email@example.com"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Phone className="inline w-4 h-4 mr-2 text-blue-600" />
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={resumeData.phone}
                          onChange={(e) => setResumeData({ ...resumeData, phone: e.target.value })}
                          placeholder="+1 (555) 123-4567"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <FileText className="inline w-4 h-4 mr-2 text-blue-600" />
                          Years of Experience *
                        </label>
                        <input
                          type="text"
                          value={resumeData.experience}
                          onChange={(e) => setResumeData({ ...resumeData, experience: e.target.value })}
                          placeholder="e.g., 3 years"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {(!resumeData.name || !resumeData.email || !resumeData.phone || !resumeData.experience) && !interviewStarted && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Note:</strong> Please fill in all required fields (*) before starting the interview.
                        </p>
                      </div>
                    )}

                    {!interviewStarted && (
                      <button
                        onClick={startInterview}
                        className="mt-6 w-full bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                      >
                        Start Interview
                      </button>
                    )}
                  </div>
                )}

                {/* Welcome Back Modal */}
                {showWelcome && !interviewStarted && !resumeData && (
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg p-8 text-center">
                    <Award className="w-16 h-16 mx-auto text-purple-600 mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back!</h2>
                    <p className="text-gray-600">Ready to continue or start a new interview session?</p>
                  </div>
                )}

                {/* Interview Timer */}
                {interviewStarted && (
                  <div className="flex justify-between items-center bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold text-gray-700">Time: {formatTime(timer)}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Questions: {questionCount.easy + questionCount.medium + questionCount.hard}/6
                      <span className="ml-4">
                        Easy: {questionCount.easy} | Medium: {questionCount.medium} | Hard: {questionCount.hard}
                      </span>
                    </div>
                  </div>
                )}

                {/* Chat Messages */}
                {interviewStarted && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6 h-96 overflow-y-auto space-y-4">
                    {messages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-2xl rounded-lg p-4 ${msg.type === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-800'
                            }`}
                        >
                          {msg.difficulty && (
                            <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mb-2 ${msg.difficulty === 'easy' ? 'bg-green-200 text-green-800' :
                                msg.difficulty === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                                  'bg-red-200 text-red-800'
                              }`}>
                              {msg.difficulty.toUpperCase()}
                            </span>
                          )}
                          <p>{msg.text}</p>
                          {msg.score && (
                            <div className="mt-2 pt-2 border-t border-gray-300">
                              <span className="text-sm font-semibold">Score: {msg.score}/100</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}

                {/* Message Input */}
                {interviewStarted && !interviewComplete && (
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type your answer here..."
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      Send
                    </button>

                  </div>
                )}

                {/* Missing Fields Modal */}
                {showMissingFieldsModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl">
                      <h3 className="text-2xl font-bold text-gray-800 mb-4">Complete Your Profile</h3>
                      <p className="text-gray-600 mb-6">
                        We need some additional information before starting the interview:
                      </p>

                      <div className="space-y-4">
                        {missingFields.includes('email') && (
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Email Address *
                            </label>
                            <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500">
                              <Mail className="w-5 h-5 text-gray-400" />
                              <input
                                type="email"
                                value={fieldInputs.email || ''}
                                onChange={(e) => setFieldInputs(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="your.email@example.com"
                                className="flex-1 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {missingFields.includes('phone') && (
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Phone Number *
                            </label>
                            <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500">
                              <Phone className="w-5 h-5 text-gray-400" />
                              <input
                                type="tel"
                                value={fieldInputs.phone || ''}
                                onChange={(e) => setFieldInputs(prev => ({ ...prev, phone: e.target.value }))}
                                placeholder="+1 (555) 123-4567"
                                className="flex-1 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={() => setShowMissingFieldsModal(false)}
                          className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleMissingFieldsSubmit}
                          className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                        >
                          Continue
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">Candidate Dashboard</h2>

                {candidates.length === 0 ? (
                  <div className="text-center py-16 text-gray-500">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No candidates interviewed yet</p>
                  </div>
                ) : selectedCandidate ? (
                  <div className="space-y-6">
                    <button
                      onClick={() => setSelectedCandidate(null)}
                      className="text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      ← Back to list
                    </button>

                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800">{selectedCandidate.name}</h3>
                          <p className="text-gray-600">{selectedCandidate.email}</p>
                          <p className="text-gray-600">{selectedCandidate.phone}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-4xl font-bold text-blue-600">{selectedCandidate.score}</div>
                          <div className="text-sm text-gray-600">Final Score</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-blue-50 rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold text-blue-600">{formatTime(selectedCandidate.duration)}</div>
                          <div className="text-sm text-gray-600">Duration</div>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold text-green-600">{selectedCandidate.questions}</div>
                          <div className="text-sm text-gray-600">Questions</div>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold text-purple-600">{selectedCandidate.profile.experience}</div>
                          <div className="text-sm text-gray-600">Experience</div>
                        </div>
                      </div>

                      <h4 className="font-semibold text-gray-800 mb-4">Interview Transcript</h4>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {selectedCandidate.messages.map((msg, idx) => (
                          <div key={idx} className="border-l-4 border-gray-300 pl-4 py-2">
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-semibold text-gray-700">
                                {msg.type === 'user' ? 'Candidate' : 'AI Interviewer'}
                              </span>
                              {msg.difficulty && (
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${msg.difficulty === 'easy' ? 'bg-green-200 text-green-800' :
                                    msg.difficulty === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                                      'bg-red-200 text-red-800'
                                  }`}>
                                  {msg.difficulty.toUpperCase()}
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600">{msg.text}</p>
                            {msg.score && (
                              <div className="mt-2 text-sm font-semibold text-blue-600">
                                Score: {msg.score}/100
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left p-4 font-semibold text-gray-700">Candidate</th>
                          <th className="text-left p-4 font-semibold text-gray-700">Email</th>
                          <th className="text-center p-4 font-semibold text-gray-700">Score</th>
                          <th className="text-center p-4 font-semibold text-gray-700">Duration</th>
                          <th className="text-center p-4 font-semibold text-gray-700">Date</th>
                          <th className="text-center p-4 font-semibold text-gray-700">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {candidates.map((candidate) => (
                          <tr key={candidate.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="p-4 font-medium text-gray-800">{candidate.name}</td>
                            <td className="p-4 text-gray-600">{candidate.email}</td>
                            <td className="p-4 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full font-semibold ${candidate.score >= 80 ? 'bg-green-100 text-green-800' :
                                  candidate.score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                {candidate.score}
                              </span>
                            </td>
                            <td className="p-4 text-center text-gray-600">{formatTime(candidate.duration)}</td>
                            <td className="p-4 text-center text-gray-600">
                              {candidate.timestamp.toLocaleDateString()}
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => viewCandidateDetails(candidate)}
                                className="text-blue-600 hover:text-blue-700 font-semibold"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInterviewAssistant;