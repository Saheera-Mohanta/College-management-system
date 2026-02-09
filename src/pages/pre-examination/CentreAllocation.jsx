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

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [exam, setExam] = useState("Mid Semester");
    const [alreadyAllocated, setAlreadyAllocated] = useState(false);

  const navigate = useNavigate();
  const courses = JSON.parse(localStorage.getItem("courses")) || [];

  useEffect(() => {
    setBranch("");
    setSemester("");
    setStudents([]);
    setSelectedStudents([]);
    setCentreName("");
  }, [course]);

useEffect(() => {
  if (!course || !branch || !semester) return;

  const apps = JSON.parse(localStorage.getItem("applications")) || [];
  const examForms = JSON.parse(localStorage.getItem("examForms")) || [];

  const semesterKey = normalizeSemester(semester); // "1"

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
      eligibleAppIds.includes(s.appId)
  );

  setStudents(filtered);
}, [course, branch, semester]);

useEffect(() => {
  if (!course || !branch || !semester) return;

  const allocations =
    JSON.parse(localStorage.getItem("centreAllocations")) || [];

  const exists = allocations.find(
    (a) =>
      a.exam === exam &&
      a.course === course &&
      a.branch === branch &&
      normalizeSemester(a.semester) === normalizeSemester(semester)
  );

  if (exists) {
    setAlreadyAllocated(true);
    setSelectedStudents(exists.students); // previously allocated students tick honge
  } else {
    setAlreadyAllocated(false);
  }
}, [course, branch, semester, exam]);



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

  const toggleStudent = (appId) => {
    setSelectedStudents((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId]
    );
  };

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
    centreName,
    students: selectedStudents,
    createdAt: new Date().toISOString(),
  });

  localStorage.setItem("centreAllocations", JSON.stringify(allocations));
  alert("Centre allocated successfully!");
  setAlreadyAllocated(true);
};


  return (
    <div
      style={{
        minHeight: "100vh",
        // background: "linear-gradient(135deg, #061826, #0b2a3d)",
        padding: "30px",
      }}
    >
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

              <div className="col-md-3">
                <label className="fw-bold">Centre Name</label>
                <input
                  className="form-control"
                  placeholder="Enter Centre Name"
                  value={centreName}
                  onChange={(e) => setCentreName(e.target.value)}
                />
              </div>
            </div>

            {/* TABLE */}
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>Select</th>
                    <th>App ID</th>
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
                      <tr key={s.appId}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedStudents.includes(s.appId)}
                            onChange={() => toggleStudent(s.appId)}
                          />
                        </td>
                        <td>{s.appId}</td>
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
  {alreadyAllocated ? "Already Allocated" : "Save Centre Allocation"}
</button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CentreAllocation;
