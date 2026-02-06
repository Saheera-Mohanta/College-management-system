import React from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const SeatingDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="container mt-4">
      {/* HEADER */}
      <div className="card shadow mb-4">
        <div className="card-body bg-dark text-white rounded">
          <h4 className="fw-bold mb-1">Seating & Centre Management</h4>
          <p className="mb-0 text-light">
            Manage centre allocation, seating arrangement and student intimation
          </p>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="row g-4">
        <div className="col-md-3">
          <div className="card shadow h-100 text-center">
            <div className="card-body">
              <h6 className="fw-bold">Centre Allocation</h6>
              <p className="text-muted small">
                Assign students to exam centres
              </p>
              <button
                className="btn btn-primary w-100"
                onClick={() => navigate("/admin/centerallocation")}
              >
                Open
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow h-100 text-center">
            <div className="card-body">
              <h6 className="fw-bold">Seating Arrangement</h6>
              <p className="text-muted small">
                Upload or auto-generate seating
              </p>
              <button
                className="btn btn-warning w-100"
                onClick={() => navigate("/admin/seatingarrangement")}
              >
                Manage
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow h-100 text-center">
            <div className="card-body">
              <h6 className="fw-bold">Seating Preview</h6>
              <p className="text-muted small">
                View & verify seating details
              </p>
              <button
                className="btn btn-success w-100"
                onClick={() => navigate("/admin/seatingpreview")}
              >
                View
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow h-100 text-center">
            <div className="card-body">
              <h6 className="fw-bold">Student Intimation</h6>
              <p className="text-muted small">
                Notify students about seating
              </p>
              <button
                className="btn btn-info w-100"
                onClick={() => navigate("/admin/seating/intimation")}
              >
                Notify
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatingDashboard;
