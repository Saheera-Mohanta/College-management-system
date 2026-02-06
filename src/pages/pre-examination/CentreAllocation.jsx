import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const CentreAllocation = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [centreName, setCentreName] = useState("");

  const [course, setCourse] = useState("BTech");
  const [branch, setBranch] = useState("CSE");
  const [semester, setSemester] = useState("Sem-1");
  const [exam, setExam] = useState("Mid Semester");

  useEffect(() => {
    const forms = JSON.parse(localStorage.getItem("examForms")) || [];
    const filtered = forms.filter(
      (s) =>
        s.course === course &&
        s.branch === branch &&
        s.semester === "1"
    );
    setStudents(filtered);
  }, [course, branch, semester]);

  const toggleStudent = (appId) => {
    setSelectedStudents((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId]
    );
  };

  const saveAllocation = () => {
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

    localStorage.setItem(
      "centreAllocations",
      JSON.stringify(allocations)
    );

    alert("Centre allocated successfully!");
    setSelectedStudents([]);
  };

  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header bg-primary text-white fw-bold">
          Centre Allocation
        </div>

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
                <option>BTech</option>
                <option>MBA</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="fw-bold">Branch</label>
              <select
                className="form-select"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              >
                <option>CSE</option>
                <option>EE</option>
                <option>ME</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="fw-bold">Semester</label>
              <select
                className="form-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option>Sem-1</option>
                <option>Sem-2</option>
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

          {/* STUDENT TABLE */}
          <table className="table table-bordered">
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
              {students.map((s) => (
                <tr key={s.appId}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(s.appId)}
                      onChange={() => toggleStudent(s.appId)}
                    />
                  </td>
                  <td>{s.appId}</td>
                  <td>{s.name}</td>
                  <td>{s.course}</td>
                  <td>{s.branch}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            className="btn btn-success"
            onClick={saveAllocation}
          >
            Save Centre Allocation
          </button>
        </div>
      </div>
    </div>
  );
};

export default CentreAllocation;
