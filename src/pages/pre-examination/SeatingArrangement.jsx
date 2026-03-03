import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";

const SeatingArrangement = () => {
  const navigate = useNavigate();
  const [allocations, setAllocations] = useState([]);
  const [selectedCentre, setSelectedCentre] = useState("");
  const [rooms, setRooms] = useState(5);
  const [benches, setBenches] = useState(5);
  const [seats, setSeats] = useState(2);

  // 🔍 FILTER STATES
  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [batch, setBatch] = useState("");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("centreAllocations")) || [];
    setAllocations(data);
  }, []);

  const selectedData = allocations.find(
    (a) => a.centreName === selectedCentre
  );

  // 🎯 Filtered Centres (Course / Branch / Sem / Batch)
  const filteredAllocations = allocations.filter((a) =>
    (!course || a.course === course) &&
    (!branch || a.branch === branch) &&
    (!semester || a.semester === semester) &&
    (!batch || a.batch === batch)
  );

  // 🎯 Filtered Subjects (only after course selected)
  const subjects = course
    ? [
        ...new Set(
          allocations
            .filter(
              (a) =>
                a.course === course &&
                (!branch || a.branch === branch) &&
                (!semester || a.semester === semester) &&
                (!batch || a.batch === batch)
            )
            .map((a) => a.subject)
            .filter(Boolean)
        ),
      ]
    : [];

  // 🔢 Total students in selected centre
  const totalStudents = selectedData ? selectedData.students.length : 0;

  // 🪑 Total seats available
  const totalSeats = rooms * benches * seats;

  // ✅ Seat sufficient or not
  const isSeatEnough = totalSeats >= totalStudents;

  const generateSeating = () => {
    if (!selectedData) {
      alert("Please select centre");
      return;
    }

    const studentsPerRoom = benches * seats;
    let seating = [];

    selectedData.students.forEach((studentId, studentIndex) => {
      const roomIndex = Math.floor(studentIndex / studentsPerRoom);
      const benchIndex = Math.floor(
        (studentIndex % studentsPerRoom) / seats
      );
      const seatIndex = studentIndex % seats;

      seating.push({
        studentId,
        centreName: selectedCentre,
        roomNo: "Room-" + (roomIndex + 1),
        benchNo: "Bench-" + (benchIndex + 1),
        seatNo: "Seat-" + (seatIndex + 1),
      });
    });

    const saved =
      JSON.parse(localStorage.getItem("seatingArrangements")) || [];

    // ✅ Save all selected filters along with seating
    saved.push({
      centreName: selectedCentre,
      course,
      branch,
      semester,
      batch,
      subject,
      seating,
      createdAt: new Date().toISOString(),
    });

    localStorage.setItem("seatingArrangements", JSON.stringify(saved));

    alert("✅ Seating generated and filters saved correctly!");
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
          <span className="fw-bold fs-5">Seating Arrangement</span>
          <button
            className="btn btn-light btn-sm"
            onClick={() => navigate("/admin/seatingdashboard")}
          >
            ⬅ Back
          </button>
        </div>

        {/* BODY */}
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-2">
              <label className="fw-bold">Course</label>
              <select
                className="form-select"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              >
                <option value="">All</option>
                {[...new Set(allocations.map((a) => a.course))].map(
                  (c, i) => (
                    <option key={i} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-md-2">
              <label className="fw-bold">Branch</label>
              <select
                className="form-select"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              >
                <option value="">All</option>
                {[...new Set(filteredAllocations.map((a) => a.branch))].map(
                  (b, i) => (
                    <option key={i} value={b}>
                      {b}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-md-2">
              <label className="fw-bold">Semester</label>
              <select
                className="form-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">All</option>
                {[...new Set(filteredAllocations.map((a) => a.semester))].map(
                  (s, i) => (
                    <option key={i} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-md-2">
              <label className="fw-bold">Batch</label>
              <select
                className="form-select"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
              >
                <option value="">All</option>
                {[...new Set(filteredAllocations.map((a) => a.batch))].map(
                  (b, i) => (
                    <option key={i} value={b}>
                      {b}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-md-4 ">
              <label className="fw-bold">Subject</label>
              <select
                className="form-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={!course} // only enable after course
              >
                <option value="">Select Subject</option>
                {subjects.map((s, i) => (
                  <option key={i} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 mt-3">
              <label className="fw-bold">Select Centre</label>
              <select
                className="form-select"
                value={selectedCentre}
                onChange={(e) => setSelectedCentre(e.target.value)}
              >
                <option value="">-- Select Centre --</option>
                {filteredAllocations.map((a, i) => (
                  <option key={i} value={a.centreName}>
                    {a.centreName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2 mt-3">
              <label>Rooms</label>
              <input
                type="number"
                className="form-control"
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
              />
            </div>

            <div className="col-md-3 mt-3">
              <label>Benches / Room</label>
              <input
                type="number"
                className="form-control"
                value={benches}
                onChange={(e) => setBenches(Number(e.target.value))}
              />
            </div>

            <div className="col-md-3 mt-3">
              <label>Seats / Bench</label>
              <input
                type="number"
                className="form-control"
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
              />
            </div>
          </div>

          {selectedCentre && (
            <div className="alert alert-info mt-3">
              <div className="row text-center">
                <div className="col-md-4">
                  <h6>Total Students</h6>
                  <h5 className="fw-bold">{totalStudents}</h5>
                </div>

                <div className="col-md-4">
                  <h6>Total Seats</h6>
                  <h5 className="fw-bold">{totalSeats}</h5>
                </div>

                <div className="col-md-4">
                  <h6>Status</h6>
                  {isSeatEnough ? (
                    <span className="badge bg-success">Seats Enough</span>
                  ) : (
                    <span className="badge bg-danger">Seats Not Enough</span>
                  )}
                </div>
              </div>
            </div>
          )}

          <button className="btn btn-success" onClick={generateSeating}>
            Generate Seating
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatingArrangement;