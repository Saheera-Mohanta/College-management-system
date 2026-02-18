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
  Col,
} from "antd";

import { ArrowLeftOutlined } from "@ant-design/icons";

import jsPDF from "jspdf";
import "jspdf-autotable";
import { useNavigate } from "react-router-dom";



const { Title, Text } = Typography;
const { Option } = Select;

const AnswerScriptReceipt = () => {
  const role = localStorage.getItem("role");
   const navigate = useNavigate(); // admin | teacher

  const [questionPapers, setQuestionPapers] = useState([]);
  const [requirements, setRequirements] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [rows, setRows] = useState([]);
  const [locked, setLocked] = useState(false);
  const [remark, setRemark] = useState("");

  /* 🔽 Load base data */
  useEffect(() => {
    setQuestionPapers(JSON.parse(localStorage.getItem("questionPapers")) || []);
    setRequirements(JSON.parse(localStorage.getItem("questionPaperRequirements")) || []);
  }, []);

  /* 🔽 Cascading Filters (UNCHANGED) */
  const courses = [...new Set(questionPapers.map(q => q.course))];

  const branches = course
    ? [...new Set(questionPapers.filter(q => q.course === course).map(q => q.branch))]
    : [];

  const semesters = course && branch
    ? [...new Set(
        questionPapers
          .filter(q => q.course === course && q.branch === branch)
          .map(q => q.semester)
      )]
    : [];

  const subjects = course && branch && semester
    ? [...new Set(
        questionPapers
          .filter(
            q =>
              q.course === course &&
              q.branch === branch &&
              q.semester === semester
          )
          .map(q => q.subject)
      )]
    : [];

  /* 🔽 Load receipt */
 useEffect(() => {
  if (!course || !branch || !semester || !subject) return;

  const saved = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
  const key = `${course}|${branch}|${semester}|${subject}`;

  if (saved[key]) {
    setRows(saved[key].rows);
    setLocked(saved[key].locked);
    setRemark(saved[key].remark || "");
    return;
  }

  const paper = questionPapers.find(
    q =>
      q.course === course &&
      q.branch === branch &&
      q.semester === semester &&
      q.subject === subject
  );
  if (!paper) return;

  const req = requirements.find(r => r.paperTitle === paper.title);
  if (!req) return;

  setRows(
    req.requirements.map((r, i) => ({
      key: i,
      centre: r.centreName,
      expected: r.quantity,
      received: 0
    }))
  );
  setLocked(false);
  setRemark("");
}, [course, branch, semester, subject, questionPapers, requirements]);

  const handleChange = (value, key) => {
    setRows(prev =>
      prev.map(r => (r.key === key ? { ...r, received: value } : r))
    );
  };

  /* 🔢 Totals */
  const totalExpected = rows.reduce((s, r) => s + r.expected, 0);
  const totalReceived = rows.reduce((s, r) => s + r.received, 0);
  const hasMismatch = rows.some(r => r.expected !== r.received);

  /* 💾 Save & Lock */
  const handleSave = () => {
    if (hasMismatch && !remark) {
      message.error("Mismatch detected. Remark is mandatory.");
      return;
    }

    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${semester}|${subject}`;

    data[key] = {
      rows,
      locked: true,
      remark,
      receiptStatus: hasMismatch ? "Mismatch" : "Matched",
      readyForCoding: !hasMismatch,
      savedBy: role,
      savedAt: new Date().toLocaleString()
    };

    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setLocked(true);
    message.success("Receipt saved & locked");
  };

  /* 🗑 Delete */
  const handleDelete = () => {
    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${semester}|${subject}`;
    delete data[key];
    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setRows([]);
    setLocked(false);
    setRemark("");
    message.success("Receipt deleted");
  };

  /* 📥 PDF */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Answer Script Receipt", 14, 15);
    doc.text(`Course: ${course} | Subject: ${subject}`, 14, 22);
    doc.autoTable({
      startY: 30,
      head: [["Centre", "Expected", "Received", "Status"]],
      body: rows.map(r => [
        r.centre,
        r.expected,
        r.received,
        r.received === r.expected ? "Matched" : "Mismatch"
      ])
    });
    doc.text(
      `Remark: ${remark || "N/A"}`,
      14,
      doc.lastAutoTable.finalY + 10
    );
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
          onChange={val => handleChange(val, r.key)}
        />
      )
    },
    {
      title: "Status",
      render: (_, r) =>
        r.received === r.expected ? (
          <Tag color="green">Matched</Tag>
        ) : (
          <Tag color="red">Mismatch</Tag>
        )
    }
  ];

  return (
    <Card>
      <Row
        align="middle"
        justify="space-between"
        gutter={[8, 8]}
        style={{ marginBottom: 16 }}
      >
        <Col xs={24} sm={18}>
          <Title level={3} style={{ margin: 0 }}>
            Answer Script Receipt & Reconciliation
          </Title>
        </Col>
        <Col xs={24} sm={6} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            ghost
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            block
          >
            Back
          </Button>
        </Col>
      </Row>

      {/* 🔽 FILTERS (RESTORED & SAME AS YOURS) */}
      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <Select
            placeholder="Select Course"
            style={{ width: "100%" }}
            value={course}
            onChange={val => {
              setCourse(val);
              setBranch("");
              setSemester("");
              setSubject("");
              setRows([]);
            }}
          >
            {courses.map(c => (
              <Option key={c} value={c}>{c}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-3">
          <Select
            placeholder="Select Branch"
            style={{ width: "100%" }}
            value={branch}
            disabled={!course}
            onChange={val => {
              setBranch(val);
              setSemester("");
              setSubject("");
              setRows([]);
            }}
          >
            {branches.map(b => (
              <Option key={b} value={b}>{b}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-2">
          <Select
            placeholder="Semester"
            style={{ width: "100%" }}
            value={semester}
            disabled={!branch}
            onChange={val => {
              setSemester(val);
              setSubject("");
              setRows([]);
            }}
          >
            {semesters.map(s => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
        </div>

        <div className="col-md-4">
          <Select
            placeholder="Subject"
            style={{ width: "100%" }}
            value={subject}
            disabled={!semester}
            onChange={val => setSubject(val)}
          >
            {subjects.map(s => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
        </div>
      </div>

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
          placeholder="Enter mismatch remark (mandatory)"
          value={remark}
          onChange={e => setRemark(e.target.value)}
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
              <Button danger style={{ marginLeft: 8 }}>Delete</Button>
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
