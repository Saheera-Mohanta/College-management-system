import React, { useEffect, useState } from "react";
import { Card, Table, Button, Tag, Select, message } from "antd";

const { Option } = Select;

const ScriptCoding = () => {
  const role = localStorage.getItem("role"); // admin | teacher

  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [rows, setRows] = useState([]);
    
  /* 🔽 Load courses from received answer scripts */
  useEffect(() => {
    const receiptData = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const keys = Object.keys(receiptData);
    setCourses([...new Set(keys.map(k => k.split("|")[0]))]);
  }, []);

  /* 🔽 Cascading Filters */
  useEffect(() => {
    const receiptData = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const filteredKeys = Object.keys(receiptData)
      .filter(k => course ? k.startsWith(course + "|") : true);
    setBranches([...new Set(filteredKeys.map(k => k.split("|")[1]))]);
  }, [course]);

  useEffect(() => {
    const receiptData = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const filteredKeys = Object.keys(receiptData)
      .filter(k => course && branch ? k.startsWith(`${course}|${branch}|`) : true);
    setSemesters([...new Set(filteredKeys.map(k => k.split("|")[2]))]);
  }, [course, branch]);

  useEffect(() => {
    const receiptData = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    const filteredKeys = Object.keys(receiptData)
      .filter(k => course && branch && semester ? k.startsWith(`${course}|${branch}|${semester}|`) : true);
    setSubjects([...new Set(filteredKeys.map(k => k.split("|")[3]))]);
  }, [course, branch, semester]);

  /* 🔽 Load rows for selected exam */
  useEffect(() => {
    if (!course || !branch || !semester || !subject) return;
    const key = `${course}|${branch}|${semester}|${subject}`;
    const receiptData = JSON.parse(localStorage.getItem("answerScriptReceipt")) || {};
    if (!receiptData[key]) return;

    const data = receiptData[key].rows || [];
    setRows(data.map((r, i) => ({
      key: i,
      centre: r.centre,
      received: r.received,
      coded: 0,
      status: "Pending",
    })));
  }, [course, branch, semester, subject]);

  /* 🔹 Code scripts */
  const handleCode = (key) => {
    setRows(prev => prev.map(r => r.key === key ? { ...r, coded: r.received, status: "Coded" } : r));
  };

  /* 🔹 Prepare packet */
  const handlePreparePacket = () => {
    const updatedRows = rows.map(r => ({
      ...r,
      status: r.status === "Coded" ? "Packed" : r.status
    }));
    setRows(updatedRows);
    message.success("Packets prepared for evaluation!");
  };

  const columns = [
    { title: "Exam Centre", dataIndex: "centre" },
    { title: "Received", dataIndex: "received" },
    { title: "Coded", dataIndex: "coded" },
    { title: "Status", dataIndex: "status", render: (_, r) => (
      r.status === "Packed" ? <Tag color="blue">{r.status}</Tag> :
      r.status === "Coded" ? <Tag color="green">{r.status}</Tag> :
      <Tag color="orange">{r.status}</Tag>
    )},
    {
      title: "Action",
      render: (_, r) => (
        <Button
          disabled={role !== "teacher" || r.status !== "Pending"}
          onClick={() => handleCode(r.key)}
        >
          Code Scripts
        </Button>
      )
    }
  ];

  return (
    <Card>
      <h3>Script Coding & Packet Preparation</h3>

      {/* Filters */}
      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <Select placeholder="Select Course" style={{ width: "100%" }} value={course} onChange={val => { setCourse(val); setBranch(""); setSemester(""); setSubject(""); setRows([]); }}>
            {courses.map(c => <Option key={c} value={c}>{c}</Option>)}
          </Select>
        </div>
        <div className="col-md-3">
          <Select placeholder="Select Branch" style={{ width: "100%" }} value={branch} disabled={!course} onChange={val => { setBranch(val); setSemester(""); setSubject(""); setRows([]); }}>
            {branches.map(b => <Option key={b} value={b}>{b}</Option>)}
          </Select>
        </div>
        <div className="col-md-2">
          <Select placeholder="Semester" style={{ width: "100%" }} value={semester} disabled={!branch} onChange={val => { setSemester(val); setSubject(""); setRows([]); }}>
            {semesters.map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>
        </div>
        <div className="col-md-4">
          <Select placeholder="Subject" style={{ width: "100%" }} value={subject} disabled={!semester} onChange={val => setSubject(val)}>
            {subjects.map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>
        </div>
      </div>

      <Table columns={columns} dataSource={rows} bordered pagination={false} />

      <div style={{ marginTop: 16 }}>
        <Button type="primary" disabled={role !== "teacher"} onClick={handlePreparePacket}>
          Prepare Packets
        </Button>
      </div>
    </Card>
  );
};

export default ScriptCoding;
