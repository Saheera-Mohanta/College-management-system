import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Tabs,
  Card,
  Form,
  Input,
  Select,
  Button,
  Tag,
  Row,
  Col,
  Divider,
  message,
  Result,
} from "antd";
import {
  FormOutlined,
  IdcardOutlined,
  SearchOutlined,
} from "@ant-design/icons";

// Course → Semester → Subjects mapping (unchanged)
const courseSemesterSubjects = {
  BTech: {
    1: {
      core: ["Mathematics I", "Physics", "Basic Electrical", "Programming"],
      electives: ["Environmental Studies"],
      practicals: ["Physics Lab", "Programming Lab"],
    },
    2: {
      core: ["Mathematics II", "Chemistry", "Data Structures", "Electronics"],
      electives: ["Soft Skills"],
      practicals: ["Chemistry Lab", "DS Lab"],
    },
    3: {
      core: ["OOPS", "DBMS", "Discrete Mathematics"],
      electives: ["Advanced AI"],
      practicals: ["OOPS Lab", "DBMS Lab"],
    },
    4: {
      core: ["Operating Systems", "Computer Networks", "Software Engineering"],
      electives: ["Cybersecurity Basics"],
      practicals: ["OS Lab", "Networking Lab"],
    },
    5: {
      core: ["Compiler Design", "Database Systems", "Web Development"],
      electives: ["Machine Learning Basics"],
      practicals: ["DB Lab", "Web Dev Lab"],
    },
    6: {
      core: ["Artificial Intelligence", "Mobile App Development", "Cloud Computing"],
      electives: ["Data Analytics"],
      practicals: ["AI Lab", "Mobile Dev Lab"],
    },
    7: {
      core: ["Big Data", "Cybersecurity", "IoT"],
      electives: ["Blockchain Basics"],
      practicals: ["Big Data Lab", "IoT Lab"],
    },
    8: {
      core: ["Project Work", "Advanced Topics in CS"],
      electives: ["Entrepreneurship"],
      practicals: ["Final Year Project Lab"],
    },
  },
  BSc: {
    1: {
      core: ["Statistics I", "Programming Basics", "Mathematics"],
      electives: ["Computer Basics"],
      practicals: ["Programming Lab"],
    },
    2: {
      core: ["Data Structures", "Operating Systems"],
      electives: ["Mathematics II"],
      practicals: ["OS Lab", "DS Lab"],
    },
    3: {
      core: ["Database Systems", "Computer Networks", "Linear Algebra"],
      electives: ["Economics Basics"],
      practicals: ["DB Lab", "Networking Lab"],
    },
    4: {
      core: ["Software Engineering", "Web Development", "Probability & Statistics"],
      electives: ["Cybersecurity Basics"],
      practicals: ["Web Dev Lab", "Software Lab"],
    },
    5: {
      core: ["Machine Learning", "Artificial Intelligence", "Operating Systems II"],
      electives: ["Data Analytics"],
      practicals: ["ML Lab", "AI Lab"],
    },
    6: {
      core: ["Big Data", "Cloud Computing", "Advanced Programming"],
      electives: ["Entrepreneurship"],
      practicals: ["Big Data Lab", "Cloud Lab", "Programming Lab"],
    },
  },
  MBA: {
    1: {
      core: ["Management Principles", "Accounting", "Business Economics"],
      electives: ["Soft Skills"],
      practicals: ["Case Study 1", "Group Discussion 1"],
    },
    2: {
      core: ["Marketing Management", "HR Management", "Financial Management"],
      electives: ["Corporate Ethics"],
      practicals: ["Project Work 1", "Role Play Exercise"],
    },
    3: {
      core: ["Business Strategy", "Operations Management", "Organizational Behavior"],
      electives: ["Leadership Development"],
      practicals: ["Simulation Exercise", "Case Study 2"],
    },
    4: {
      core: ["Business Analytics", "Project Management", "Entrepreneurship"],
      electives: ["Global Business"],
      practicals: ["Final Project", "Presentation Skills"],
    },
  },
};

const CandidateRegistration = () => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState("1");
  const [candidate, setCandidate] = useState(null);
  const [enrollmentNo, setEnrollmentNo] = useState(null);
  const [searchId, setSearchId] = useState("");
  const [semester, setSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [electives, setElectives] = useState([]);
  const [practicals, setPracticals] = useState([]);
  const navigate = useNavigate();

  // Fetch application data
  const fetchApplication = (appId) => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];
    const found = applications.find((app) => app.appId === appId);

    if (!found) {
      message.error("No application found for this Applicant ID");
      return;
    }

    form.setFieldsValue({
      type: "Pre-filled",
      fullName: found.fullName,
      email: found.email,
      mobile: found.mobile,
      gender: found.gender,
      dob: found.dob,
      qualification: found.qualification,
      board: found.board,
      year: found.year,
      marks: found.marks,
      course: found.course,
      branch: found.branch,
      quota: found.quota,
      photo: found.documents?.photo,
      idProof: found.documents?.idProof,
      marksheet: found.documents?.marksheet,
    });

    setCandidate(found);
    message.success("Application data loaded successfully");
  };

  // Handle semester change
  const handleSemesterChange = (value) => {
    setSemester(value);
    const course = form.getFieldValue("course");
    const data = courseSemesterSubjects[course]?.[value];

    setSubjects(data?.core || []);
    setElectives(data?.electives || []);
    setPracticals(data?.practicals || []);

    form.setFieldsValue({
      subjects: [],
      electives: [],
      practicals: [],
    });
  };

  // Register candidate
  const onRegister = (values) => {
    setCandidate({ ...candidate, ...values });
    message.success("Registration completed successfully");
    setActiveTab("2");
  };

  // Generate enrollment number and save in localStorage
  const generateEnrollment = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    const enroll = `UNI-${year}-${random}`;

    setEnrollmentNo(enroll);
    message.success("Enrollment Number Generated Successfully");

    if (candidate?.appId) {
      const savedEnrollments = JSON.parse(localStorage.getItem("enrollments")) || {};
      savedEnrollments[candidate.appId] = enroll;
      localStorage.setItem("enrollments", JSON.stringify(savedEnrollments));
    }
  };

  // Load enrollment number from localStorage on candidate change
  useEffect(() => {
    if (candidate?.appId) {
      const savedEnrollments = JSON.parse(localStorage.getItem("enrollments")) || {};
      if (savedEnrollments[candidate.appId]) {
        setEnrollmentNo(savedEnrollments[candidate.appId]);
      }
    }
  }, [candidate]);

  // Download receipt
  const downloadReceipt = () => {
    // const fillingDate = new Date().toLocaleDateString("en-GB");
    if (!candidate || !enrollmentNo) {
      message.error("Enrollment not generated yet");
      return;
    }

    // const values = form.getFieldsValue();
    const win = window.open("", "_blank");

    win.document.write(`<html>...your receipt HTML...</html>`); // keep your previous receipt code
    win.document.close();
  };

  const tabHeader = (icon, title, status) => (
    <Row align="middle" gutter={8}>
      <Col>{icon}</Col>
      <Col>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <Tag color={status}>{status.toUpperCase()}</Tag>
      </Col>
    </Row>
  );

  return (
    <Card
      bordered={false}
      style={{
        width: "100%",
        maxWidth: 900,
        margin: "auto",
        borderRadius: 12,
        padding: "0 8px",
      }}
      title={
        <Row justify="space-between" align="middle">
          <Col>
            <span style={{ fontSize: 18, fontWeight: 600 }}>
              Pre-Examination Management
            </span>
          </Col>
          <Col>
            <Button
              type="primary"
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
            </Button>
          </Col>
        </Row>
      }
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        centered
        size="large"
        tabPosition={window.innerWidth < 768 ? "top" : "top"}
      >

        {/* TAB 1: Candidate Registration */}
        <Tabs.TabPane
          key="1"
          tab={tabHeader(<FormOutlined />, "Candidate Registration", candidate ? "green" : "blue")}
        >
          <Divider orientation="left">Fetch Application</Divider>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={24} md={16}>
              <Input
                placeholder="Enter Applicant ID (eg: APP2024001)"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onPressEnter={() => fetchApplication(searchId)}
              />
            </Col>
            <Col xs={24} sm={24} md={8}>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={() => fetchApplication(searchId)}
              >
                Fetch
              </Button>
            </Col>
          </Row>

          <Divider orientation="left">Candidate Details</Divider>
          <Form form={form} layout="vertical" onFinish={onRegister}>
            {/* FULL FORM START */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Registration Type" name="type" rules={[{ required: true }]}>
                  <Select disabled>
                    <Select.Option value="Fresh">Fresh</Select.Option>
                    <Select.Option value="Pre-filled">Pre-filled</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Full Name" name="fullName" rules={[{ required: true }]}>
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Email" name="email" rules={[{ required: true }]}>
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Mobile Number" name="mobile" rules={[{ required: true }]}>
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">Academic & Course Details</Divider>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Gender" name="gender"><Input disabled /></Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Date of Birth" name="dob"><Input disabled /></Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Qualification" name="qualification"><Input disabled /></Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Board / University" name="board"><Input disabled /></Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Year of Passing" name="year"><Input disabled /></Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Marks / CGPA" name="marks"><Input disabled /></Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Course" name="course"><Input disabled /></Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Branch" name="branch"><Input disabled /></Form.Item>
              </Col>
            </Row>

            <Form.Item label="Quota" name="quota"><Input disabled /></Form.Item>

            <Divider orientation="left">Semester & Subjects</Divider>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Semester" name="semester" rules={[{ required: true, message: "Please select semester" }]}>
                  <Select placeholder="Select Semester" onChange={handleSemesterChange}>
                    {Object.keys(courseSemesterSubjects[form.getFieldValue("course")] || {}).map((sem) => (
                      <Select.Option key={sem} value={sem}>Semester {sem}</Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Core Subjects" name="subjects" rules={[{ required: true, message: "Please select subjects" }]}>
                  <Select mode="multiple" placeholder="Select Subjects" disabled={!semester}>
                    {subjects.map((sub) => <Select.Option key={sub} value={sub}>{sub}</Select.Option>)}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Elective Papers" name="electives" rules={[{ required: true, message: "Select elective papers" }]}>
                  <Select mode="multiple" placeholder="Select Electives" disabled={!semester}>
                    {electives.map((el) => <Select.Option key={el} value={el}>{el}</Select.Option>)}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={24} md={12}>
                <Form.Item label="Practical Papers" name="practicals" rules={[{ required: practicals.length > 0 }]}>
                  <Select mode="multiple" placeholder="Select Practicals" disabled={!semester || practicals.length === 0}>
                    {practicals.map((pr) => <Select.Option key={pr} value={pr}>{pr}</Select.Option>)}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Button type="primary" size="large" htmlType="submit">
              Save & Continue →
            </Button>
            {/* FULL FORM END */}
          </Form>
        </Tabs.TabPane>

        {/* TAB 2: Enrollment */}
        <Tabs.TabPane key="2" disabled={!candidate} tab={tabHeader(<IdcardOutlined />, "Enrollment Number", enrollmentNo ? "green" : "orange")}>
          <Result
            status="info"
            title="Enrollment Generated For"
            subTitle={`${candidate?.fullName} (${candidate?.appId})`}
            extra={
              enrollmentNo ? <Tag color="green" style={{ fontSize: 18 }}>{enrollmentNo}</Tag>
                : <Button type="primary" onClick={generateEnrollment}>Generate Enrollment</Button>
            }
          />
        </Tabs.TabPane>

        {/* TAB 3: Receipt */}
        <Tabs.TabPane key="3" disabled={!enrollmentNo} tab={tabHeader(<IdcardOutlined />, "Receipt Download", enrollmentNo ? "green" : "gray")}>
          <Result
            status="success"
            title="Pre-Examination Receipt"
            subTitle="Download receipt with enrollment number"
            extra={<Button type="primary" onClick={downloadReceipt}>Download Receipt</Button>}
          />
        </Tabs.TabPane>

      </Tabs>
    </Card>
  );
};

export default CandidateRegistration;
