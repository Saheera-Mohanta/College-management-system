import React from "react";
import { useNavigate } from "react-router-dom";

const FeeReconciliationDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="container mt-4">
     
       <div className="card shadow mb-4">
        <div className="card-body bg-dark text-white rounded">
          <h3 className="mb-4">💰 Fee Reconciliation Module</h3>
          <p className="mb-0 text-light">
            {/* Manage centre allocation, seating arrangement and student intimation */}
          </p>
        </div>
       </div>
      

      <div className="row">
        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>Exam Fee Collection</h5>
            <p>Track student exam fee payments</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/examfeecollection")}
            >
              Open
            </button>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>Bank Reconciliation</h5>
            <p>Match bank & system payments</p>
            <button
              className="btn btn-success"
              onClick={() => navigate("/admin/bankreconciliation")}
            >
              Open
            </button>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>University Reports</h5>
            <p>Generate official fee reports</p>
            <button
              className="btn btn-dark"
              onClick={() => navigate("/fee-reports")}
            >
              Open
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeeReconciliationDashboard;
