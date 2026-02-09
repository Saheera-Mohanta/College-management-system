import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "bootstrap/dist/css/bootstrap.min.css";

/* helper */
const getSemester = (appId, examForms) => {
  const f = examForms.find(e => e.appId === appId);
  return f ? `Sem-${f.semester}` : "";
};

const CentreReports = () => {
  const navigate = useNavigate();

  const [centres, setCentres] = useState([]);
  const [applications, setApplications] = useState([]);
  const [examForms, setExamForms] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");

  const [filtered, setFiltered] = useState([]);

  /* LOAD DATA */
  useEffect(() => {
    setCentres(
      JSON.parse(localStorage.getItem("seatingArrangements")) || []
    );
    setApplications(
      JSON.parse(localStorage.getItem("applications")) || []
    );
    setExamForms(
      JSON.parse(localStorage.getItem("examForms")) || []
    );
  }, []);

  /* dropdown data */
  const courses = [...new Set(applications.map(a => a.course))];
  const branches = [...new Set(applications.map(a => a.branch))];
  const semesters = [
    ...new Set(examForms.map(f => `Sem-${f.semester}`)),
  ];

  /* helpers */
  const getStudent = (id) =>
    applications.find(a => a.appId === id);

  /* SEARCH */
  const handleSearch = () => {
    const result = centres.map(c => {
      const matched = c.seating.filter(seat => {
        const s = getStudent(seat.studentId);
        if (!s) return false;

        const sem = getSemester(seat.studentId, examForms);

        return (
          (!course || s.course === course) &&
          (!branch || s.branch === branch) &&
          (!semester || sem === semester)
        );
      });

      return {
        ...c,
        usedSeats: matched.length,
        totalSeats: c.seating.length,
        seating: matched,
      };
    }).filter(c => c.usedSeats > 0);

    setFiltered(result);
  };

  /* PDF */
const downloadPDF = () => {
  if (!filtered || filtered.length === 0) {
    alert("No data to export");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // HEADER
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("KCC College", pageWidth / 2, 14, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(
    "Centre-wise Seating Arrangement Report",
    pageWidth / 2,
    22,
    { align: "center" }
  );

  doc.setFontSize(9);
  doc.text(
    `Generated on: ${new Date().toLocaleString()}`,
    pageWidth - 14,
    10,
    { align: "right" }
  );

  doc.line(14, 26, pageWidth - 14, 26);

  // TABLE DATA
  let rows = [];

  filtered.forEach((centre) => {
    centre.seating.forEach((seat) => {
      const s = getStudent(seat.studentId);

      rows.push([
        seat.studentId,
        s?.fullName || "N/A",
        s?.course || "",
        s?.branch || "",
        getSemester(seat.studentId, examForms),
        seat.roomNo,
        seat.benchNo,
        seat.seatNo,
      ]);
    });
  });

  // TABLE
  autoTable(doc, {
    startY: 30,
    head: [[
      "Student ID",
      "Student Name",
      "Course",
      "Branch",
      "Sem",
      "Room",
      "Bench",
      "Seat",
    ]],
    body: rows,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 3,
      halign: "center",
    },
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: 255,
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    margin: { left: 14, right: 14 },
    didDrawPage: () => {
      doc.setFontSize(9);
      doc.text(
        `Page ${doc.internal.getNumberOfPages()}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );
    },
  });

  doc.save("Centre_Seating_Report.pdf");
};


  return (
    <div className="container mt-4">
      {/* HEADER */}
      <div className="card shadow mb-3">
        <div
          className="card-body text-white rounded"
          style={{ background: "linear-gradient(90deg,#1e6cff,#0d47a1)" }}
        >
          <h4>🏫 Centre-wise Reports</h4>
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

      {/* RESULT */}
      {filtered.length > 0 && (
        <>
          <div className="text-end mb-2">
            <button className="btn btn-danger" onClick={downloadPDF}>
              ⬇ Download PDF
            </button>
          </div>

          {filtered.map((c, i) => (
            <div className="card shadow-sm mb-4" key={i}>
              <div className="card-header fw-bold">
                {c.centreName} — Seats Used: {c.usedSeats}/{c.totalSeats}
              </div>

              <div className="card-body">
                <table className="table table-bordered">
                  <thead className="table-dark">
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Room</th>
                      <th>Bench</th>
                      <th>Seat</th>
                      <th>Semester</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.seating.map((seat, idx) => {
                      const s = getStudent(seat.studentId);
                      return (
                        <tr key={idx}>
                          <td>{seat.studentId}</td>
                          <td>{s?.fullName}</td>
                          <td>{seat.roomNo}</td>
                          <td>{seat.benchNo}</td>
                          <td>{seat.seatNo}</td>
                          <td>{getSemester(seat.studentId, examForms)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default CentreReports;
