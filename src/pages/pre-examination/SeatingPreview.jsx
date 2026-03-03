import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* 🔑 normalize semester */
const normalizeSemester = (sem) => {
  if (!sem) return "";
  return sem.replace("Sem-", "").trim();
};

const SeatingPreview = () => {
  const navigate = useNavigate();

  const [seatingArrangements, setSeatingArrangements] = useState([]);
  const [applications, setApplications] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [batch, setBatch] = useState("");

  const [filteredData, setFilteredData] = useState([]);

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    setSeatingArrangements(
      JSON.parse(localStorage.getItem("seatingArrangements")) || []
    );
    setApplications(
      JSON.parse(localStorage.getItem("applications")) || []
    );
  }, []);

  /* ===== DROPDOWNS ===== */
  const courses = [...new Set(applications.map((a) => a.course))];
  const branches = [...new Set(applications.map((a) => a.branch))];
  const semesters = [
    ...new Set(applications.map((a) => normalizeSemester(a.semester || "1"))),
  ];
  const batches = [
    ...new Set(applications.map((a) => a.batch).filter(Boolean)),
  ];

  /* ===== FIND STUDENT ===== */
  const getStudent = (rollNo) => {
    if (!rollNo) return null;
    return applications.find((a) => a.rollNo === rollNo) || null;
  };

  /* ===== SEARCH ===== */
  const handleSearch = () => {
    const results = seatingArrangements
      .map((centre) => {
        const seats = centre.seating.filter((seat) => {
          if (!seat.studentId) return true;

          const student = getStudent(seat.studentId);
          if (!student) return false;

          return (
            (!course || student.course === course) &&
            (!branch || student.branch === branch) &&
            (!batch || student.batch === batch) &&
            (!semester || normalizeSemester(centre.semester) === semester)
          );
        });

        return { ...centre, seating: seats };
      })
      .filter((c) => c.seating.length > 0);

    setFilteredData(results);
  };

  /* ===== RESET (✅ NEW) ===== */
  const handleReset = () => {
    setCourse("");
    setBranch("");
    setBatch("");
    setSemester("");
    setFilteredData([]);
  };

  /* ===== PDF ===== */
  const downloadPDF = () => {
    if (filteredData.length === 0) {
      alert("No data to export");
      return;
    }

    const doc = new jsPDF("l", "mm", "a4");
    doc.setFontSize(14);
    doc.text("Seating Arrangement", 14, 15);

    const rows = [];

    filteredData.forEach((centre) => {
      centre.seating.forEach((seat) => {
        const student = getStudent(seat.studentId);

        rows.push([
          centre.centreName,
          seat.roomNo,
          seat.benchNo,
          seat.seatNo,
          seat.studentId || "N/A",
          student?.fullName || "N/A",
          student?.course || "N/A",
          student?.branch || "N/A",
          student?.batch || "N/A",
          centre.semester,
        ]);
      });
    });

    autoTable(doc, {
      startY: 22,
      head: [[
        "Centre",
        "Room",
        "Bench",
        "Seat",
        "Roll No",
        "Student Name",
        "Course",
        "Branch",
        "Batch",
        "Semester",
      ]],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [13, 71, 161] },
    });

    doc.save("Seating_Arrangement.pdf");
  };

  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header d-flex justify-content-between align-items-center bg-primary text-white">
          <h5 className="mb-0">Seating Preview</h5>
          <button
            className="btn btn-light btn-sm"
            onClick={() => navigate("/admin/seatingdashboard")}
          >
            ⬅ Back
          </button>
        </div>

        <div className="card-body">
          {/* FILTERS */}
          <div className="row mb-3">
            <div className="col-md-2">
              <select className="form-select" value={course} onChange={(e) => setCourse(e.target.value)}>
                <option value="">All Courses</option>
                {courses.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="col-md-2">
              <select className="form-select" value={branch} onChange={(e) => setBranch(e.target.value)}>
                <option value="">All Branches</option>
                {branches.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>

            <div className="col-md-2">
              <select className="form-select" value={batch} onChange={(e) => setBatch(e.target.value)}>
                <option value="">All Batches</option>
                {batches.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>

            <div className="col-md-2">
              <select className="form-select" value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="">All Semesters</option>
                {semesters.map((s) => (
                  <option key={s} value={s}>Sem-{s}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4 d-flex gap-2">
              <button className="btn btn-primary w-50" onClick={handleSearch}>
                🔍 Search
              </button>
              <button className="btn btn-secondary w-50" onClick={handleReset}>
                🔄 Reset
              </button>
            </div>
          </div>

          {/* RESULT */}
          {filteredData.length > 0 ? (
            <>
              <div className="text-end mb-3">
                <button className="btn btn-danger" onClick={downloadPDF}>
                  ⬇ Download PDF
                </button>
              </div>

              {filteredData.map((centre, i) => (
                <div key={i} className="mb-4">
                  <h6><b>Centre:</b> {centre.centreName}</h6>

                  <table className="table table-bordered">
                    <thead className="table-dark">
                      <tr>
                        <th>Roll No</th>
                        <th>Name</th>
                        <th>Room</th>
                        <th>Bench</th>
                        <th>Seat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {centre.seating.map((seat, j) => {
                        const student = getStudent(seat.studentId);
                        return (
                          <tr key={j}>
                            <td>{seat.studentId || "N/A"}</td>
                            <td>{student?.fullName || "N/A"}</td>
                            <td>{seat.roomNo}</td>
                            <td>{seat.benchNo}</td>
                            <td>{seat.seatNo}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </>
          ) : (
            <div className="alert alert-info">
              Please search to view seating arrangement.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeatingPreview;