import React, { useEffect, useState } from "react";
import { Card, Table, Button, Tag, Select, message } from "antd";
import BarcodeLabel from "./BarcodeLabel";
import jsPDF from "jspdf";
import JsBarcode from "jsbarcode";
import { useNavigate } from "react-router-dom";

const { Option } = Select;

// 🔹 Script prefix generator
const getPrefix = (course, branch) => {
  if (!course || !branch) return "AS";

  const c = course.toUpperCase();
  const b = branch.toUpperCase().replace(/\s+/g, "");

  if (c === "MBA") return `M${b.substring(0, 3)}`; // MBA HR → MHR
  if (c === "BTECH") return `B${b.substring(0, 3)}`; // BTECH CSE → BCSE

  return `${c.substring(0, 1)}${b.substring(0, 3)}`;
};

const ScriptCoding = () => {
  const role = localStorage.getItem("role");
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [batch, setBatch] = useState("");
  const [batches, setBatches] = useState([]);

  const [rows, setRows] = useState([]);
  const [receiptInfo, setReceiptInfo] = useState(null);

  const [scripts, setScripts] = useState([]);
  const [codingLocked, setCodingLocked] = useState(false);

  /* 🔽 Load courses ONLY from locked receipts */
  useEffect(() => {
    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const keys = Object.keys(receiptData).filter((k) => receiptData[k].locked);

    setCourses([...new Set(keys.map((k) => k.split("|")[0]))]);
  }, []);

  /* 🔽 Branch filter */
  useEffect(() => {
    if (!course) return;

    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const keys = Object.keys(receiptData).filter((k) =>
      k.startsWith(course + "|"),
    );

    setBranches([...new Set(keys.map((k) => k.split("|")[1]))]);
  }, [course]);

  useEffect(() => {
    if (!course || !branch) return;

    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const keys = Object.keys(receiptData).filter((k) =>
      k.startsWith(`${course}|${branch}|`),
    );

    const uniqueBatches = [...new Set(keys.map((k) => k.split("|")[2]))];
    setBatches(uniqueBatches);
  }, [course, branch]);

  /* 🔽 Semester filter */
  useEffect(() => {
    if (!course || !branch || !batch) return;

    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const keys = Object.keys(receiptData).filter((k) =>
      k.startsWith(`${course}|${branch}|${batch}|`),
    );

    setSemesters([...new Set(keys.map((k) => k.split("|")[3]))]);
  }, [course, branch, batch]);

  useEffect(() => {
    if (!course || !branch || !batch || !semester || !subject) return;

    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const allocationData =
      JSON.parse(localStorage.getItem("centreAllocations")) || [];

    const key = `${course}|${branch}|${batch}|${semester}|${subject}`;
    const receipt = receiptData[key];

    if (!receipt || !receipt.readyForCoding) {
      setRows([]);
      setScripts([]);
      setReceiptInfo(null);
      return;
    }

    setReceiptInfo({ receiptStatus: "Ready", readyForCoding: true });

    // 🔹 Centre allocations (REAL centres)
    const centres = allocationData.filter(
      (a) =>
        a.course === course &&
        a.branch === branch &&
        a.batch === batch &&
        a.semester === semester &&
        a.subject === subject,
    );

    const tableRows = centres.map((c, idx) => ({
      key: idx,
      centre: c.centreName,
      received: c.students.filter(Boolean).length,
      coded: 0,
      status: "Pending",
    }));

    setRows(tableRows);

    // 🔹 Script generation
    const prefix = getPrefix(course, branch);
    let counter = 1;
    const generated = [];

    tableRows.forEach((r) => {
      for (let i = 0; i < r.received; i++) {
        generated.push({
          scriptCode: `${prefix}${String(counter).padStart(5, "0")}`,
          centre: r.centre,
          status: "PENDING",
        });
        counter++;
      }
    });

    setScripts(generated);
  }, [course, branch, batch, semester, subject]);

  /* 🔽 Load receipt + validate + generate scripts */
  useEffect(() => {
    if (!course || !branch || !semester || !batch) return;

    const receiptData =
      JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};

    const keys = Object.keys(receiptData).filter((k) =>
      k.startsWith(`${course}|${branch}|${batch}|${semester}|`),
    );

    setSubjects([...new Set(keys.map((k) => k.split("|")[4]))]); // 👈 subject
  }, [course, branch, semester, batch]);

  const handleReset = () => {
  setCourse("");
  setBranch("");
  setBatch("");
  setSemester("");
  setSubject("");

  setBatches([]);
  setSemesters([]);
  setSubjects([]);

  setRows([]);
  setScripts([]);
  setReceiptInfo(null);
  setCodingLocked(false);

  message.success("Filters reset successfully");
};

  /* 🔹 Code centre-wise */
  const handleCode = (key) => {
    setRows((prev) =>
      prev.map((r) =>
        r.key === key ? { ...r, coded: r.received, status: "Coded" } : r,
      ),
    );
  };

  /* 🔹 Prepare packet */
  const handlePreparePacket = () => {
    setRows((prev) =>
      prev.map((r) => (r.status === "Coded" ? { ...r, status: "Packed" } : r)),
    );
    message.success("Packets prepared. Ready for examiner dispatch.");
  };

  /* 🔹 Scan barcode */
  const handleScan = (code) => {
    setScripts((prev) =>
      prev.map((s) => (s.scriptCode === code ? { ...s, status: "CODED" } : s)),
    );
  };

  /* 🔹 Lock coding */
  const handleLockCoding = () => {
    const key = `${course}|${branch}|${semester}|${subject}`;
    const data = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};

    data[key] = {
      locked: true,
      scripts,
    };

    localStorage.setItem("answerScriptCoding", JSON.stringify(data));

    setCodingLocked(true);
    message.success("Coding locked. Ready for packet preparation.");
  };

  const handleDownloadBarcodes = () => {
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = 210;
    const pageHeight = 297;

    const marginX = 10;
    const marginY = 15;

    const numCols = 6;
    const colGap = 5;
    const rowGap = 15;

    const barcodeWidth =
      (pageWidth - 2 * marginX - colGap * (numCols - 1)) / numCols;
    const barcodeHeight = 22;

    let x = marginX;
    let y = marginY;
    let col = 0;

    scripts.forEach((s, index) => {
      // create barcode canvas
      const canvas = document.createElement("canvas");
      JsBarcode(canvas, s.scriptCode, {
        format: "CODE128",
        width: 1.2, // reduce width for 6 columns
        height: barcodeHeight,
        displayValue: false,
      });

      const imgData = canvas.toDataURL("image/png");

      pdf.setLineDash([1, 1]);
      pdf.rect(x - 2, y - 5, barcodeWidth + 4, 40);

      pdf.addImage(imgData, "PNG", x, y, barcodeWidth, barcodeHeight);

      pdf.setFontSize(8);
      pdf.text(s.scriptCode, x + barcodeWidth / 2, y + 26, { align: "center" });
      pdf.text("Answer Script", x + barcodeWidth / 2, y + 33, {
        align: "center",
      });

      col++;
      x += barcodeWidth + colGap;

      if (col === numCols) {
        col = 0;
        x = marginX;
        y += 40 + rowGap;
      }

      if (y + 50 > pageHeight) {
        pdf.addPage();
        x = marginX;
        y = marginY;
        col = 0;
      }
    });

    pdf.save(`${subject}_AnswerScript_Barcodes.pdf`);
  };
  const columns = [
    { title: "Exam Centre", dataIndex: "centre" },
    { title: "Received", dataIndex: "received" },
    { title: "Coded", dataIndex: "coded" },
    {
      title: "Status",
      render: (_, r) =>
        r.status === "Packed" ? (
          <Tag color="blue">Packed</Tag>
        ) : r.status === "Coded" ? (
          <Tag color="green">Coded</Tag>
        ) : (
          <Tag color="orange">Pending</Tag>
        ),
    },
    {
      title: "Action",
      render: (_, r) => (
        <Button
          disabled={role !== "teacher" || r.status !== "Pending"}
          onClick={() => handleCode(r.key)}
        >
          Code Scripts
        </Button>
      ),
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        overflowY: "auto",
        padding: "8px",
      }}
    >
      <Card>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            flexWrap: "wrap",
          }}
        >
          <h3 style={{ margin: 0 }}>
            Answer Script Coding & Packet Preparation
          </h3>

        <div style={{ display: "flex", gap: 8 }}>
  <Button onClick={() => navigate(-1)} type="default">
    ← Back
  </Button>

  <Button onClick={handleReset} danger>
    Reset
  </Button>
</div>
        </div>

        {/* Filters */}
        <div className="row g-2 mb-3">
          <div className="col-md-2">
            <Select
              placeholder="Course"
              style={{ width: "100%" }}
              value={course}
              onChange={(v) => {
                setCourse(v);
                setBranch("");
                setSemester("");
                setSubject("");
                setRows([]);
                setScripts([]);
              }}
            >
              {courses.map((c) => (
                <Option key={c} value={c}>
                  {c}
                </Option>
              ))}
            </Select>
          </div>

          <div className="col-md-2">
            <Select
              placeholder="Branch"
              style={{ width: "100%" }}
              value={branch}
              disabled={!course}
              onChange={(v) => {
                setBranch(v);
                setSemester("");
                setSubject("");
                setRows([]);
                setScripts([]);
              }}
            >
              {branches.map((b) => (
                <Option key={b} value={b}>
                  {b}
                </Option>
              ))}
            </Select>
          </div>

          <div className="col-md-2">
            <Select
              placeholder="Batch"
              style={{ width: "100%" }}
              value={batch}
              disabled={!branch}
              onChange={(v) => {
                setBatch(v);
                setSemester("");
                setSubject("");
                setRows([]);
                setScripts([]);
              }}
            >
              {batches.map((b) => (
                <Option key={b} value={b}>
                  {b}
                </Option>
              ))}
            </Select>
          </div>

          <div className="col-md-2">
            <Select
              placeholder="Semester"
              style={{ width: "100%" }}
              value={semester}
              disabled={!branch}
              onChange={(v) => {
                setSemester(v);
                setSubject("");
                setRows([]);
                setScripts([]);
              }}
            >
              {semesters.map((s) => (
                <Option key={s} value={s}>
                  {s}
                </Option>
              ))}
            </Select>
          </div>

          <div className="col-md-4">
            <Select
              placeholder="Subject"
              style={{ width: "100%" }}
              value={subject}
              disabled={!semester}
              onChange={(v) => setSubject(v)}
            >
              {subjects.map((s) => (
                <Option key={s} value={s}>
                  {s}
                </Option>
              ))}
            </Select>
          </div>
        </div>

        {receiptInfo && (
          <Tag color={receiptInfo.readyForCoding ? "green" : "red"}>
            Receipt Status: {receiptInfo.receiptStatus}
          </Tag>
        )}

        <Table
          columns={columns}
          dataSource={rows}
          bordered
          pagination={false}
          scroll={{ x: "max-content" }}
          style={{ marginTop: 12 }}
        />

        <Card
          style={{ marginTop: 16 }}
          title="Individual Answer Scripts (Barcode)"
        >
          <Table
            dataSource={scripts}
            rowKey="scriptCode"
            pagination={{ pageSize: 10 }}
            scroll={{ x: "max-content" }}
            columns={[
              { title: "Script Code", dataIndex: "scriptCode" },
              { title: "Centre", dataIndex: "centre" },
              //  { title: "Received", dataIndex: "received" },

              {
                title: "Barcode Label",
                render: (_, r) => (
                  <div id={`barcode-${r.scriptCode}`}>
                    <BarcodeLabel code={r.scriptCode} />
                  </div>
                ),
              },

              {
                title: "Status",
                render: (_, r) =>
                  r.status === "CODED" ? (
                    <Tag color="green">Coded</Tag>
                  ) : (
                    <Tag color="orange">Pending</Tag>
                  ),
              },

              {
                title: "Action",
                render: (_, r) => (
                  <Button
                    disabled={codingLocked || r.status === "CODED"}
                    onClick={() => handleScan(r.scriptCode)}
                  >
                    Scan Barcode
                  </Button>
                ),
              },
            ]}
          />
        </Card>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            flexWrap: "wrap", // allows buttons to wrap on small screens
            gap: 8, // spacing between buttons
          }}
        >
          <Button
            type="primary"
            disabled={
              role !== "teacher" || rows.some((r) => r.status !== "Coded")
            }
            onClick={handlePreparePacket}
            style={{ flex: "1 1 auto", minWidth: 150 }}
          >
            Prepare Packets
          </Button>

          <Button
            type="primary"
            disabled={codingLocked || scripts.some((s) => s.status !== "CODED")}
            onClick={handleLockCoding}
            style={{ flex: "1 1 auto", minWidth: 150 }}
          >
            Lock Coding & Ready for Packet
          </Button>

          <Button
            type="primary"
            disabled={!scripts.length}
            onClick={handleDownloadBarcodes}
            style={{ flex: "1 1 auto", minWidth: 150 }}
          >
            Download & Print Barcodes
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ScriptCoding;
