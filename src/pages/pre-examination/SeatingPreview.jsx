import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";

/* 🔑 helper: normalize semester */
// const normalizeSemester = (sem) => {
//   if (!sem) return "";
//   return sem.replace("Sem-", "").trim(); // "Sem-1" → "1"
// };


const SeatingPreview = () => {
  const navigate = useNavigate();

  const [seatingArrangements, setSeatingArrangements] = useState([]);
  const [applications, setApplications] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");

  const [filteredData, setFilteredData] = useState([]);

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    const seating =
      JSON.parse(localStorage.getItem("seatingArrangements")) || [];
    const apps =
      JSON.parse(localStorage.getItem("applications")) || [];

    setSeatingArrangements(seating);
    setApplications(apps);
  }, []);

  /* ===== GET UNIQUE LISTS FOR DROPDOWN ===== */
const courses = [...new Set(applications.map(a => a.course))];
const branches = [...new Set(applications.map(a => a.branch))];
const semesters = [...new Set(applications.map(a => a.semester))];


  /* ===== GET STUDENT DETAILS ===== */
 const getStudent = (appId) => {
  const s = applications.find(a => a.appId === appId);
  if (!s) console.warn("Student missing:", appId);
  return s;
};


  /* ===== SEARCH FUNCTION ===== */
  const handleSearch = () => {
    const results = seatingArrangements
      .map((centreObj) => {
        const filteredStudents = centreObj.seating.filter((seat) => {
          const student = getStudent(seat.studentId);
          if (!student) return false;

          return (
            (!course || student.course === course) &&
            (!branch || student.branch === branch) &&
            (!semester || student.semester === semester)
          );
        });

        return {
          ...centreObj,
          seating: filteredStudents,
        };
      })
      .filter((c) => c.seating.length > 0);

    setFilteredData(results);
  };

  /* ===== PDF DOWNLOAD ===== */
  const downloadPDF = () => {
    if (filteredData.length === 0) return;

    const doc = new jsPDF();
    doc.text("Seating Arrangement", 14, 15);

    let rows = [];

    filteredData.forEach((centreObj) => {
      centreObj.seating.forEach((seat) => {
        const student = getStudent(seat.studentId);

        rows.push([
          centreObj.centreName,
          seat.roomNo,
          seat.benchNo,
          seat.seatNo,
          seat.studentId,
          student?.fullName || "",
          student?.course || "",
          student?.branch || "",
          student?.semester || "",
        ]);
      });
    });

    doc.autoTable({
      startY: 20,
      head: [
        [
          "Centre",
          "Room",
          "Bench",
          "Seat",
          "Student ID",
          "Student Name",
          "Course",
          "Branch",
          "Semester",
        ],
      ],
      body: rows,
    });

    doc.save("Seating_Arrangement.pdf");
  };

  return (
    <div className="container mt-4">
      <div className="card shadow">
        {/* HEADER */}
        <div
          className="card-header d-flex justify-content-between align-items-center"
          style={{
            background: "linear-gradient(90deg, #1e6cff, #0d47a1)",
            color: "#fff",
          }}
        >
          <span className="fw-bold fs-5">Seating Preview</span>
          <button
            className="btn btn-light btn-sm"
            onClick={() => navigate("/admin/seatingdashboard")}
          >
            ⬅ Back
          </button>
        </div>

       <div className="card-body">
  {/* 🔍 SEARCH FILTER */}
  <div className="row mb-3">
    <div className="col-md-3">
      <select
        className="form-select"
        value={course}
        onChange={(e) => setCourse(e.target.value)}
      >
        <option value="">All Courses</option>
        {courses.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </div>

    <div className="col-md-3">
      <select
        className="form-select" 
        value={branch}
        onChange={(e) => setBranch(e.target.value)}
      >
        <option value="">All Branches</option>
        {branches.map((b) => (
          <option key={b} value={b}>{b}</option>
        ))}
      </select>
    </div>

    <div className="col-md-3">
      <select
        className="form-select"
        value={semester}
        onChange={(e) => setSemester(e.target.value)}
      >
        <option value="">All Semesters</option>
        {semesters.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>

    <div className="col-md-3">
      <button
        className="btn btn-primary w-100"
        onClick={handleSearch}
      >
        🔍 Search
      </button>
    </div>
  </div>

          

          {/* SHOW RESULTS ONLY IF SEARCHED */}
          {filteredData.length > 0 ? (
            <>
              <div className="text-end mb-3">
                <button
                  className="btn btn-danger"
                  onClick={downloadPDF}
                >
                  ⬇ Download PDF
                </button>
              </div>

              {filteredData.map((centreObj, index) => (
                <div key={index} className="mb-4">
                  <h6 className="fw-bold">
                    Centre: {centreObj.centreName}
                  </h6>

                  <table className="table table-bordered">
                    <thead className="table-dark">
                      <tr>
                        <th>Student ID</th>
                        <th>Student Name</th>
                        <th>Room</th>
                        <th>Bench</th>
                        <th>Seat</th>
                      </tr>
                    </thead>

                    <tbody>
                      {centreObj.seating.map((seat, i) => {
                        const student = getStudent(seat.studentId);

                        return (
                          <tr key={i}>
                            <td>{seat.studentId}</td>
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
              Search with Course, Branch and Semester to view seating.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeatingPreview;
