import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";

/* 🔑 helper: normalize semester */
const normalizeSemester = (sem) => {
  if (!sem) return "";
  return sem.replace("Sem-", "").trim();
};

const CentreAllocation = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [centreName, setCentreName] = useState("");
  const [batch, setBatch] = useState("");

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [exam] = useState("Mid Semester");
  const [subject, setSubject] = useState("");
  // const [paperBarcodes, setPaperBarcodes] = useState([]);

  const [alreadyAllocated, setAlreadyAllocated] = useState(false);

  const navigate = useNavigate();
  const courses = JSON.parse(localStorage.getItem("courses")) || [];
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isAdmin = currentUser?.role === "admin";

  /* Reset filters on change */
  useEffect(() => {
    setBranch("");
    setSemester("");
    setBatch("");
    setSubject("");
    setStudents([]);
    setSelectedStudents([]);
    // setPaperBarcodes([]);
  }, [course]);

  useEffect(() => {
    setSemester("");
    setBatch("");
    setSubject("");
    setStudents([]);
    setSelectedStudents([]);
    // setPaperBarcodes([]);
  }, [branch]);

  useEffect(() => {
    setBatch("");
    setSubject("");
    setStudents([]);
    setSelectedStudents([]);
    // setPaperBarcodes([]);
  }, [semester]);

  useEffect(() => {
    if (!course || !branch || !semester) return;

    const apps = JSON.parse(localStorage.getItem("applications")) || [];
    const examForms = JSON.parse(localStorage.getItem("examForms")) || [];

    const semesterKey = normalizeSemester(semester);

    const eligibleAppIds = examForms
      .filter(
        (f) =>
          f.course === course &&
          f.branch === branch &&
          String(f.semester) === semesterKey
      )
      .map((f) => f.appId);

    const filtered = apps.filter(
      (s) =>
        s.course === course &&
        s.branch === branch &&
        s.batch === batch &&
        eligibleAppIds.includes(s.appId)
    );

    setStudents(filtered);
  }, [course, branch, semester, batch]);

  /* Auto-fill centre and check allocation */
  useEffect(() => {
    if (!course || !branch || !semester || !batch) return;

    const requirements =
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || [];
    const semKey = normalizeSemester(semester);

    const reqMatch = requirements.find(
      (r) =>
        r.course === course &&
        r.branch === branch &&
        r.batch === batch &&
        String(r.semester) === semKey
    );

    if (reqMatch && reqMatch.requirements?.length > 0) {
      setCentreName(reqMatch.requirements[0].centreName);
    } else {
      setCentreName("");
    }

    const allocations =
      JSON.parse(localStorage.getItem("centreAllocations")) || [];

    const allocMatch = allocations.find(
      (a) =>
        a.course === course &&
        a.branch === branch &&
        a.batch === batch &&
        String(normalizeSemester(a.semester)) === semKey
    );

    setAlreadyAllocated(!!allocMatch);
  }, [course, branch, semester, batch]);

  /* Load barcodes for selected subject */
  useEffect(() => {
    if (!course || !branch || !semester || !subject || !centreName) {
      // setPaperBarcodes([]);
      return;
    }

   

    // setPaperBarcodes(match?.barcodes || []);
  }, [course, branch, semester, subject, centreName]);

  /* COURSE, BRANCH, SEMESTER, BATCH, SUBJECT LISTS */
  const courseList = [...new Set(courses.map((c) => c.courseName))];

  const branches = [
    ...new Set(
      courses.filter((c) => c.courseName === course).map((c) => c.branch)
    ),
  ];

  const semesters = Object.keys(
    courses.find((c) => c.courseName === course && c.branch === branch)
      ?.semesters || {}
  );

  const batches = [
    ...new Set(
      (JSON.parse(localStorage.getItem("applications")) || [])
        .filter((a) => a.course === course && a.branch === branch && a.batch)
        .map((a) => a.batch)
    ),
  ];

  const barcodeData = JSON.parse(localStorage.getItem("barcodeData")) || [];

  const subjects = [
    ...new Set(
      barcodeData
        .filter(
          (d) =>
            d.course === course &&
            d.branch === branch &&
            String(d.semester) === normalizeSemester(semester) &&
            d.dispatched === true
        )
        .map((d) => d.subject)
    ),
  ];

  const toggleStudent = (rollNo) => {
    setSelectedStudents((prev) =>
      prev.includes(rollNo)
        ? prev.filter((id) => id !== rollNo)
        : [...prev, rollNo]
    );
  };

  /* Save Allocation */
  const saveAllocation = () => {
    if (alreadyAllocated) {
      alert("Centre already allocated for this Course / Branch / Semester");
      return;
    }

    if (!centreName || selectedStudents.length === 0) {
      alert("Please select centre and students");
      return;
    }

    const allocations =
      JSON.parse(localStorage.getItem("centreAllocations")) || [];

    allocations.push({
      exam,
      course,
      branch,
      semester,
      batch,
      subject,
      centreName,
      students: selectedStudents,
      createdAt: new Date().toISOString(),
    });

    localStorage.setItem("centreAllocations", JSON.stringify(allocations));
    alert("Centre allocated successfully!");
    setAlreadyAllocated(true);
  };

  return (
    <div style={{ minHeight: "100vh", padding: "30px" }}>
      <div className="container">
        <div className="card shadow-lg border-0">
          {/* HEADER */}
          <div
            className="card-header d-flex justify-content-between align-items-center"
            style={{
              background: "linear-gradient(90deg, #1e6cff, #0d47a1)",
              color: "#fff",
            }}
          >
            <span className="fw-bold fs-5">Centre Allocation</span>
            <button
              className="btn btn-light btn-sm"
              onClick={() => navigate("/admin/seatingdashboard")}
            >
              ⬅ Back
            </button>
          </div>

          {/* BODY */}
          <div className="card-body">
            {/* FILTERS */}
            <div className="row mb-3">
              <div className="col-md-3">
                <label className="fw-bold">Course</label>
                <select
                  className="form-select"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                >
                  <option value="">Select Course</option>
                  {courseList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="fw-bold">Branch</label>
                <select
                  className="form-select"
                  value={branch}
                  disabled={!course}
                  onChange={(e) => setBranch(e.target.value)}
                >
                  <option value="">Select Branch</option>
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="fw-bold">Semester</label>
                <select
                  className="form-select"
                  value={semester}
                  disabled={!branch}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  <option value="">Select Semester</option>
                  {semesters.map((s) => (
                    <option key={s} value={`Sem-${s}`}>
                      Sem-{s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3 ">
                <label className="fw-bold">Subject / Paper</label>
                <select
                  className="form-select"
                  value={subject}
                  disabled={!semester || subjects.length === 0}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option value="">Select Subject</option>
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3 mt-2">
                <label className="fw-bold">Batch</label>
                <select
                  className="form-select"
                  value={batch}
                  disabled={!semester}
                  onChange={(e) => setBatch(e.target.value)}
                >
                  <option value="">Select Batch</option>
                  {batches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3 mt-2">
                <label className="fw-bold">Centre Name</label>
                <input
                  className="form-control"
                  value={centreName}
                  disabled={isAdmin}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Select</th>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Branch</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center">
                        No students found
                      </td>
                    </tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s.rollNo}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedStudents.includes(s.rollNo)}
                            onChange={() => toggleStudent(s.rollNo)}
                          />
                        </td>
                        <td>{s.rollNo}</td>
                        <td>{s.fullName}</td>
                        <td>{s.course}</td>
                        <td>{s.branch}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <button
              className="btn btn-success mt-3"
              onClick={saveAllocation}
              disabled={alreadyAllocated}
            >
              {alreadyAllocated
                ? "Already Allocated"
                : "Save Centre Allocation"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CentreAllocation;