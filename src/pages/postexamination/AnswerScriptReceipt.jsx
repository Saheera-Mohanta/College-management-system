import React, { useEffect, useState } from "react";
import { Card, Table, InputNumber, Tag, Typography, Select } from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

const AnswerScriptReceipt = () => {
  const [questionPapers, setQuestionPapers] = useState([]);
  const [requirements, setRequirements] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [rows, setRows] = useState([]);

  useEffect(() => {
    setQuestionPapers(
      JSON.parse(localStorage.getItem("questionPapers")) || []
    );
    setRequirements(
      JSON.parse(localStorage.getItem("questionPaperRequirements")) || []
    );
  }, []);

  /* 🔽 Cascading options */
  const courses = [...new Set(questionPapers.map(q => q.course))];

  const branches = course
    ? [...new Set(questionPapers.filter(q => q.course === course).map(q => q.branch))]
    : [];

  const semesters =
    course && branch
      ? [...new Set(
          questionPapers
            .filter(q => q.course === course && q.branch === branch)
            .map(q => q.semester)
        )]
      : [];

  const subjects =
    course && branch && semester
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

  /* 📄 Load centre-wise data */
  useEffect(() => {
    if (!course || !branch || !semester || !subject) return;

    const paper = questionPapers.find(
      q =>
        q.course === course &&
        q.branch === branch &&
        q.semester === semester &&
        q.subject === subject
    );

    if (!paper) return;

    const req = requirements.find(
      r => r.paperTitle === paper.title
    );

    if (!req) return;

    setRows(
      req.requirements.map((r, i) => ({
        key: i,
        centre: r.centreName,
        expected: r.quantity,
        received: 0,
      }))
    );
  }, [course, branch, semester, subject]);

  const handleChange = (value, key) => {
    setRows(prev =>
      prev.map(r =>
        r.key === key ? { ...r, received: value } : r
      )
    );
  };

  const columns = [
    { title: "Exam Centre", dataIndex: "centre" },
    { title: "Expected Scripts", dataIndex: "expected" },
    {
      title: "Received Scripts",
      render: (_, record) => (
        <InputNumber
          min={0}
          value={record.received}
          onChange={val => handleChange(val, record.key)}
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
      <Title level={3}>Answer Script Receipt & Reconciliation</Title>

      {/* 🔽 Filters */}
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

      {/* 📊 Table */}
      <Table
        columns={columns}
        dataSource={rows}
        bordered
        pagination={false}
      />
    </Card>
  );
};

export default AnswerScriptReceipt;
