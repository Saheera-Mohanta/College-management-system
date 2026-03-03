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
  Checkbox,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Title } = Typography;

/* ================= HELPERS ================= */
const normalizeSemester = (s = "") => s.toString().replace("Sem-", "").trim();

const normalizeSubject = (s = "") => s.split("(")[0].trim();
/* =========================================== */

const StudentScriptMapping = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  /* Filters */
  const [course, setCourse] = useState("");
  const [batch, setBatch] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  /* Dropdown data */
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);  
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  /* Core data */
  const [mappings, setMappings] = useState([]);
  const [filteredMappings, setFilteredMappings] = useState([]);
  const [availableScripts, setAvailableScripts] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);

  /* UI control */
  const [showTable, setShowTable] = useState(false);
  const [mappingExists, setMappingExists] = useState(false);

  /* ================= LOAD SAVED MAPPINGS ================= */
  useEffect(() => {
    const saved =
      JSON.parse(localStorage.getItem("studentScriptMappings")) || [];
    setMappings(saved);
  }, []);

  /* ================= LOAD COURSES ================= */
  useEffect(() => {
    const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(coding).filter((k) => coding[k].locked);
    setCourses([...new Set(keys.map((k) => k.split("|")[0]))]);
  }, []);

  /* ================= BATCH ================= */
useEffect(() => {
  if (!course) return;

  const forms = JSON.parse(localStorage.getItem("examForms")) || [];
  const filtered = forms.filter((f) => f.course === course);

  setBatches([...new Set(filtered.map((f) => f.batch))]);

  // reset downstream
  setBatch("");
  setBranch("");
  setSemester("");
  setSubject("");
}, [course]);

  /* ================= BRANCH ================= */
useEffect(() => {
  if (!course || !batch) return;

  const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
  const keys = Object.keys(coding).filter((k) =>
    k.startsWith(course + "|")
  );

  setBranches([...new Set(keys.map((k) => k.split("|")[1]))]);
}, [course, batch]);

  /* ================= SEMESTER ================= */
  useEffect(() => {
    if (!course || !batch || !branch) return;
    const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(coding).filter((k) =>
      k.startsWith(`${course}|${branch}|`),
    );
    setSemesters([...new Set(keys.map((k) => k.split("|")[2]))]);
  }, [course, batch, branch]);

  /* ================= SUBJECT ================= */
  useEffect(() => {
    if (!course || !batch || !branch || !semester) return;
    const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(coding).filter((k) =>
      k.startsWith(`${course}|${branch}|${semester}|`),
    );
    setSubjects([...new Set(keys.map((k) => k.split("|")[3]))]);
  }, [course,batch, branch, semester]);

  /* ================= CHECK MAPPING EXISTS ================= */
   useEffect(() => {
  if (!course || !batch || !branch || !semester || !subject) return;

    const exists = mappings.some(
      (m) =>
        m.course === course &&
        m.batch === batch && 
        m.branch === branch &&
        normalizeSemester(m.semester) === normalizeSemester(semester) &&
        normalizeSubject(m.subject) === normalizeSubject(subject),
    );

    setMappingExists(exists);
    setShowTable(false);
    setFilteredMappings([]);
  }, [course, batch, branch, semester, subject, mappings]);

  /* ================= AVAILABLE SCRIPTS ================= */
  useEffect(() => {
    if (!course || !batch || !branch || !semester || !subject) return;
    const key = `${course}|${branch}|Sem-${normalizeSemester(semester)}|${subject}`;
    const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const scripts = coding[key]?.scripts || [];

    const used = mappings.map((m) => m.scriptCode);
    setAvailableScripts(scripts.filter((s) => !used.includes(s.scriptCode)));
  }, [course, batch, branch, semester, subject, mappings]);

  /* ================= AVAILABLE STUDENTS ================= */
  useEffect(() => {
    if (!course || !batch || !branch || !semester || !subject) return;

    const forms = JSON.parse(localStorage.getItem("examForms")) || [];
    const usedRolls = mappings.map((m) => m.rollNo);

    const filtered = forms.filter(
      (s) =>
        s.course === course &&
        s.batch === batch &&   
        s.branch === branch &&
        normalizeSemester(s.semester) === normalizeSemester(semester) &&
        s.subjects.some(
          (sub) => normalizeSubject(sub.name) === normalizeSubject(subject),
        ) &&
        !usedRolls.includes(s.appId),
    );

    setAvailableStudents(filtered);
  }, [course, branch, semester, subject, mappings]);

  /* ================= AUTO NAME ================= */
  // const onRollSelect = (rollNo) => {
  //   const student = availableStudents.find((s) => s.appId === rollNo);
  //   if (student) {
  //     form.setFieldsValue({ studentName: student.name });
  //   }
  // };

  /* ================= SUBMIT ================= */
  const onFinish = (values) => {
    const { rollNos, scriptCodes } = values;

    if (rollNos.length !== scriptCodes.length) {
      message.error("Number of students and script codes must be equal");
      return;
    }

    const newEntries = rollNos.map((rollNo, index) => {
      const student = availableStudents.find((s) => s.appId === rollNo);

      return {
        key: `${rollNo}-${scriptCodes[index]}`,
        course,
        batch,  
        branch,
        semester,
        subject,
        rollNo,
        studentName: student?.name || "",
        scriptCode: scriptCodes[index],
        status: "MAPPED",
      };
    });

    const updated = [...mappings, ...newEntries];

    setMappings(updated);
    localStorage.setItem("studentScriptMappings", JSON.stringify(updated));

    message.success("Students mapped with script codes");

    form.resetFields();
  };

  /* ================= SEARCH ================= */
  const handleSearch = () => {
    const filtered = mappings.filter(
      (m) =>
        m.course === course &&
        m.batch === batch && 
        m.branch === branch &&
        normalizeSemester(m.semester) === normalizeSemester(semester) &&
        normalizeSubject(m.subject) === normalizeSubject(subject),
    );

    setFilteredMappings(filtered);
    setShowTable(true);
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Roll No", dataIndex: "rollNo" },
    { title: "Student Name", dataIndex: "studentName" },
    {
      title: "Script Code",
      dataIndex: "scriptCode",
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    { title: "Subject", dataIndex: "subject" },
    {
      title: "Status",
      render: () => <Tag color="green">MAPPED</Tag>,
    },
  ];

 return (
  <Card>
    {/* HEADER */}
    <Row
      justify="space-between"
      align="middle"
      gutter={[8, 8]}
      style={{ flexWrap: "wrap" }}
    >
      <Col xs={24} sm={18}>
        <Title level={3} style={{ marginBottom: 0 }}>
          Student ↔ Answer Script Mapping
        </Title>
      </Col>

      <Col xs={24} sm={6} style={{ textAlign: "right" }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          block={window.innerWidth < 576}
        >
          Back
        </Button>
      </Col>
    </Row>

    {/* FILTERS */}
    <Row gutter={[8, 8]} style={{ marginTop: 16 }}>
      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Course"
          value={course}
          onChange={setCourse}
          style={{ width: "100%" }}
        >
          {courses.map((c) => (
            <Option key={c}>{c}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
  <Select
    placeholder="Batch"
    value={batch}
    onChange={setBatch}
    disabled={!course}
    
    style={{ width: "100%" }}
  >
    {batches.map((b) => (
      <Option key={b}>{b}</Option>
    ))}
  </Select>
</Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Branch"
          value={branch}
          onChange={setBranch}
           disabled={!batch} 
          style={{ width: "100%" }}
        >
          {branches.map((b) => (
            <Option key={b}>{b}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Semester"
          value={semester}
          onChange={setSemester}
          disabled={!branch}
          style={{ width: "100%" }}
        >
          {semesters.map((s) => (
            <Option key={s}>{s}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Subject"
          value={subject}
          onChange={setSubject}
          disabled={!semester}
          style={{ width: "100%" }}
        >
          {subjects.map((s) => (
            <Option key={s}>{s}</Option>
          ))}
        </Select>
      </Col>
    </Row>

    {/* SEARCH BUTTON */}
    {mappingExists && (
      <Row style={{ marginTop: 16 }}>
        <Col xs={24} sm={8}>
          <Button type="primary" onClick={handleSearch} block>
            Search Mappings
          </Button>
        </Col>
      </Row>
    )}

    {/* FORM */}
    {!mappingExists && subject && (
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        style={{ marginTop: 24 }}
      >
        <Row gutter={[8, 8]}>
          <Col xs={24} md={8}>
            <Form.Item
              label="Script Codes"
              name="scriptCodes"
              rules={[{ required: true, message: "Select script codes" }]}
            >
              <Select
                mode="multiple"
                placeholder="Select Script Codes"
                maxTagCount="responsive"
                showSearch
                filterOption={(input, option) =>
                  option?.value
                    ?.toLowerCase()
                    .includes(input.toLowerCase())
                }
              >
                {availableScripts.map((s) => (
                  <Option
                    key={s.scriptCode}
                    value={s.scriptCode}
                    label={s.scriptCode}
                  >
                    <Checkbox style={{ pointerEvents: "none" }}>
                      {s.scriptCode}
                    </Checkbox>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              label="Roll No(s)"
              name="rollNos"
              rules={[{ required: true, message: "Select students" }]}
            >
              <Select mode="multiple" placeholder="Select students">
                {availableStudents.map((s) => (
                  <Option key={s.appId} value={s.appId}>
                    {s.appId} – {s.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Student Name" name="studentName">
              <input disabled className="ant-input" />
            </Form.Item>
          </Col>
        </Row>

        <Button type="primary" htmlType="submit" block>
          Map Script
        </Button>
      </Form>
    )}

    {/* TABLE */}
    {showTable && (
      <Table
        columns={columns}
        dataSource={filteredMappings}
        style={{ marginTop: 24 }}
        pagination={false}
        scroll={{ x: "max-content" }}
      />
    )}
  </Card>
);
};

export default StudentScriptMapping;
