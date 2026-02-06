import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const SeatingPreview = () => {
  const [seating, setSeating] = useState([]);

  useEffect(() => {
    const data =
      JSON.parse(localStorage.getItem("seatingArrangements")) || [];
    setSeating(data);
  }, []);

  if (seating.length === 0) {
    return (
      <div className="container mt-4 alert alert-warning">
        No seating arrangement found.
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header bg-success text-white fw-bold">
          Seating Preview
        </div>

        <div className="card-body">
          {seating.map((centre, index) => (
            <div key={index} className="mb-4">
              <h6 className="fw-bold">
                Centre: {centre.centreName}
              </h6>

              <table className="table table-bordered">
                <thead className="table-dark">
                  <tr>
                    <th>Student ID</th>
                    <th>Room</th>
                    <th>Bench</th>
                    <th>Seat</th>
                  </tr>
                </thead>
                <tbody>
                  {centre.seating.map((s, i) => (
                    <tr key={i}>
                      <td>{s.studentId}</td>
                      <td>{s.roomNo}</td>
                      <td>{s.benchNo}</td>
                      <td>{s.seatNo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SeatingPreview;
