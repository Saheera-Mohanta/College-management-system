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

  useEffect(() => {
    const data =
      JSON.parse(localStorage.getItem("centreAllocations")) || [];
    setAllocations(data);
  }, []);

  const selectedData = allocations.find(
    (a) => a.centreName === selectedCentre
  );
 // 🔢 Total students in selected centre
const totalStudents = selectedData
  ? selectedData.students.length
  : 0;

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

  saved.push({
    centreName: selectedCentre,
    seating,
    createdAt: new Date().toISOString(),
  });

  localStorage.setItem(
    "seatingArrangements",
    JSON.stringify(saved)
  );

  alert("✅ Seating generated correctly!");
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
            <div className="col-md-4">
              <label className="fw-bold">Select Centre</label>
              <select
                className="form-select"
                value={selectedCentre}
                onChange={(e) =>
                  setSelectedCentre(e.target.value)
                }
              >
                <option value="">-- Select Centre --</option>
                {allocations.map((a, i) => (
                  <option key={i} value={a.centreName}>
                    {a.centreName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <label>Rooms</label>
              <input
                type="number"
                className="form-control"
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
              />
            </div>

            <div className="col-md-3">
              <label>Benches / Room</label>
              <input
                type="number"
                className="form-control"
                value={benches}
                onChange={(e) => setBenches(Number(e.target.value))}
              />
            </div>

            <div className="col-md-3">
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
          <span className="badge bg-success">
            Seats Enough
          </span>
        ) : (
          <span className="badge bg-danger">
            Seats Not Enough
          </span>
        )}
      </div>
    </div>
  </div>
)}


          <button
            className="btn btn-success"
            onClick={generateSeating}
          >
            Generate Seating
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatingArrangement;
