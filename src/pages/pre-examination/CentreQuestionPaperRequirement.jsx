import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { message } from "antd";

const CentreQuestionPaperRequirement = () => {
  const navigate = useNavigate();

  // ---------------- STATES ----------------
  const [courses, setCourses] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [savedRequirements, setSavedRequirements] = useState([]);
  // const [timetabl, setTimetable] = useState([]);

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedPaperId, setSelectedPaperId] = useState("");

  const [centres, setCentres] = useState([{ centreName: "", quantity: "" }]);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [searchText, setSearchText] = useState("");
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");

  useEffect(() => {
    if (!selectedCourse || !selectedBranch) {
      setBatches([]);
      setSelectedBatch("");
      return;
    }

    const examControls = JSON.parse(localStorage.getItem("examControls")) || [];

    const matchedBatches = examControls.filter(
      (e) => e.course === selectedCourse && e.branch === selectedBranch,
    );

    setBatches(matchedBatches);
    setSelectedBatch("");
  }, [selectedCourse, selectedBranch]);

  // ---------------- EFFECTS ----------------
  useEffect(() => {
    const storedCourses = JSON.parse(localStorage.getItem("courses")) || [];
    setCourses(storedCourses);

    const storedPapers =
      JSON.parse(localStorage.getItem("questionPapers")) || [];
    setQuestionPapers(storedPapers);

    const storedRequirements =
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || [];
    setSavedRequirements(storedRequirements);

    // const storedTimetable = JSON.parse(localStorage.getItem("timetable")) || [];
    // setTimetable(storedTimetable);
  }, []);

  // ---------------- FILTERS ----------------
  const branches = selectedCourse
    ? courses
        .filter((c) => c.courseName === selectedCourse)
        .map((c) => c.branch)
    : [];

  const semesters =
    selectedCourse && selectedBranch
      ? Object.keys(
          courses.find(
            (c) =>
              c.courseName === selectedCourse && c.branch === selectedBranch,
          )?.semesters || {},
        )
      : [];

  const subjects =
    selectedCourse && selectedBranch && selectedSemester
      ? courses.find(
          (c) => c.courseName === selectedCourse && c.branch === selectedBranch,
        )?.semesters[selectedSemester] || []
      : [];

  const papersForSelectedSubject =
    selectedCourse && selectedBranch && selectedSemester && selectedSubject
      ? questionPapers.filter(
          (p) =>
            p.course === selectedCourse &&
            p.branch === selectedBranch &&
            p.semester.toLowerCase() ===
              `sem-${selectedSemester}`.toLowerCase() &&
            p.subject === selectedSubject,
        )
      : [];

  // ---------------- AUTO-FETCH CENTRES ----------------
  useEffect(() => {
    if (
      !selectedCourse ||
      !selectedBranch ||
      !selectedSemester ||
      !selectedSubject
    )
      return;

    const storedTimetable = JSON.parse(localStorage.getItem("timetable")) || [];

    const centresFromTimetable = storedTimetable
      .filter(
        (t) =>
          t.course === selectedCourse &&
          t.branch === selectedBranch &&
          t.semester.toString() === selectedSemester.toString() &&
          t.subjectName === selectedSubject &&
          t.examCenter,
      )
      .map((t) => t.examCenter);

    const uniqueCenters = Array.from(new Set(centresFromTimetable)).map(
      (name) => ({
        centreName: name,
        quantity: 0,
      }),
    );

    setCentres(
      uniqueCenters.length > 0
        ? uniqueCenters
        : [{ centreName: "", quantity: 0 }],
    );
  }, [selectedCourse, selectedBranch, selectedSemester, selectedSubject]);

  // ---------------- HANDLERS ----------------
  const handleCentreChange = (index, value) => {
    const updated = [...centres];
    const qty = Number(value);
    updated[index].quantity = qty < 0 ? 0 : qty;
    setCentres(updated);
  };

  const saveRequirement = () => {
    if (
      !selectedCourse ||
      !selectedBranch ||
      !selectedBatch || 
      !selectedSemester ||
      !selectedSubject ||
      !selectedPaperId
    ) {
      message.error(
        "Please select course, branch, semester, subject, and paper.",
      );
      return;
    }

    if (!centres.some((c) => c.quantity > 0)) {
      message.error("Enter quantity for at least one centre.");
      return;
    }

    const paper = papersForSelectedSubject.find(
      (p) => p.title === selectedPaperId,
    );
    if (!paper) {
      message.error("Selected paper not found!");
      return;
    }

    const requirementData = {
      requirementId:
        editingIndex >= 0
          ? savedRequirements[editingIndex].requirementId
          : Date.now().toString(), // unique ID for barcode mapping
      paperId: paper.title,
      paperTitle: paper.title,
      course: selectedCourse,
      branch: selectedBranch,
        batch: selectedBatch,  
      semester: selectedSemester,
      subject: selectedSubject,
      requirements: centres.map((c) => ({
        centreName: c.centreName,
        quantity: c.quantity || 0,
      })),
      status: editingIndex >= 0 ? "Updated" : "New",
    };

    let updatedRequirements = [...savedRequirements];

    if (editingIndex >= 0) {
      updatedRequirements[editingIndex] = requirementData;
      message.success("Requirement updated successfully!");
    } else {
      updatedRequirements.push(requirementData);
      message.success("Requirement saved successfully!");
    }

    setSavedRequirements(updatedRequirements);
    localStorage.setItem(
      "questionPaperRequirements",
      JSON.stringify(updatedRequirements),
    );

    // Reset form
    setSelectedCourse("");
    setSelectedBranch("");
    setSelectedSemester("");
    setSelectedSubject("");
    setSelectedPaperId("");
    setCentres([{ centreName: "", quantity: 0 }]);
    setEditingIndex(-1);
  };

  const editRequirement = (index) => {
    const r = savedRequirements[index];

    setSelectedCourse(r.course);
    setSelectedBranch(r.branch);
    setSelectedBatch(r.batch || "");  
    setSelectedSemester(r.semester.toString());
    setSelectedSubject(r.subject);
    setSelectedPaperId(r.paperTitle);
    setCentres(
      r.requirements.length > 0
        ? r.requirements
        : [{ centreName: "", quantity: 0 }],
    );
    setEditingIndex(index);
  };

  const deleteRequirement = (index) => {
    const updated = savedRequirements.filter((_, i) => i !== index);
    setSavedRequirements(updated);
    localStorage.setItem("questionPaperRequirements", JSON.stringify(updated));
    message.success("Requirement deleted successfully!");
  };

  // ---------------- FILTERED SAVED REQUIREMENTS ----------------
  const filteredRequirements = savedRequirements.filter(
    (r) =>
      r.course.toLowerCase().includes(searchText.toLowerCase()) ||
      r.subject.toLowerCase().includes(searchText.toLowerCase()) ||
      r.paperTitle.toLowerCase().includes(searchText.toLowerCase()),
  );

  // ---------------- TOTAL QUANTITY ----------------
  const totalQuantity = centres.reduce((sum, c) => sum + (c.quantity || 0), 0);

  // ---------------- RENDER ----------------
  return (
    <div className="container mt-4">
      <button
        className="btn btn-secondary mb-3"
        onClick={() => navigate("/admin/question-paper")}
      >
        &larr; Back to Dashboard
      </button>

      <div className="card shadow p-4">
        <h4 className="mb-3">Centre-wise Question Paper Requirement</h4>

        {/* COURSE / BRANCH / SEMESTER / SUBJECT SELECT */}
        <div className="row g-3 mb-3">
          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="">-- Select Course --</option>
              {courses.map((c, i) => (
                <option key={i} value={c.courseName}>
                  {c.courseName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
            >
              <option value="">-- Select Branch --</option>
              {branches.map((b, i) => (
                <option key={i} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedBatch}
              onChange={(e) => {
                setSelectedBatch(e.target.value);
                setSelectedSemester("");
                setSelectedSubject("");
                setSelectedPaperId("");
              }}
            >
              <option value="">-- Select Batch --</option>
              {batches.map((b, i) => (
                <option key={i} value={b.batch}>
                  {b.batch}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
            >
              <option value="">-- Select Semester --</option>
              {semesters.map((s, i) => (
                <option key={i} value={s.toString()}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="">-- Select Subject --</option>
              {subjects.map((s, i) => (
                <option key={i} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SELECT QUESTION PAPER */}
        {selectedSubject && (
          <div className="mb-3">
            <select
              className="form-select"
              value={selectedPaperId}
              onChange={(e) => setSelectedPaperId(e.target.value)}
            >
              <option value="">-- Select Question Paper --</option>
              {papersForSelectedSubject.map((p, i) => (
                <option key={i} value={p.title}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* CENTRES */}
        <h5 className="mt-3">Centres (auto-fetched from timetable)</h5>

        <div className="mb-2">
          <span className="fw-bold ms-3">Total Copies: {totalQuantity}</span>
        </div>

        {centres.map((c, i) => (
          <div className="row g-2 mb-2" key={i}>
            <div className="col-md-8">
              <input className="form-control" value={c.centreName} disabled />
            </div>
            <div className="col-md-4">
              <input
                type="number"
                className="form-control"
                placeholder="Quantity"
                value={c.quantity}
                onChange={(e) => handleCentreChange(i, e.target.value)}
              />
            </div>
          </div>
        ))}

        <button
          className="btn btn-success mb-3"
          style={{ width: "20%" }}
          onClick={saveRequirement}
        >
          {editingIndex >= 0 ? "Update Requirement" : "Save Requirement"}
        </button>

        {/* SEARCH FILTER */}
        <hr />
        <div className="mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search by course, subject, or paper..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* VIEW SAVED REQUIREMENTS */}
        <h5>Saved Requirements</h5>
        {filteredRequirements.length === 0 && (
          <p className="text-muted">No requirements found.</p>
        )}

        {filteredRequirements.length > 0 && (
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead className="table-dark">
                <tr>
                  <th>Course</th>
                  <th>Branch</th>
                  <th>Semester</th>
                  <th>Subject</th>
                  <th>Paper</th>
                  <th>Centres</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequirements.map((r, idx) => (
                  <tr key={r.requirementId}>
                    <td>{r.course}</td>
                    <td>{r.branch}</td>
                    <td>{r.semester}</td>
                    <td>{r.subject}</td>
                    <td>{r.paperTitle}</td>
                    <td>
                      {r.requirements.map((c, i) => (
                        <div key={i}>
                          {c?.centreName || "N/A"} ({c?.quantity || 0})
                        </div>
                      ))}
                    </td>
                    <td>
                      <span
                        className={`badge ${r.status === "New" ? "bg-success" : "bg-warning"}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => editRequirement(idx)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteRequirement(idx)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CentreQuestionPaperRequirement;
