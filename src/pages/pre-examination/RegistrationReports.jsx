import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";

import "bootstrap/dist/css/bootstrap.min.css";

/* helper */
// const normalizeSemester = (sem) =>
//   sem ? sem.replace("Sem-", "").trim() : "";

const RegistrationReports = () => {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [examForms, setExamForms] = useState([]);
  const [payments, setPayments] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");

  const [filtered, setFiltered] = useState([]);

  /* LOAD DATA */
  useEffect(() => {
    setApplications(
      JSON.parse(localStorage.getItem("applications")) || []
    );
    setExamForms(
      JSON.parse(localStorage.getItem("examForms")) || []
    );
    setPayments(
      JSON.parse(localStorage.getItem("examFeePayments")) || []
    );
  }, []);

  /* helpers */
  const getSemester = (appId) => {
    const f = examForms.find(e => e.appId === appId);
    return f ? `Sem-${f.semester}` : "";
  };

  const isFeePaid = (appId) =>
    payments.some(p => p.appId === appId && p.status === "PAID");

  /* dropdown values */
  const courses = [...new Set(applications.map(a => a.course))];
  const branches = [...new Set(applications.map(a => a.branch))];
  const semesters = [
    ...new Set(examForms.map(f => `Sem-${f.semester}`)),
  ];

  /* SEARCH */
  const handleSearch = () => {
    const result = applications.filter(a => {
      const sem = getSemester(a.appId);
      return (
        (!course || a.course === course) &&
        (!branch || a.branch === branch) &&
        (!semester || sem === semester)
      );
    });

    setFiltered(result);
  };

  /* PDF */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Registration Report", 14, 15);

    const rows = filtered.map((a, i) => [
      i + 1,
      a.appId,
      a.fullName,
      a.course,
      a.branch,
      getSemester(a.appId),
      isFeePaid(a.appId) ? "PAID" : "UNPAID",
    ]);

    doc.autoTable({
      startY: 20,
      head: [[
        "#",
        "App ID",
        "Student Name",
        "Course",
        "Branch",
        "Semester",
        "Fee Status",
      ]],
      body: rows,
    });

    doc.save("Registration_Report.pdf");
  };

  return (
    <div className="container mt-4">
      {/* HEADER */}
      <div className="card shadow mb-3">
        <div
          className="card-body text-white rounded"
          style={{ background: "linear-gradient(90deg,#1e6cff,#0d47a1)" }}
        >
          <h4>🧾 Registration Reports</h4>
          <button
            className="btn btn-light btn-sm float-end"
            onClick={() => navigate("/admin/reportsdashboard")}
          >
            ⬅ Back
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="row mb-3">
        <div className="col-md-3">
          <select className="form-select" onChange={e => setCourse(e.target.value)}>
            <option value="">All Courses</option>
            {courses.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="col-md-3">
          <select className="form-select" onChange={e => setBranch(e.target.value)}>
            <option value="">All Branches</option>
            {branches.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>

        <div className="col-md-3">
          <select className="form-select" onChange={e => setSemester(e.target.value)}>
            <option value="">All Semesters</option>
            {semesters.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div className="col-md-3">
          <button className="btn btn-primary w-100" onClick={handleSearch}>
            🔍 Search
          </button>
        </div>
      </div>

      {/* TABLE */}
      {filtered.length > 0 && (
        <>
          <div className="text-end mb-2">
            <button className="btn btn-danger" onClick={downloadPDF}>
              ⬇ Download PDF
            </button>
          </div>

          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>App ID</th>
                <th>Name</th>
                <th>Course</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>Fee</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, i) => (
                <tr key={a.appId}>
                  <td>{i + 1}</td>
                  <td>{a.appId}</td>
                  <td>{a.fullName}</td>
                  <td>{a.course}</td>
                  <td>{a.branch}</td>
                  <td>{getSemester(a.appId)}</td>
                  <td>
                    {isFeePaid(a.appId)
                      ? <span className="badge bg-success">PAID</span>
                      : <span className="badge bg-danger">UNPAID</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default RegistrationReports;
