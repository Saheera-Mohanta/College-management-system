import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./createquestion.css";

const QuestionPaperDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="container mt-4">
      {/* HEADER */}
      <div className="dashboard-header mb-4">
        <h3 className="fw-bold mb-1">Question Paper Management</h3>
        <p className="text-muted mb-0">
          Create, manage and distribute question papers securely
        </p>
      </div>

      {/* ACTION CARDS */}
      <div className="row g-4">
        <div className="col-md-4">
          <div
            className="action-card create"
            onClick={() => navigate("/admin/questioncreate")}
          >
            <div className="action-icon">📝</div>
            <h5>Create Question Paper</h5>
            <p>Create & edit question papers for exams</p>
          </div>
        </div>

        <div className="col-md-4">
          <div
            className="action-card requirement"
            onClick={() =>
              navigate("/admin/CentreQuestionPaper")
            }
          >
            <div className="action-icon">🏫</div>
            <h5>Centre Requirement</h5>
            <p>Allocate papers centre-wise</p>
          </div>
        </div>

        <div className="col-md-4">
          <div
            className="action-card barcode"
            onClick={() =>
              navigate("/admin/question-paper-barcode")
            }
          >
            <div className="action-icon">🔖</div>
            <h5>Barcode Mapping</h5>
            <p>Map barcodes with answer scripts</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionPaperDashboard;
