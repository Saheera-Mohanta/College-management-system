import React, { useEffect, useState, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useReactToPrint } from "react-to-print";
import { message } from "antd";
import "./createquestion.css";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { DatePicker } from "antd";

const QuestionPaperCreator = () => {
  const navigate = useNavigate();

  // -------------------- LOCAL STORAGE --------------------
  const storedCourses = JSON.parse(localStorage.getItem("courses")) || [];
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {
    role: "student",
  };

  // -------------------- STATES --------------------
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [paper, setPaper] = useState({
    session: "",
    admissionYear: "",
    exam: "",
    course: "",
    branch: "",
    semester: "",
    subject: "",
    title: "",
    time: "",
    totalMarks: "",
    instructions: "",
    note: "",
    questions: [],
  });

  // ⭐ ADD: course duration (years)
  const courseDurationMap = {
    "B.Tech": 4,
    BCA: 3,
    MCA: 2,
    "B.Sc": 3,
    "M.Sc": 2,
  };

  const [question, setQuestion] = useState({
    text: "",
    type: "Descriptive",
    marks: "",
    options: ["", "", "", ""],
  });

  const [editQuestionIndex, setEditQuestionIndex] = useState(null);
  const [savedPapers, setSavedPapers] = useState([]);
  const [viewPaper, setViewPaper] = useState(null);
  const [editIndex, setEditIndex] = useState(null);

  // ⭐ NEW (Popup control)
  const [showModal, setShowModal] = useState(false);

  const printRef = useRef();

  // -------------------- EFFECTS --------------------
  useEffect(() => {
    setCourses(storedCourses);
    const data = localStorage.getItem("questionPapers");
    if (data) setSavedPapers(JSON.parse(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------- HANDLERS --------------------
  const handleCourseChange = (courseName) => {
    const courseData = storedCourses.find((c) => c.courseName === courseName);
    if (!courseData) return;

    setPaper((prev) => ({
      ...prev,
      course: courseName,
      branch: courseData.branch,
      semester: "",
      subject: "",
      session: generateSession(prev.admissionYear, courseName),
    }));

    setSemesters(Object.keys(courseData.semesters));
    setSubjects([]);
  };

  // ⭐ ADD: generate session automatically
  const generateSession = (admissionYear, courseName) => {
    if (!admissionYear || !courseName) return "";

    const duration = courseDurationMap[courseName];
    if (!duration) return "";

    return `${admissionYear}-${admissionYear + duration}`;
  };

  const handleSemesterChange = (value) => {
    const semNumber = value.replace(/\D/g, "");

    setPaper({ ...paper, semester: value, subject: "" });

    const courseData = storedCourses.find(
      (c) => c.courseName === paper.course && c.branch === paper.branch,
    );

    if (courseData?.semesters?.[semNumber]) {
      setSubjects(courseData.semesters[semNumber]);
    } else {
      setSubjects([]);
      message.warning("No subjects found for this semester");
    }
  };

  const addQuestion = () => {
    if (!question.text || !question.marks) {
      message.warning("Question & marks required");
      return;
    }

    const updatedQuestions = [...paper.questions];

    if (editQuestionIndex !== null) {
      // UPDATE QUESTION
      updatedQuestions[editQuestionIndex] = question;
      setEditQuestionIndex(null);
      message.success("Question updated");
    } else {
      // ADD QUESTION
      updatedQuestions.push(question);
    }

    setPaper({ ...paper, questions: updatedQuestions });

    setQuestion({
      text: "",
      type: "Descriptive",
      marks: "",
      options: ["", "", "", ""],
    });
  };

  // -------------------- HANDLERS --------------------

  const deletePaper = (index) => {
    if (!window.confirm("Are you sure you want to delete this question paper?"))
      return;

    const updated = savedPapers.filter((_, i) => i !== index);
    setSavedPapers(updated);
    localStorage.setItem("questionPapers", JSON.stringify(updated));
    message.success("Question paper deleted successfully");
  };

  const savePaper = () => {
    if (!paper.title || !paper.course || !paper.subject) {
      message.error("Fill all required paper details");
      return;
    }

    const updated = [...savedPapers];

    if (editIndex !== null) updated[editIndex] = paper;
    else updated.push(paper);

    localStorage.setItem("questionPapers", JSON.stringify(updated));
    setSavedPapers(updated);

    setPaper({
      session: "",
      admissionYear: "",
      exam: "",
      course: "",
      branch: "",
      semester: "",
      subject: "",
      title: "",
      time: "",
      totalMarks: "",
      instructions: "",
      note: "",
      questions: [],
    });

    setEditIndex(null);
    message.success("Question paper saved successfully");
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: viewPaper?.title || "Question Paper",
    removeAfterPrint: true,
  });

  // -------------------- UI --------------------
  return (
    <div className="container my-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2
          style={{
            fontSize: "30px",
            fontWeight: "700",
            margin: "0",
            color: "#f1f2f5",
            letterSpacing: "0.5px",
          }}
        >
          Question Paper Management
        </h2>

        <div className="d-flex gap-2">
          {/* BACK BUTTON — ALWAYS VISIBLE */}
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            ← Back
          </button>

          {/* VIEW BUTTON — OPTIONAL */}
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            View Question Papers
          </button>
        </div>
      </div>

      {/* Admin Warning */}
      {currentUser.role !== "admin" && (
        <div className="alert alert-warning">
          Only Admin can create or edit question papers.
        </div>
      )}

      {/* ================= CREATE / EDIT FORM (UNCHANGED) ================= */}
      {currentUser.role === "admin" && !viewPaper && (
        <div className="card p-4 shadow mb-4">
          <h4>Create / Edit Paper</h4>

          <div className="row g-3">
            <div className="col-md-3 col-sm-6">
              <DatePicker
                picker="year"
                style={{ width: "100%" }}
                placeholder="Admission Year"
                value={
                  paper.admissionYear
                    ? dayjs(String(paper.admissionYear), "YYYY")
                    : null
                }
                onChange={(d) => {
                  const year = d ? d.year() : "";
                  setPaper((prev) => ({
                    ...prev,
                    admissionYear: year,
                    session: generateSession(year, prev.course),
                  }));
                }}
              />
            </div>

            <div className="col-md-3 col-sm-6">
              <select
                className="form-select"
                value={paper.exam}
                onChange={(e) => setPaper({ ...paper, exam: e.target.value })}
              >
                <option value="">Select Examination</option>
                <option value="Mid Semester">Mid Semester</option>
                <option value="End Semester">End Semester</option>
                <option value="Supplementary">Supplementary</option>
              </select>
            </div>

            <div className="col-md-3 col-sm-6">
              <input
                className="form-control"
                placeholder="Time (Three Hours)"
                value={paper.time}
                onChange={(e) => setPaper({ ...paper, time: e.target.value })}
              />
            </div>

            <div className="col-md-3 col-sm-6">
              <input
                type="number"
                className="form-control"
                placeholder="Total Marks"
                value={paper.totalMarks}
                onChange={(e) =>
                  setPaper({ ...paper, totalMarks: e.target.value })
                }
              />
            </div>

            <div className="col-md-3 col-sm-6">
              <select
                className="form-select"
                value={paper.course}
                onChange={(e) => handleCourseChange(e.target.value)}
              >
                <option value="">Select Course</option>
                {courses.map((c, i) => (
                  <option key={i} value={c.courseName}>
                    {c.courseName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 col-sm-6">
              <select className="form-select" disabled>
                <option>{paper.branch || "Branch"}</option>
              </select>
            </div>

            <div className="col-md-3 col-sm-6">
              <select
                className="form-select"
                value={paper.semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s} value={`Sem-${s}`}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 col-sm-6">
              <select
                className="form-select"
                value={paper.subject}
                onChange={(e) =>
                  setPaper({ ...paper, subject: e.target.value })
                }
              >
                <option value="">Select Subject</option>
                {subjects.map((s, i) => (
                  <option key={i} value={s.name}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <input
                className="form-control"
                placeholder="Paper Title"
                value={paper.title}
                onChange={(e) => setPaper({ ...paper, title: e.target.value })}
              />
            </div>

            <div className="col-12">
              <textarea
                className="form-control"
                placeholder="Instructions"
                value={paper.instructions}
                onChange={(e) =>
                  setPaper({ ...paper, instructions: e.target.value })
                }
              />
            </div>

            <div className="col-12">
              <textarea
                className="form-control"
                placeholder="Note"
                value={paper.note}
                onChange={(e) => setPaper({ ...paper, note: e.target.value })}
              />
            </div>
          </div>

          <hr />
          <h5>Add Question</h5>

          <textarea
            className="form-control mb-2"
            placeholder="Question text"
            value={question.text}
            onChange={(e) => setQuestion({ ...question, text: e.target.value })}
          />

          <div className="row g-2">
            <div className="col-md-3">
              <select
                className="form-select"
                value={question.type}
                onChange={(e) =>
                  setQuestion({ ...question, type: e.target.value })
                }
              >
                <option>Descriptive</option>
                <option>MCQ</option>
              </select>
            </div>

            <div className="col-md-3">
              <input
                type="number"
                className="form-control"
                placeholder="Marks"
                value={question.marks}
                onChange={(e) =>
                  setQuestion({ ...question, marks: e.target.value })
                }
              />
            </div>

            <div className="col-md-3">
              <button className="btn btn-primary w-100" onClick={addQuestion}>
                {editQuestionIndex !== null
                  ? "Update Question"
                  : "Add Question"}
              </button>
            </div>
          </div>

          <button className="btn btn-success mt-3" onClick={savePaper}>
            Save Paper
          </button>
        </div>
      )}

      {/* ================= VIEW / PRINT (UNCHANGED) ================= */}
      {viewPaper && (
        <div className="exam-wrapper">
          <div className="exam-page" ref={printRef}>
            {/* ===== Top Line ===== */}
            <div className="top-line">
              <span>Roll No. _____________</span>
              <span>Session : {viewPaper.session}</span>
            </div>

            {/* ===== Heading ===== */}
            <div className="exam-header">
              <h4>
                {viewPaper.course} {viewPaper.semester}
              </h4>
              <p>(Common for all Branches)</p>
              <p>Examination – {viewPaper.exam}</p>
              <h5>{viewPaper.subject}</h5>
              <p>Paper : {viewPaper.title}</p>
            </div>

            {/* ===== Meta ===== */}
            <div className="exam-meta">
              <span>Time : {viewPaper.time}</span>
              <span>Maximum Marks : {viewPaper.totalMarks}</span>
            </div>

            {/* ===== Instructions ===== */}
            {viewPaper.instructions && (
              <p className="instruction">{viewPaper.instructions}</p>
            )}

            {/* ===== Note in Points ===== */}
            {viewPaper.note && (
              <>
                <div className="note-title">Note :</div>
                <ul className="note-list">
                  {viewPaper.note
                    .split("\n")
                    .filter((line) => line.trim() !== "")
                    .map((line, index) => (
                      <li key={index}>{line}</li>
                    ))}
                </ul>
              </>
            )}

            <hr />

            {/* ===== Questions ===== */}
            {viewPaper.questions.map((q, i) => (
              <div key={i} className="question-row">
                <div className="question-line">
                  <span className="q-no">{i + 1}.</span>
                  <div className="q-text">
                    <pre>
                      {q.text
                        .split("\n")
                        .map((line, idx) => (idx === 0 ? line : "    " + line))
                        .join("\n")}
                    </pre>
                  </div>
                  <span className="q-marks">[{q.marks}]</span>
                </div>
                {q.type === "MCQ" && (
                  <ol type="a" className="mcq-options">
                    {q.options.map((o, idx) => (
                      <li key={idx}>{o}</li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-3">
            <button className="btn btn-secondary me-2" onClick={handlePrint}>
              Print
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setViewPaper(null)}
            >
              Back to List
            </button>
          </div>
        </div>
      )}

      {/* ================= POPUP MODAL (NEW) ================= */}
      {showModal && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Saved Question Papers</h5>
                  <button
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>

                <div className="modal-body">
                  {savedPapers.length === 0 && (
                    <p className="text-muted">No papers found.</p>
                  )}

                  <ul className="list-group">
                    {savedPapers.map((p, i) => (
                      <li
                        key={i}
                        className="list-group-item d-flex justify-content-between align-items-center"
                      >
                        <strong>
                          {p.title} – {p.course} / {p.subject}
                        </strong>

                        <div>
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => {
                              setViewPaper(p);
                              setShowModal(false);
                            }}
                          >
                            View
                          </button>

                          {currentUser.role === "admin" && (
                            <>
                              <button
                                className="btn btn-sm btn-outline-warning me-2"
                                onClick={() => {
                                  setPaper(p);
                                  setEditIndex(i);
                                  setShowModal(false);
                                }}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => deletePaper(i)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
};

export default QuestionPaperCreator;
