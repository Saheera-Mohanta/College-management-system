import React, { useState } from "react";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Table,
  Card,
  Row,
  Col,
  Divider,
  Typography,
  Select,
} from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

const getOrdinal = (num) => {
  const suffixes = ["th", "st", "nd", "rd"];
  const value = num % 100;
  return (
    num +
    (suffixes[(value - 20) % 10] ||
      suffixes[value] ||
      suffixes[0])
  );
};

const Marksheet = () => {
  const [studentInfo, setStudentInfo] = useState(null);
  const [marks, setMarks] = useState([]);
  const [issueDate, setIssueDate] = useState("");
  const [resultNo, setResultNo] = useState("");

  const subjects = [
    { code: "MTH101", name: "Mathematics", theoryFM: 80, practicalFM: 20 },
    { code: "PHY101", name: "Physics", theoryFM: 70, practicalFM: 30 },
    { code: "CHE101", name: "Chemistry", theoryFM: 70, practicalFM: 30 },
    { code: "BIO101", name: "Biology", theoryFM: 70, practicalFM: 30 },
    { code: "SSC101", name: "Social Science", theoryFM: 80, practicalFM: 20 },
  ];

  const columns = [
    { title: "Subject Code", dataIndex: "code", align: "center" },
    { title: "Name of the Subject", dataIndex: "subject" },
    { title: "Theory", dataIndex: "theory", align: "center" },
    { title: "Practical", dataIndex: "practical", align: "center" },
    { title: "Full Marks", dataIndex: "fullMarks", align: "center" },
    { title: "Total", dataIndex: "total", align: "center" },
    { title: "Grade", dataIndex: "grade", align: "center" },
  ];

  const calculateGrade = (percentage) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
  };

  const onFinish = (values) => {
    const today = new Date();
    setIssueDate(today.toLocaleDateString("en-GB"));

    const year = today.getFullYear();
    const msNo = Math.floor(100000 + Math.random() * 900000);

    setResultNo(
      `MBM/${values.course}/MARK/SEM-${values.semester}/${year}/${msNo}`
    );

    setStudentInfo(values);

    const data = subjects.map((sub) => {
      const theory = values[`${sub.code}_theory`] || 0;
      const practical = values[`${sub.code}_practical`] || 0;
      const total = theory + practical;
      const fullMarks = sub.theoryFM + sub.practicalFM;
      const percentage = (total / fullMarks) * 100;

      return {
        code: sub.code,
        subject: sub.name,
        theory,
        practical,
        fullMarks,
        total,
        grade: calculateGrade(percentage),
      };
    });

    setMarks(data);
  };

  const grandTotal = marks.reduce((sum, m) => sum + m.total, 0);
  const totalFullMarks = marks.reduce((sum, m) => sum + m.fullMarks, 0);
  const percentage = totalFullMarks
    ? (grandTotal / totalFullMarks) * 100
    : 0;

  return (
    <div style={{ maxWidth: 1000, margin: "auto", padding: 30 }}>
      {/* FORM */}
      <Card style={{ marginBottom: 40 }}>
        <Title level={3} align="center">
          Enter Student & Marks Details
        </Title>

        <Form layout="vertical" onFinish={onFinish}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="registrationNumber"
                label="Registration Number"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Student Name"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="course" label="Course" rules={[{ required: true }]}>
                <Select>
                  <Option value="BSc">B.Sc</Option>
                  <Option value="BA">B.A</Option>
                  <Option value="BCom">B.Com</Option>
                  <Option value="BTech">B.Tech</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="branch" label="Branch" rules={[{ required: true }]}>
                <Select>
                  <Option value="Computer Science">Computer Science</Option>
                  <Option value="Physics">Physics</Option>
                  <Option value="Commerce">Commerce</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="semester"
                label="Semester"
                rules={[{ required: true }]}
              >
                <Select>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <Option key={s} value={s}>
                      Semester {s}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider>Marks Entry</Divider>

          {subjects.map((s) => (
            <Row gutter={16} key={s.code}>
              <Col span={12}>
                <Form.Item
                  label={`${s.name} (Theory)`}
                  name={`${s.code}_theory`}
                >
                  <InputNumber
                    min={0}
                    max={s.theoryFM}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={`${s.name} (Practical)`}
                  name={`${s.code}_practical`}
                >
                  <InputNumber
                    min={0}
                    max={s.practicalFM}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            </Row>
          ))}

          <Button type="primary" htmlType="submit" block>
            Generate Result
          </Button>
        </Form>
      </Card>

      {/* MARKSHEET */}
      {studentInfo && (
        <Card bordered>
          <div style={{ border: "3px solid black", padding: 6 }}>
            <div style={{ border: "1.5px solid black", padding: 20 }}>
              <Row>
                <Col span={12}>
                  <Text strong>Issue Date:</Text> {issueDate}
                </Col>
                <Col span={12} style={{ textAlign: "right" }}>
                  <Text strong>No:</Text> {resultNo}
                </Col>
              </Row>

              <Row justify="center" align="middle" style={{ marginTop: 20 }}>
                <img
                  src="/mbm-logo.png"
                  alt="MBM University Logo"
                  style={{ width: 60, marginRight: 12 }}
                />
                <Title level={2} style={{ margin: 0 }}>
                  Mugneeram Bangur Memorial University, Jodhpur
                </Title>
              </Row>

              <Text align="center" style={{ display: "block", fontWeight: "bold" }}>
                MARKS STATEMENT
              </Text>

              <Text
                align="center"
                style={{ display: "block", fontWeight: "bold" }}
              >
                {studentInfo.course} {getOrdinal(studentInfo.semester)} Semester
                Examination – {new Date().getFullYear()}
              </Text>

              <Divider />

              <Table
                dataSource={marks}
                columns={columns}
                pagination={false}
                rowKey="code"
                bordered
              />

              <Divider />

              {/* ✅ RIGHT SIDE SUMMARY (ADDED LOGIC ONLY) */}
              <Row>
                <Col span={24} style={{ textAlign: "right" }}>
                  <Text strong>Grand Total:</Text> {grandTotal}
                  <br />
                  <Text strong>Percentage:</Text> {percentage.toFixed(2)}%
                  <br />
                  <Text strong>Result:</Text>{" "}
                  <span style={{ color: percentage >= 33 ? "green" : "red" }}>
                    {percentage >= 33 ? "PASS" : "FAIL"}
                  </span>
                </Col>
              </Row>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Marksheet;