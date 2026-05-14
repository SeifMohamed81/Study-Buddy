import { useState, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const BuddyQuiz = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("input");
  const [inputText, setInputText] = useState("");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileLoading, setFileLoading] = useState(false);

  const fileInputRef = useRef();

  const resetQuiz = () => {
    setStep("input");
    setInputText("");
    setQuestions([]);
    setCurrent(0);
    setSelected(null);
    setAnswers([]);
    setError("");
    setFileName("");
  };

  const extractPdfText = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join(" ");
      fullText += pageText + "\n";
    }
    return fullText;
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileLoading(true);
    setError("");
    setFileName(file.name);
    try {
      if (file.type === "application/pdf") {
        const text = await extractPdfText(file);
        setInputText(text);
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => setInputText(ev.target.result);
        reader.readAsText(file);
      }
    } catch {
      setError("Failed to read the file, please try again");
      setFileName("");
    } finally {
      setFileLoading(false);
    }
  };

  const generateQuiz = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text or upload a file first");
      return;
    }
    setError("");
    setStep("loading");
    try {
      const res = await fetch("http://localhost:5000/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      if (res.status === 429) {
        setError("Too many requests, please wait a moment ⏳");
        setStep("input");
        return;
      }

      const data = await res.json();

      if (data.error || data.message) {
        setError(data.error || data.message);
        setStep("input");
        return;
      }

      if (!data.questions || data.questions.length === 0) {
        setError("No questions generated, please try with more text");
        setStep("input");
        return;
      }

      setQuestions(data.questions);
      setCurrent(0);
      setSelected(null);
      setAnswers([]);
      setStep("quiz");
    } catch (err) {
      setError(`Error: ${err.message}`);
      setStep("input");
    }
  };

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    setAnswers((prev) => [...prev, idx]);
  };

  const handleNext = () => {
    if (current + 1 < questions.length) {
      setCurrent((p) => p + 1);
      setSelected(null);
    } else {
      setStep("result");
    }
  };

  const score = answers.filter((ans, i) => ans === questions[i]?.answer).length;

  const scoreColor =
    score >= questions.length * 0.8
      ? "#10b981"
      : score >= questions.length * 0.5
      ? "#f59e0b"
      : "#ef4444";

  return (
    <>
      <button
        onClick={() => {
          if (!open) resetQuiz();
          setOpen(!open);
        }}
        style={{
          position: "fixed",
          bottom: "1.5rem",
          right: "1.5rem",
          zIndex: 9999,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed, #a855f7)",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.5rem",
          boxShadow: "0 4px 20px rgba(168,85,247,0.5)",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.1)";
          e.currentTarget.style.boxShadow = "0 6px 28px rgba(168,85,247,0.7)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 20px rgba(168,85,247,0.5)";
        }}
        title="BuddyQuiz AI"
      >
        {open ? "✕" : "⚡"}
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "5rem",
            right: "1.5rem",
            zIndex: 9998,
            width: 360,
            maxHeight: "75vh",
            background: "rgba(13, 10, 26, 0.97)",
            border: "1px solid rgba(139,92,246,0.35)",
            borderRadius: 20,
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(168,85,247,0.15)",
            animation: "fadeInUp 0.3s ease",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "1rem 1.25rem",
              background: "linear-gradient(135deg, #4c1d95, #7c3aed)",
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
            }}
          >
            <span style={{ fontSize: "1.25rem" }}>⚡</span>
            <div>
              <div style={{ fontWeight: 700, color: "#fff", fontSize: "0.95rem" }}>
                BuddyQuiz AI
              </div>
              <div style={{ fontSize: "0.72rem", color: "#c4b5fd" }}>
                Powered by Groq • Study Buddy
              </div>
            </div>
            <button
              onClick={resetQuiz}
              style={{
                marginLeft: "auto",
                background: "rgba(255,255,255,0.1)",
                border: "none",
                borderRadius: 8,
                color: "#c4b5fd",
                padding: "0.3rem 0.6rem",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              🔄 New
            </button>
          </div>

          <div style={{ overflowY: "auto", flex: 1, padding: "1.25rem" }}>

            {step === "input" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <p style={{ color: "#c4b5fd", fontSize: "0.85rem", margin: 0 }}>
                  Paste your study material or upload a PDF / text file ⚡
                </p>

                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste your study material here..."
                  rows={6}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    background: "rgba(255,255,255,0.05)",
                    border: "1.5px solid rgba(139,92,246,0.3)",
                    borderRadius: 12,
                    color: "#f3e8ff",
                    fontSize: "0.85rem",
                    resize: "vertical",
                    outline: "none",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#a855f7")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(139,92,246,0.3)")}
                />

                <button
                  onClick={() => fileInputRef.current.click()}
                  disabled={fileLoading}
                  style={{
                    padding: "0.6rem",
                    background: "rgba(139,92,246,0.1)",
                    border: "1.5px dashed rgba(139,92,246,0.4)",
                    borderRadius: 10,
                    color: "#c4b5fd",
                    cursor: fileLoading ? "wait" : "pointer",
                    fontSize: "0.82rem",
                  }}
                >
                  {fileLoading ? "⏳ Reading file..." : fileName ? `📄 ${fileName}` : "📄 Upload PDF or TXT file"}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.pdf"
                  style={{ display: "none" }}
                  onChange={handleFile}
                />

                {error && (
                  <p style={{ color: "#f87171", fontSize: "0.8rem", margin: 0 }}>{error}</p>
                )}

                <button
                  onClick={generateQuiz}
                  disabled={fileLoading}
                  style={{
                    padding: "0.75rem",
                    background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                    border: "none",
                    borderRadius: 12,
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: fileLoading ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 15px rgba(168,85,247,0.4)",
                    opacity: fileLoading ? 0.6 : 1,
                  }}
                >
                  ⚡ Generate Quiz
                </button>
              </div>
            )}

            {step === "loading" && (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    border: "3px solid rgba(139,92,246,0.2)",
                    borderTop: "3px solid #a855f7",
                    borderRadius: "50%",
                    animation: "spin-slow 0.8s linear infinite",
                    margin: "0 auto 1rem",
                  }}
                />
                <p style={{ color: "#c4b5fd", fontSize: "0.875rem" }}>
                  BuddyQuiz is generating your questions... ⚡
                </p>
              </div>
            )}

            {step === "quiz" && questions.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: "#c4b5fd", fontSize: "0.78rem" }}>
                    Question {current + 1} of {questions.length}
                  </span>
                  <span style={{ color: "#7c6f9a", fontSize: "0.75rem" }}>
                    {Math.round((current / questions.length) * 100)}%
                  </span>
                </div>

                <div style={{ height: 4, background: "rgba(139,92,246,0.2)", borderRadius: 4 }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${(current / questions.length) * 100}%`,
                      background: "linear-gradient(90deg, #7c3aed, #a855f7)",
                      borderRadius: 4,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>

                <p style={{ color: "#f3e8ff", fontWeight: 600, fontSize: "0.9rem", lineHeight: 1.6, margin: 0 }}>
                  {questions[current].question}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {questions[current].options.map((opt, idx) => {
                    const isCorrect = idx === questions[current].answer;
                    const isSelected = idx === selected;
                    const revealed = selected !== null;

                    let bg = "rgba(255,255,255,0.04)";
                    let border = "1px solid rgba(139,92,246,0.2)";
                    let color = "#c4b5fd";

                    if (revealed) {
                      if (isCorrect) {
                        bg = "rgba(16,185,129,0.15)";
                        border = "1px solid rgba(16,185,129,0.5)";
                        color = "#6ee7b7";
                      } else if (isSelected) {
                        bg = "rgba(239,68,68,0.15)";
                        border = "1px solid rgba(239,68,68,0.4)";
                        color = "#fca5a5";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelect(idx)}
                        style={{
                          padding: "0.65rem 0.85rem",
                          background: bg,
                          border,
                          borderRadius: 10,
                          color,
                          textAlign: "left",
                          cursor: revealed ? "default" : "pointer",
                          fontSize: "0.83rem",
                          transition: "all 0.2s",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            minWidth: 22,
                            height: 22,
                            borderRadius: "50%",
                            background: "rgba(139,92,246,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                          }}
                        >
                          {["A", "B", "C", "D"][idx]}
                        </span>
                        {opt}
                        {revealed && isCorrect && <span style={{ marginLeft: "auto" }}>✓</span>}
                        {revealed && isSelected && !isCorrect && <span style={{ marginLeft: "auto" }}>✗</span>}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <button
                    onClick={handleNext}
                    style={{
                      padding: "0.7rem",
                      background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                      border: "none",
                      borderRadius: 12,
                      color: "#fff",
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: "0.875rem",
                    }}
                  >
                    {current + 1 < questions.length ? "Next →" : "Show Results 🏆"}
                  </button>
                )}
              </div>
            )}

            {step === "result" && (
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
                  {score === questions.length ? "🏆" : score >= questions.length * 0.5 ? "👍" : "💪"}
                </div>
                <p style={{ color: "#f3e8ff", fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.25rem" }}>
                  Your Score
                </p>
                <p style={{ color: scoreColor, fontSize: "2.5rem", fontWeight: 800, margin: "0.5rem 0" }}>
                  {score}/{questions.length}
                </p>
                <p style={{ color: "#7c6f9a", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
                  {score === questions.length
                    ? "Perfect! You mastered this topic 🌟"
                    : score >= questions.length * 0.8
                    ? "Great job, keep it up!"
                    : score >= questions.length * 0.5
                    ? "Good, but there is room to improve"
                    : "Try reviewing the material again"}
                </p>

                <div style={{ textAlign: "left", marginBottom: "1rem" }}>
                  {questions.map((q, i) => (
                    <div
                      key={i}
                      style={{
                        padding: "0.5rem 0.75rem",
                        marginBottom: "0.4rem",
                        borderRadius: 8,
                        background: answers[i] === q.answer ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                        border: answers[i] === q.answer ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(239,68,68,0.2)",
                        fontSize: "0.78rem",
                        color: answers[i] === q.answer ? "#6ee7b7" : "#fca5a5",
                      }}
                    >
                      {answers[i] === q.answer ? "✓" : "✗"}{" "}
                      {q.question.slice(0, 45)}...
                    </div>
                  ))}
                </div>

                <button
                  onClick={resetQuiz}
                  style={{
                    padding: "0.7rem 1.5rem",
                    background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                    border: "none",
                    borderRadius: 12,
                    color: "#fff",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: "0.875rem",
                  }}
                >
                  ⚡ New Quiz
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default BuddyQuiz;