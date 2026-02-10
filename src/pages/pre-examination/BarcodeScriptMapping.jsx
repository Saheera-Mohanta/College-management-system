import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { message } from "antd";
import jsPDF from "jspdf";
import "jspdf-autotable";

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
    const storedRequirements =
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || [];
    setRequirements(storedRequirements);
  }, []);

  useEffect(() => {
    if (!selectedPaper) return;
    const req = requirements.find((r) => r.paperTitle === selectedPaper);
    setSelectedReq(req);

    if (req) {
      const savedData = JSON.parse(localStorage.getItem("barcodeData")) || {};
      const updatedData = { ...barcodeData }; // keep old entries

      req.requirements.forEach((c) => {
        updatedData[c.centreName] = {
          quantity: c.quantity,
          dispatched:
            savedData[c.centreName]?.dispatched ||
            updatedData[c.centreName]?.dispatched ||
            false,
          received:
            savedData[c.centreName]?.received ||
            updatedData[c.centreName]?.received ||
            false,
          barcodes:
            savedData[c.centreName]?.barcodes ||
            updatedData[c.centreName]?.barcodes ||
            Array.from({ length: c.quantity }, () => generateBarcode()),
        };
      });

      setBarcodeData(updatedData);
    }
  }, [selectedPaper, requirements]);

  const generateBarcode = () =>
    "BP-" + Math.random().toString(36).substring(2, 8).toUpperCase();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"))?.email || "Admin";

  const toggleDispatched = (centreName) => {
    const updated = { ...barcodeData };
    if (updated[centreName].dispatched) return;

    updated[centreName].dispatched = true;
    updated[centreName].dispatchedBy = currentUser;
    updated[centreName].received = false;

    setBarcodeData(updated);
  };

  const toggleReceived = (centreName) => {
    const updated = { ...barcodeData };
    if (!updated[centreName].dispatched) {
      message.warning("Dispatch pehle karo");
      return;
    }

    updated[centreName].received = !updated[centreName].received;
    updated[centreName].receivedBy = updated[centreName].received ? currentUser : null;

    setBarcodeData(updated);
  };

  const saveStatus = () => {
    localStorage.setItem("barcodeData", JSON.stringify(barcodeData));
    message.success("Dispatch / Receipt status saved!");
  };

  const downloadReport = () => {
    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text("Question Paper Dispatch / Receipt Report", 14, 15);

    const tableData = Object.keys(barcodeData).map((centreName) => ({
      Centre: centreName,
      "Total Copies": barcodeData[centreName].quantity,
      Dispatched: barcodeData[centreName].dispatched ? "Yes" : "No",
      "Dispatched By": barcodeData[centreName].dispatchedBy || "-",
      Received: barcodeData[centreName].received ? "Yes" : "No",
      "Received By": barcodeData[centreName].receivedBy || "-",
      Barcodes: barcodeData[centreName].barcodes.join(", "),
    }));

    doc.autoTable({
      head: [["Centre", "Total Copies", "Dispatched", "Dispatched By", "Received", "Received By", "Barcodes"]],
      body: tableData.map((r) => Object.values(r)),
      startY: 25,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    });

    doc.save("Barcode_Dispatch_Report.pdf");
  };

  // =================== Cascading Filters ===================

  const handleCourseChange = (course) => {
    setSelectedCourse(course);
    setSelectedBranch("");
    setSelectedSemester("");
    setSelectedSubject("");
    setSelectedPaper("");
  };

  const handleBranchChange = (branch) => {
    setSelectedBranch(branch);
    setSelectedSemester("");
    setSelectedSubject("");
    setSelectedPaper("");
  };

  const handleSemesterChange = (sem) => {
    setSelectedSemester(sem);
    setSelectedSubject("");
    setSelectedPaper("");
  };

  const handleSubjectChange = (subject) => {
    setSelectedSubject(subject);
    setSelectedPaper("");
  };

  // Get dynamic filters

// 1️⃣ All courses
const courses = Array.from(new Set(requirements.map(r => r.course)));

// 2️⃣ Branches: if a course is selected, filter by that, else show all branches
const branches = selectedCourse
  ? Array.from(new Set(requirements.filter(r => r.course === selectedCourse).map(r => r.branch)))
  : Array.from(new Set(requirements.map(r => r.branch)));

// 3️⃣ Semesters: filter by selected course + branch if available, else show all
const semesters = (selectedCourse || selectedBranch)
  ? Array.from(new Set(
      requirements
        .filter(r => (!selectedCourse || r.course === selectedCourse) && (!selectedBranch || r.branch === selectedBranch))
        .map(r => r.semester)
    ))
  : Array.from(new Set(requirements.map(r => r.semester)));

// 4️⃣ Subjects: filter by selected course + branch + semester if available
const subjects = (selectedCourse || selectedBranch || selectedSemester)
  ? Array.from(new Set(
      requirements
        .filter(r => (!selectedCourse || r.course === selectedCourse) &&
                     (!selectedBranch || r.branch === selectedBranch) &&
                     (!selectedSemester || r.semester === selectedSemester))
        .map(r => r.subject)
    ))
  : Array.from(new Set(requirements.map(r => r.subject)));

// 5️⃣ Papers: filter by all selected filters if available
const papers = (selectedCourse || selectedBranch || selectedSemester || selectedSubject)
  ? requirements
      .filter(r => (!selectedCourse || r.course === selectedCourse) &&
                   (!selectedBranch || r.branch === selectedBranch) &&
                   (!selectedSemester || r.semester === selectedSemester) &&
                   (!selectedSubject || r.subject === selectedSubject))
      .map(r => r.paperTitle)
  : requirements.map(r => r.paperTitle);


  // =================== JSX ===================

  return (
    <div className="container mt-4">
      <button
        className="btn btn-secondary mb-3"
        onClick={() => navigate("/admin/question-paper")}
      >
        &larr; Back to Dashboard
      </button>

      <div className="card shadow p-4">
        <h4 className="mb-3">Barcode / Script Mapping</h4>

        {/* Filters */}
        <div className="row g-3 mb-3">
          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedCourse}
              onChange={(e) => handleCourseChange(e.target.value)}
            >
              <option value="">-- Select Course --</option>
              {courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
            >
              <option value="">-- Branch --</option>
              {branches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedSemester}
              onChange={(e) => handleSemesterChange(e.target.value)}
            >
              <option value="">-- Semester --</option>
              {semesters.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={selectedSubject}
              onChange={(e) => handleSubjectChange(e.target.value)}
            >
              <option value="">-- Subject --</option>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(e.target.value)}
            >
              <option value="">-- Paper --</option>
              {papers.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Barcode Table */}
        {selectedReq && (
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Centre</th>
                <th>Course</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>Subject</th>
                <th>Paper</th>
                <th>Total Copies</th>
                <th>Dispatched</th>
                <th>Received</th>
                <th>Barcodes</th>
                <th>Download</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(barcodeData).map((centreName, i) => (
                <tr
                  key={i}
                  style={{
                    backgroundColor: barcodeData[centreName].received
                      ? "#d4edda"
                      : barcodeData[centreName].dispatched
                        ? "#fff3cd"
                        : "#f8d7da",
                  }}
                >
                  <td>{centreName}</td>
                  <td>{selectedCourse}</td>
                  <td>{selectedBranch}</td>
                  <td>{selectedSemester}</td>
                  <td>{selectedSubject}</td>
                  <td>{selectedPaper}</td>
                  <td>{barcodeData[centreName].quantity}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={barcodeData[centreName].dispatched}
                      onChange={() => toggleDispatched(centreName)}
                      disabled={barcodeData[centreName].dispatched}
                    />
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={barcodeData[centreName].received}
                      onChange={() => toggleReceived(centreName)}
                      disabled={!barcodeData[centreName].dispatched}
                    />
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-info"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#barcodes-${i}`}
                    >
                      Show Barcodes
                    </button>
                    <div className="collapse mt-2" id={`barcodes-${i}`}>
                      <div className="d-flex flex-wrap">
                        {barcodeData[centreName].barcodes.map((b, idx) => (
                          <div
                            key={idx}
                            className="m-1 p-1 border rounded"
                            style={{ minWidth: "80px", fontSize: "12px" }}
                          >
                            {b}
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>
                    <button
                      className="btn btn-primary mt-3 ms-2"
                      onClick={downloadReport}
                    >
                      Download Report
                    </button>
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
