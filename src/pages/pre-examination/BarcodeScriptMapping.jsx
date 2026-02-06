import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { message } from "antd";

const BarcodeMapping = () => {
  const navigate = useNavigate();

  const [requirements, setRequirements] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);
  const [barcodeData, setBarcodeData] = useState({});

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");

  useEffect(() => {
    const storedRequirements = JSON.parse(localStorage.getItem("questionPaperRequirements")) || [];
    setRequirements(storedRequirements);
  }, []);

  useEffect(() => {
    if (!selectedPaper) return;
    const req = requirements.find(r => r.paperTitle === selectedPaper);
    setSelectedReq(req);

    if (req) {
      const initialData = {};
      req.requirements.forEach((c, i) => {
        initialData[c.centreName] = {
          quantity: c.quantity,
          dispatched: false,
          received: false,
          barcodes: Array.from({ length: c.quantity }, () => generateBarcode())
        };
      });
      setBarcodeData(initialData);
    }
  }, [selectedPaper, requirements]);

  const generateBarcode = () => "BP-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  const toggleDispatched = centreName => {
    const updated = { ...barcodeData };
    updated[centreName].dispatched = !updated[centreName].dispatched;
    if (!updated[centreName].dispatched) updated[centreName].received = false; // Reset received if undone
    setBarcodeData(updated);
  };

  const toggleReceived = centreName => {
    const updated = { ...barcodeData };
    if (!updated[centreName].dispatched) return;
    updated[centreName].received = !updated[centreName].received;
    setBarcodeData(updated);
  };

  const saveStatus = () => {
    localStorage.setItem("barcodeData", JSON.stringify(barcodeData));
    message.success("Dispatch / Receipt status saved!");
  };

  // Get dynamic filters
  const courses = Array.from(new Set(requirements.map(r => r.course)));
  const branches = selectedCourse ? Array.from(new Set(requirements.filter(r => r.course === selectedCourse).map(r => r.branch))) : [];
  const semesters = selectedCourse && selectedBranch ? Array.from(new Set(requirements.filter(r => r.course === selectedCourse && r.branch === selectedBranch).map(r => r.semester))) : [];
  const subjects = selectedCourse && selectedBranch && selectedSemester ? Array.from(new Set(requirements.filter(r => r.course === selectedCourse && r.branch === selectedBranch && r.semester === selectedSemester).map(r => r.subject))) : [];
  const papers = selectedCourse && selectedBranch && selectedSemester && selectedSubject ? requirements.filter(r => r.course === selectedCourse && r.branch === selectedBranch && r.semester === selectedSemester && r.subject === selectedSubject).map(r => r.paperTitle) : [];

  return (
    <div className="container mt-4">
         <button className="btn btn-secondary mb-3" onClick={() => navigate("/admin/question-paper")}>
        &larr; Back to Dashboard
      </button>

      <div className="card shadow p-4">
        <h4 className="mb-3">Barcode / Script Mapping</h4>

        {/* Filters */}
        <div className="row g-3 mb-3">
          <div className="col-md-2">
            <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
              <option value="">-- Select Course --</option>
              {courses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)}>
              <option value="">-- Branch --</option>
              {branches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={selectedSemester} onChange={e => setSelectedSemester(e.target.value)}>
              <option value="">-- Semester --</option>
              {semesters.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              <option value="">-- Subject --</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={selectedPaper} onChange={e => setSelectedPaper(e.target.value)}>
              <option value="">-- Paper --</option>
              {papers.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {selectedReq && (
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Centre</th>
                <th>Total Copies</th>
                <th>Dispatched</th>
                <th>Received</th>
                <th>Barcodes</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(barcodeData).map((centreName, i) => (
                <tr key={i} style={{ backgroundColor: barcodeData[centreName].received ? "#d4edda" : barcodeData[centreName].dispatched ? "#fff3cd" : "#f8d7da" }}>
                  <td>{centreName}</td>
                  <td>{barcodeData[centreName].quantity}</td>
                  <td>
                    <input type="checkbox" checked={barcodeData[centreName].dispatched} onChange={() => toggleDispatched(centreName)} />
                  </td>
                  <td>
                    <input type="checkbox" checked={barcodeData[centreName].received} onChange={() => toggleReceived(centreName)} disabled={!barcodeData[centreName].dispatched} />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-info" type="button" data-bs-toggle="collapse" data-bs-target={`#barcodes-${i}`}>
                      Show Barcodes
                    </button>
                    <div className="collapse mt-2" id={`barcodes-${i}`}>
                      <div className="d-flex flex-wrap">
                        {barcodeData[centreName].barcodes.map((b, idx) => (
                          <div key={idx} className="m-1 p-1 border rounded" style={{ minWidth: "80px", fontSize: "12px" }}>{b}</div>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {selectedReq && (
          <button className="btn btn-success mt-3" onClick={saveStatus}>
            Save Dispatch / Receipt Status
          </button>
        )}
      </div>
    </div>
  );
};

export default BarcodeMapping;
