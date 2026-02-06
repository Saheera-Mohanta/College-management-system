import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const SeatingArrangement = () => {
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

  const generateSeating = () => {
    if (!selectedData) {
      alert("Please select centre");
      return;
    }

    let seating = [];
    let studentIndex = 0;

    selectedData.students.forEach((studentId) => {
      seating.push({
        studentId,
        centreName: selectedCentre,
        roomNo:
          "Room-" +
          ((studentIndex % rooms) + 1),
        benchNo:
          "Bench-" +
          ((Math.floor(studentIndex / rooms) % benches) + 1),
        seatNo:
          "Seat-" +
          ((studentIndex % seats) + 1),
      });
      studentIndex++;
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

    alert("Seating generated successfully!");
  };

  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header bg-warning fw-bold">
          Seating Arrangement
        </div>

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
                onChange={(e) => setRooms(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label>Benches / Room</label>
              <input
                type="number"
                className="form-control"
                value={benches}
                onChange={(e) => setBenches(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label>Seats / Bench</label>
              <input
                type="number"
                className="form-control"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
              />
            </div>
          </div>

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
