import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  InputNumber,
  Tag,
  Typography,
  Select,
  Button,
  Popconfirm,
  Input,
  message,
  Row,
} from "antd";

import { ArrowLeftOutlined, ReloadOutlined } from "@ant-design/icons";

import jsPDF from "jspdf";
import "jspdf-autotable";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Option } = Select;

const AnswerScriptReceipt = () => {
  const role = localStorage.getItem("role");
  const navigate = useNavigate();

  const [questionPapers, setQuestionPapers] = useState([]);
  const [requirements, setRequirements] = useState([]);

  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [batch, setBatch] = useState(null);
  const [semester, setSemester] = useState(null);
  const [subject, setSubject] = useState(null);

  const [rows, setRows] = useState([]);
  const [locked, setLocked] = useState(false);
  const [remark, setRemark] = useState("");

  /* 🔽 Load base data */
  useEffect(() => {
    setQuestionPapers(JSON.parse(localStorage.getItem("questionPapers")) || []);
    setRequirements(
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || [],
    );
  }, []);

  /* 🔽 Cascading Filters */
  const courses = [...new Set(questionPapers.map((q) => q.course))];

  const branches = course
    ? [
        ...new Set(
          questionPapers
            .filter((q) => q.course === course)
            .map((q) => q.branch),
        ),
      ]
    : [];

  const batches =
    course && branch
      ? [
          ...new Set(
            questionPapers
              .filter((q) => q.course === course && q.branch === branch)
              .map((q) => q.batch)
              .filter(Boolean),
          ),
        ]
      : [];

  const semesters =
    course && branch && batch
      ? [
          ...new Set(
            questionPapers
              .filter(
                (q) =>
                  q.course === course &&
                  q.branch === branch &&
                  q.batch === batch,
              )
              .map((q) => q.semester),
          ),
        ]
      : [];

  const subjects =
    course && branch && batch && semester
      ? [
          ...new Set(
            questionPapers
              .filter(
                (q) =>
                  q.course === course &&
                  q.branch === branch &&
                  q.batch === batch &&
                  q.semester === semester,
              )
              .map((q) => q.subject),
          ),
        ]
      : [];

  /* 🔽 Load receipt */
  useEffect(() => {
    if (!course || !branch || !batch || !semester || !subject) return;

    const saved = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${batch}|${semester}|${subject}`;

    if (saved[key]) {
      setRows(saved[key].rows);
      setLocked(saved[key].locked);
      setRemark(saved[key].remark || "");
      return;
    }

    const paper = questionPapers.find(
      (q) =>
        q.course === course &&
        q.branch === branch &&
        q.batch === batch &&
        q.semester === semester &&
        q.subject === subject,
    );
    if (!paper) return;

    const req = requirements.find((r) => r.paperTitle === paper.title);
    if (!req) return;

    setRows(
      req.requirements.map((r, i) => ({
        key: i,
        centre: r.centreName,
        expected: r.quantity,
        received: 0,
      })),
    );
    setLocked(false);
    setRemark("");
  }, [course, branch, batch, semester, subject, questionPapers, requirements]);

  const handleChange = (value, key) => {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, received: value } : r)),
    );
  };

  const totalExpected = rows.reduce((s, r) => s + r.expected, 0);
  const totalReceived = rows.reduce((s, r) => s + r.received, 0);
  const hasMismatch = rows.some((r) => r.expected !== r.received);

  /* 💾 Save */
  const handleSave = () => {
    if (hasMismatch && !remark) {
      message.error("Mismatch detected. Remark is mandatory.");
      return;
    }

    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${batch}|${semester}|${subject}`;

    data[key] = {
      rows,
      locked: true,
      remark,
      receiptStatus: hasMismatch ? "Mismatch" : "Matched",
      readyForCoding: !hasMismatch,
      savedBy: role,
      savedAt: new Date().toLocaleString(),
    };

    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setLocked(true);
    message.success("Receipt saved & locked");
  };

  /* 🗑 Delete */
  const handleDelete = () => {
    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${batch}|${semester}|${subject}`;
    delete data[key];
    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setRows([]);
    setLocked(false);
    setRemark("");
    message.success("Receipt deleted");
  };

  /* 🔄 RESET (✅ ADDED) */
  const handleReset = () => {
    setCourse(null);
    setBranch(null);
    setBatch(null);
    setSemester(null);
    setSubject(null);
    setRows([]);
    setLocked(false);
    setRemark("");
  };

  /* 📥 PDF */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Answer Script Receipt", 14, 15);
    doc.text(
      `Course: ${course} | Batch: ${batch} | Subject: ${subject}`,
      14,
      22,
    );
    doc.autoTable({
      startY: 30,
      head: [["Centre", "Expected", "Received", "Status"]],
      body: rows.map((r) => [
        r.centre,
        r.expected,
        r.received,
        r.received === r.expected ? "Matched" : "Mismatch",
      ]),
    });
    doc.text(`Remark: ${remark || "N/A"}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save("Answer_Script_Receipt.pdf");
  };

  const columns = [
    { title: "Exam Centre", dataIndex: "centre" },
    { title: "Expected", dataIndex: "expected" },
    {
      title: "Received",
      render: (_, r) => (
        <InputNumber
          min={0}
          value={r.received}
          disabled={role !== "teacher" || locked}
          onChange={(val) => handleChange(val, r.key)}
        />
      ),
    },
    {
      title: "Status",
      render: (_, r) =>
        r.received === r.expected ? (
          <Tag color="green">Matched</Tag>
        ) : (
          <Tag color="red">Mismatch</Tag>
        ),
    },
  ];

  return (
    <Card>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Title level={3}>Answer Script Receipt & Reconciliation</Title>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          Back
        </Button>
      </Row>

      {/* FILTERS */}
      <div className="row g-2 mb-3">
        <div className="col-md-2">
          <Select
            value={course}
            placeholder="Course"
            onChange={(val) => {
              setCourse(val);
              setBranch("");
              setBatch("");
              setSemester("");
              setSubject("");
              setRows([]);
            }}
            style={{ width: "100%" }}
          >
            {courses.map((c) => (
              <Option key={c}>{c}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-2">
          <Select
            value={branch}
            placeholder="Branch"
            disabled={!course}
            onChange={(val) => {
              setBranch(val);
              setBatch("");
              setSemester("");
              setSubject("");
              setRows([]);
            }}
            style={{ width: "100%" }}
          >
            {branches.map((b) => (
              <Option key={b}>{b}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-2">
          <Select
            value={batch}
            placeholder="Batch"
            disabled={!branch}
            onChange={(val) => {
              setBatch(val);
              setSemester("");
              setSubject("");
              setRows([]);
            }}
            style={{ width: "100%" }}
          >
            {batches.map((b) => (
              <Option key={b}>{b}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-2">
          <Select
            value={semester}
            placeholder="Semester"
            disabled={!batch}
            onChange={(val) => {
              setSemester(val);
              setSubject("");
              setRows([]);
            }}
            style={{ width: "100%" }}
          >
            {semesters.map((s) => (
              <Option key={s}>{s}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-4">
          <Select
            value={subject}
            placeholder="Subject"
            disabled={!semester}
            onChange={setSubject}
            style={{ width: "100%" }}
          >
            {subjects.map((s) => (
              <Option key={s}>{s}</Option>
            ))}
          </Select>
        </div>
      </div>

      <Button
        icon={<ReloadOutlined />}
        onClick={handleReset}
        style={{ marginBottom: 12 }}
      >
        Reset
      </Button>

      <Table columns={columns} dataSource={rows} bordered pagination={false} />

      {rows.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <Text strong>Total Expected:</Text> {totalExpected} &nbsp;&nbsp;
          <Text strong>Total Received:</Text> {totalReceived}
        </div>
      )}

      {hasMismatch && (
        <Input.TextArea
          rows={2}
          placeholder="Enter mismatch remark"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          disabled={locked}
          style={{ marginTop: 12 }}
        />
      )}

      <div style={{ marginTop: 16 }}>
        {role === "teacher" && !locked && (
          <>
            <Button type="primary" onClick={handleSave}>
              Save & Lock
            </Button>
            <Popconfirm title="Delete receipt?" onConfirm={handleDelete}>
              <Button danger style={{ marginLeft: 8 }}>
                Delete
              </Button>
            </Popconfirm>
          </>
        )}
        {role === "admin" && locked && (
          <Button onClick={downloadPDF}>Download PDF</Button>
        )}
      </div>
    </Card>
  );
};

export default AnswerScriptReceipt;
