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
  message
} from "antd";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { Title } = Typography;
const { Option } = Select;

const AnswerScriptReceipt = () => {
  const role = localStorage.getItem("role"); // admin | teacher

  const [questionPapers, setQuestionPapers] = useState([]);
  const [requirements, setRequirements] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [rows, setRows] = useState([]);
  const [locked, setLocked] = useState(false);

  /* 🔽 Load initial data */
  useEffect(() => {
    setQuestionPapers(JSON.parse(localStorage.getItem("questionPapers")) || []);
    setRequirements(JSON.parse(localStorage.getItem("questionPaperRequirements")) || []);
  }, []);

  /* 🔽 Cascading Filters */
  const courses = [...new Set(questionPapers.map(q => q.course))];
  const branches = course
    ? [...new Set(questionPapers.filter(q => q.course === course).map(q => q.branch))]
    : [];
  const semesters = course && branch
    ? [...new Set(questionPapers.filter(q => q.course === course && q.branch === branch).map(q => q.semester))]
    : [];
  const subjects = course && branch && semester
    ? [...new Set(questionPapers.filter(q => q.course === course && q.branch === branch && q.semester === semester).map(q => q.subject))]
    : [];

  /* 🔽 Load saved or new receipt */
  useEffect(() => {
    if (!course || !branch || !semester || !subject) return;

    const saved = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${semester}|${subject}`;

    if (saved[key]) {
      setRows(saved[key].rows);
      setLocked(saved[key].locked);
      return;
    }

    const paper = questionPapers.find(
      q => q.course === course && q.branch === branch && q.semester === semester && q.subject === subject
    );
    if (!paper) return;

    const req = requirements.find(r => r.paperTitle === paper.title);
    if (!req) return;

    setRows(req.requirements.map((r, i) => ({
      key: i,
      centre: r.centreName,
      expected: r.quantity,
      received: 0
    })));
    setLocked(false);
  }, [course, branch, semester, subject]);

  const handleChange = (value, key) => {
    setRows(prev => prev.map(r => r.key === key ? { ...r, received: value } : r));
  };

  /* 💾 Save & Lock */
  const handleSave = () => {
    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${semester}|${subject}`;

    data[key] = { rows, locked: true, savedBy: role };
    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setLocked(true);
    message.success("Receipt saved & locked");
  };

  /* 🗑 Delete (Teacher only) */
  const handleDelete = () => {
    const data = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const key = `${course}|${branch}|${semester}|${subject}`;
    delete data[key];
    localStorage.setItem("answerScriptReceipt", JSON.stringify(data));
    setRows([]);
    setLocked(false);
    message.success("Receipt deleted");
  };

  /* 📥 Download (Admin only) */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Answer Script Receipt", 14, 15);
    doc.autoTable({
      startY: 25,
      head: [["Centre", "Expected", "Received", "Status"]],
      body: rows.map(r => [
        r.centre,
        r.expected,
        r.received,
        r.received === r.expected ? "Matched" : "Mismatch"
      ])
    });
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
      render: (_, r) => r.received === r.expected ? <Tag color="green">Matched</Tag> : <Tag color="red">Mismatch</Tag>
    }
  ];

  return (
    <Card>
      <Title level={3}>Answer Script Receipt & Reconciliation</Title>

      {/* 🔽 Filters */}
      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <Select
            placeholder="Select Course"
            style={{ width: "100%" }}
            value={course}
            onChange={val => {
              setCourse(val); setBranch(""); setSemester(""); setSubject(""); setRows([]);
            }}
          >
            {courses.map(c => <Option key={c} value={c}>{c}</Option>)}
          </Select>
        </div>
        <div className="col-md-3">
          <Select
            placeholder="Select Branch"
            style={{ width: "100%" }}
            value={branch}
            disabled={!course}
            onChange={val => { setBranch(val); setSemester(""); setSubject(""); setRows([]); }}
          >
            {branches.map(b => <Option key={b} value={b}>{b}</Option>)}
          </Select>
        </div>
        <div className="col-md-2">
          <Select
            placeholder="Semester"
            style={{ width: "100%" }}
            value={semester}
            disabled={!branch}
            onChange={val => { setSemester(val); setSubject(""); setRows([]); }}
          >
            {semesters.map(s => <Option key={s} value={s}>{s}</Option>)}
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
            {subjects.map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>
        </div>
      </div>

      {/* 📊 Table */}
      <Table columns={columns} dataSource={rows} bordered pagination={false} />

      <div style={{ marginTop: 16 }}>
        {role === "teacher" && !locked && (
          <>
            <Button type="primary" onClick={handleSave}>Save Receipt</Button>
            <Popconfirm title="Delete receipt?" onConfirm={handleDelete}>
              <Button danger style={{ marginLeft: 8 }}>Delete</Button>
            </Popconfirm>
          </>
        )}
        {role === "admin" && locked && (
          <Button onClick={downloadPDF}>Download Receipt</Button>
        )}
      </div>
    </Card>
  );
};

export default AnswerScriptReceipt;
