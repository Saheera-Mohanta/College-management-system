import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Select,
  Button,
  Table,
  Tag,
  message,
  Typography,
  Row,
  Col,
  DatePicker,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const { Option } = Select;
const { Title } = Typography;

/* ================= HELPERS ================= */
const normalizeSemester = (s = "") =>
  s.toString().replace("Sem-", "").trim();

const normalizeSubject = (s = "") =>
  s.split("(")[0].trim();

const startYearMatch = (selectedYear, sessionStart) => {
  if (!selectedYear) return true;
  return Number(selectedYear) >= Number(sessionStart);
};
/* =========================================== */

const StudentScriptMapping = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [selectedYear, setSelectedYear] = useState(null);

  const [availableScripts, setAvailableScripts] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [filteredMappings, setFilteredMappings] = useState([]);

  /* Load saved mappings */
  useEffect(() => {
    const saved =
      JSON.parse(localStorage.getItem("studentScriptMappings")) || [];
    setMappings(saved);
  }, []);

  /* Load courses */
  useEffect(() => {
    const codingData =
      JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(codingData).filter((k) => codingData[k].locked);
    setCourses([...new Set(keys.map((k) => k.split("|")[0]))]);
  }, []);

  /* Branch */
  useEffect(() => {
    if (!course) return;
    const codingData =
      JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(codingData).filter((k) =>
      k.startsWith(course + "|")
    );
    setBranches([...new Set(keys.map((k) => k.split("|")[1]))]);
  }, [course]);

  /* Semester */
  useEffect(() => {
    if (!course || !branch) return;
    const codingData =
      JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(codingData).filter((k) =>
      k.startsWith(`${course}|${branch}|`)
    );
    setSemesters([...new Set(keys.map((k) => k.split("|")[2]))]);
  }, [course, branch]);

  /* Subject */
  useEffect(() => {
    if (!course || !branch || !semester) return;
    const codingData =
      JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(codingData).filter((k) =>
      k.startsWith(`${course}|${branch}|${semester}|`)
    );
    setSubjects([...new Set(keys.map((k) => k.split("|")[3]))]);
  }, [course, branch, semester]);

  /* Available scripts */
  useEffect(() => {
    if (!course || !branch || !semester || !subject) return;

    const key = `${course}|${branch}|${semester}|${subject}`;
    const codingData =
      JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const scripts = codingData[key]?.scripts || [];
    const usedScripts = mappings.map((m) => m.scriptCode);

    setAvailableScripts(
      scripts.filter((s) => !usedScripts.includes(s.scriptCode))
    );
  }, [course, branch, semester, subject, mappings]);

  /* Filter mapped table (FIXED) */
  useEffect(() => {
    const filtered = mappings.filter((m) => {
      return (
        startYearMatch(selectedYear, m.sessionStart) &&
        (!course || m.course === course) &&
        (!branch || m.branch === branch) &&
        (!semester ||
          normalizeSemester(m.semester) ===
            normalizeSemester(semester)) &&
        (!subject ||
          normalizeSubject(m.subject) ===
            normalizeSubject(subject))
      );
    });

    setFilteredMappings(filtered);
  }, [course, branch, semester, subject, selectedYear, mappings]);

  const onFinish = (values) => {
    const exists = mappings.find(
      (m) => m.scriptCode === values.scriptCode || m.rollNo === values.rollNo
    );
    if (exists) {
      message.error("This Script Code or Student is already mapped!");
      return;
    }

    const newEntry = {
      key: values.scriptCode,
      ...values,
      course,
      branch,
      semester,
      subject,
      sessionStart: selectedYear,
      status: "MAPPED",
    };

    const updated = [...mappings, newEntry];
    setMappings(updated);
    localStorage.setItem(
      "studentScriptMappings",
      JSON.stringify(updated)
    );

    message.success("Script mapped successfully");
    form.resetFields();
  };

  const columns = [
    { title: "Script Code", dataIndex: "scriptCode" },
    { title: "Roll No", dataIndex: "rollNo" },
    { title: "Student Name", dataIndex: "studentName" },
    { title: "Subject", dataIndex: "subject" },
    { title: "Session Start", dataIndex: "sessionStart" },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) => <Tag color="green">{s}</Tag>,
    },
  ];

  const allStudents = JSON.parse(localStorage.getItem("applications")) || [];

  const availableStudents = allStudents
    .filter((a) => !mappings.some((m) => m.rollNo === a.rollNo))
    .filter(
      (a) =>
        a.course === course &&
        a.branch === branch &&
        normalizeSemester(a.semester) === normalizeSemester(semester) &&
        normalizeSubject(a.subject) === normalizeSubject(subject) &&
        startYearMatch(selectedYear, a.sessionStart)
    );

  return (
    <Card>
      {/* HEADER */}
      <Row align="middle" justify="space-between" gutter={[8, 8]}>
        <Col xs={24} sm={18}>
          <Title level={3} style={{ margin: 0 }}>
            Student ↔ Answer Script Mapping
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

      {/* FILTERS */}
      <Row gutter={[8, 8]} style={{ marginTop: 16 }}>
        <Col xs={24} md={6}>
          <DatePicker
            picker="year"
            style={{ width: "100%" }}
            placeholder="Admission Year"
            value={selectedYear ? dayjs(String(selectedYear), "YYYY") : null}
            onChange={(d) =>
              setSelectedYear(d ? d.year() : null)
            }
          />
        </Col>

        <Col xs={24} md={6}>
          <Select
            placeholder="Course"
            value={course}
            style={{ width: "100%" }}
            onChange={(v) => {
              setCourse(v);
              setBranch("");
              setSemester("");
              setSubject("");
            }}
          >
            {courses.map((c) => (
              <Option key={c} value={c}>{c}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} md={6}>
          <Select
            placeholder="Branch"
            value={branch}
            disabled={!course}
            style={{ width: "100%" }}
            onChange={(v) => {
              setBranch(v);
              setSemester("");
              setSubject("");
            }}
          >
            {branches.map((b) => (
              <Option key={b} value={b}>{b}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} md={6}>
          <Select
            placeholder="Semester"
            value={semester}
            disabled={!branch}
            style={{ width: "100%" }}
            onChange={(v) => {
              setSemester(v);
              setSubject("");
            }}
          >
            {semesters.map((s) => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
        </Col>
      </Row>

      <Row gutter={[8, 8]} style={{ marginTop: 8 }}>
        <Col xs={24} md={6}>
          <Select
            placeholder="Subject"
            value={subject}
            disabled={!semester}
            style={{ width: "100%" }}
            onChange={(v) => setSubject(v)}
          >
            {subjects.map((s) => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* FORM */}
      {subject && availableScripts.length > 0 && availableStudents.length > 0 && (
        <Form
          layout="vertical"
          form={form}
          onFinish={onFinish}
          style={{ marginTop: 24 }}
        >
          <Row gutter={[8, 8]}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Answer Script Code"
                name="scriptCode"
                rules={[{ required: true }]}
              >
                <Select>
                  {availableScripts.map((s) => (
                    <Option key={s.scriptCode} value={s.scriptCode}>
                      {s.scriptCode}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Roll Number"
                name="rollNo"
                rules={[{ required: true }]}
              >
                <Select>
                  {availableStudents.map((a) => (
                    <Option key={a.rollNo} value={a.rollNo}>
                      {a.rollNo}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item
                label="Student Name"
                name="studentName"
                rules={[{ required: true }]}
              >
                <Select>
                  {availableStudents.map((a) => (
                    <Option key={a.appId} value={a.fullName}>
                      {a.fullName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Button type="primary" htmlType="submit" block>
            Map Script
          </Button>
        </Form>
      )}

      {/* TABLE */}
      <Table
        columns={columns}
        dataSource={filteredMappings}
        style={{ marginTop: 30 }}
        pagination={false}
        scroll={{ x: 900 }}
      />
    </Card>
  );
};

export default StudentScriptMapping;
