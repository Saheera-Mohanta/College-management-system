import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { message } from "antd";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const normalize = (v) => (v || "").toString().trim().toLowerCase();

const BarcodeMapping = () => {
  const navigate = useNavigate();

  const [requirements, setRequirements] = useState([]);
  const [barcodeData, setBarcodeData] = useState([]);

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");

  useEffect(() => {
    const data =
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || [];
    setRequirements(data);
  }, []);

  useEffect(() => {
    setSelectedBatch("");
    setSelectedSemester("");
    setSelectedSubject("");
    setSelectedPaper("");
  }, [selectedCourse, selectedBranch]);

  // 🔹 FILTERED DATA
  const filteredRequirements = useMemo(() => {
    return requirements.filter((r) => {
      if (selectedCourse && normalize(r.course) !== normalize(selectedCourse))
        return false;
      if (selectedBranch && normalize(r.branch) !== normalize(selectedBranch))
        return false;
      if (selectedBatch && normalize(r.batch) !== normalize(selectedBatch))
        return false;
      if (
        selectedSemester &&
        normalize(r.semester) !== normalize(selectedSemester)
      )
        return false;
      if (
        selectedSubject &&
        normalize(r.subject) !== normalize(selectedSubject)
      )
        return false;
      if (selectedPaper && r.paperTitle !== selectedPaper) return false;
      return true;
    });
  }, [
    requirements,
    selectedCourse,
    selectedBranch,
    selectedBatch,
    selectedSemester,
    selectedSubject,
    selectedPaper,
  ]);

  // 🔹 INIT BARCODE DATA
  useEffect(() => {
    const raw = JSON.parse(localStorage.getItem("barcodeData"));
    const saved = Array.isArray(raw) ? raw : [];

    const updated = [];

    filteredRequirements.forEach((req) => {
      req.requirements.forEach((c) => {
        const key = `${req.course}|${req.branch}|${req.semester}|${req.subject}|${c.centreName}`;

        const old = saved.find((s) => s.key === key);

        updated.push({
          key,
          centreName: c.centreName,
          course: req.course,
          branch: req.branch,
          semester: req.semester,
          subject: req.subject,
          paperTitle: req.paperTitle,
          quantity: c.quantity,
          dispatched: old?.dispatched || false,
          received: old?.received || false,
          dispatchedBy: old?.dispatchedBy || null,
          receivedBy: old?.receivedBy || null,
          barcodes:
            old?.barcodes ||
            Array.from(
              { length: c.quantity },
              () =>
                "BP-" +
                Math.random().toString(36).substring(2, 8).toUpperCase(),
            ),
        });
      });
    });

    setBarcodeData(updated);
  }, [filteredRequirements]);

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"))?.email || "Admin";

  // ✅ FIXED DISPATCH
  const toggleDispatched = (key) => {
    setBarcodeData((prev) =>
      prev.map((row) =>
        row.key === key
          ? {
              ...row,
              dispatched: true,
              dispatchedBy: currentUser,
              received: false,
            }
          : row,
      ),
    );
  };

  // ✅ FIXED RECEIVE
  const toggleReceived = (key) => {
    setBarcodeData((prev) =>
      prev.map((row) => {
        if (row.key !== key) return row;

        if (!row.dispatched) {
          message.warning("Dispatch pehle karo");
          return row;
        }

        return {
          ...row,
          received: !row.received,
          receivedBy: !row.received ? currentUser : null,
        };
      }),
    );
  };

  const saveStatus = () => {
    localStorage.setItem("barcodeData", JSON.stringify(barcodeData));
    message.success("Status saved");
  };
  const downloadReport = () => {
    if (!barcodeData.length) {
      message.warning("No data to download");
      return;
    }

    const user = JSON.parse(localStorage.getItem("currentUser")) || {};

    const preparedBy =
      user.fullName ||
      user.name ||
      (user.email ? user.email.split("@")[0] : "Admin");

    const preparedEmail = user.email || "-";
    const dateTime = new Date().toLocaleString();

    const doc = new jsPDF();

    /* ================= HEADER ================= */
    doc.setFontSize(16);
    doc.text("Dispatch / Receipt Report", 105, 15, { align: "center" });

    doc.setFontSize(10);
    doc.text(`Prepared By : ${preparedBy}`, 14, 28);
    doc.text(`Email       : ${preparedEmail}`, 14, 35);
    doc.text(`Date & Time : ${dateTime}`, 14, 42);

    doc.line(14, 46, 200, 46);

    /* ================= TABLE ================= */
    autoTable(doc, {
      startY: 52,
      head: [
        [
          "Course",
          "Branch",
          "Sem",
          "Subject",
          "Centre",
          "Copies",
          "Dispatched",
          "Dispatched By",
          "Received",
          "Received By",
        ],
      ],
      body: barcodeData.map((row) => [
        row.course,
        row.branch,
        row.semester,
        row.subject,
        row.centreName,
        row.quantity,
        row.dispatched ? "Yes" : "No",
        row.dispatchedBy ? row.dispatchedBy.split("@")[0] : "-",
        row.received ? "Yes" : "No",
        row.receivedBy ? row.receivedBy.split("@")[0] : "-",
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 3,
        valign: "middle",
      },
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        halign: "center",
      },
      columnStyles: {
        0: { cellWidth: 18 },
        1: { cellWidth: 16 },
        2: { cellWidth: 10 },
        5: { halign: "center" },
        6: { halign: "center" },
        8: { halign: "center" },
      },
    });

    /* ================= FOOTER / SIGNATURE ================= */
    const finalY = doc.lastAutoTable.finalY + 15;

    doc.line(14, finalY, 80, finalY);
    doc.text("Dispatched By (Signature)", 14, finalY + 6);

    doc.line(120, finalY, 190, finalY);
    doc.text("Received By (Signature)", 120, finalY + 6);

    doc.save("Dispatch_Receipt_Report.pdf");
  };

  // 🔹 CASCADING OPTIONS
  const courses = [...new Set(requirements.map((r) => r.course))];
  const branches = [
    ...new Set(
      requirements
        .filter((r) => !selectedCourse || r.course === selectedCourse)
        .map((r) => r.branch),
    ),
  ];

  const batches = [
    ...new Set(
      requirements
        .filter(
          (r) =>
            (!selectedCourse || r.course === selectedCourse) &&
            (!selectedBranch || r.branch === selectedBranch) &&
            (!selectedBatch || r.batch === selectedBatch),
        )
        .map((r) => r.batch),
    ),
  ];

  const semesters = [
    ...new Set(
      requirements
        .filter(
          (r) =>
            (!selectedCourse || r.course === selectedCourse) &&
            (!selectedBranch || r.branch === selectedBranch),
        )
        .map((r) => r.semester),
    ),
  ];
  const subjects = [
    ...new Set(
      requirements
        .filter(
          (r) =>
            (!selectedCourse || r.course === selectedCourse) &&
            (!selectedBranch || r.branch === selectedBranch) &&
            (!selectedBatch || r.batch === selectedBatch) &&
            (!selectedSemester || r.semester === selectedSemester),
        )
        .map((r) => r.subject),
    ),
  ];
  const papers = [
    ...new Set(
      requirements
        .filter(
          (r) =>
            (!selectedCourse || r.course === selectedCourse) &&
            (!selectedBranch || r.branch === selectedBranch) &&
            (!selectedBatch || r.batch === selectedBatch) &&
            (!selectedSemester || r.semester === selectedSemester) &&
            (!selectedSubject || r.subject === selectedSubject),
        )
        .map((r) => r.paperTitle),
    ),
  ];

  return (
    <div className="container mt-4">
      <button className="btn btn-secondary mb-3" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="card p-4 shadow">
        <h4>Barcode / Script Mapping</h4>

        {/* FILTERS */}
        <div className="row g-2 my-3">
          <select
            className="col form-select"
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">Course</option>
            {courses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select
            className="col form-select"
            onChange={(e) => setSelectedBranch(e.target.value)}
          >
            <option value="">Branch</option>
            {branches.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>

          <select
            className="col form-select"
            value={selectedBatch}
            onChange={(e) => {
              setSelectedBatch(e.target.value);
              setSelectedSemester("");
              setSelectedSubject("");
              setSelectedPaper("");
            }}
          >
            <option value="">Batch</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            className="col form-select"
            onChange={(e) => setSelectedSemester(e.target.value)}
          >
            <option value="">Semester</option>
            {semesters.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select
            className="col form-select"
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Subject</option>
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select
            className="col form-select"
            onChange={(e) => setSelectedPaper(e.target.value)}
          >
            <option value="">Paper</option>
            {papers.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>

        {barcodeData.length > 0 && (
          <>
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Course</th>
                  <th>Branch</th>
                  <th>Semester</th>
                  <th>Subject</th>
                  <th>Centre</th>
                  <th>Copies</th>
                  <th>Dispatch</th>
                  <th>Receive</th>
                </tr>
              </thead>

              <tbody>
                {barcodeData.map((row) => (
                  <tr key={row.key}>
                    <td>{row.course}</td>
                    <td>{row.branch}</td>
                    <td>{row.semester}</td>
                    <td>{row.subject}</td>
                    <td>{row.centreName}</td>
                    <td>{row.quantity}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={row.dispatched}
                        disabled={row.dispatched}
                        onChange={() => toggleDispatched(row.key)}
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={row.received}
                        onChange={() => toggleReceived(row.key)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="d-flex align-items-center">
              <button
                className="btn btn-success me-3"
                style={{ width: "250px" }}
                onClick={saveStatus}
              >
                Save
              </button>

              <button
                className="btn btn-primary"
                style={{ width: "250px" }}
                onClick={downloadReport}
              >
                Download PDF
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BarcodeMapping;
