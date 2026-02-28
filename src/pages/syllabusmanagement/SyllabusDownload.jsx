import React, { useState, useEffect } from "react";
import { Card, Typography, List, Button, Select, Row, Col, Empty } from "antd";

const { Title } = Typography;
const { Option } = Select;

export default function SyllabusDownload() {
  const [syllabusData, setSyllabusData] = useState([]);
  const [branch, setBranch] = useState();
  const [semester, setSemester] = useState();
  const [course, setCourse] = useState();

  // ===== SAME DATA AS ADMIN =====
  const branches = [
    { id: "BTech", name: "B.Tech" },
    { id: "Bsc", name: "B.Sc" },
    { id: "Mba", name: "MBA" },
  ];

  const semesters = {
    BTech: [
      "Semester 1", "Semester 2", "Semester 3", "Semester 4",
      "Semester 5", "Semester 6", "Semester 7", "Semester 8"
    ],
    Bsc: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
    Mba: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
  };

  const coursesByBranch = {
    BTech: [
      { value: "CSE", label: "Computer Science and Engineering" },
      { value: "AI_DS", label: "Artificial Intelligence and Data Science" },
      { value: "IT", label: "Information Technology" },
      { value: "ECE", label: "Electronics and Communication Engineering" },
      { value: "MECH", label: "Mechanical Engineering" },
      { value: "CE", label: "Civil Engineering" },
      { value: "EC", label: "Electrical Engineering" },
      { value: "CHEM", label: "Chemical Engineering" },
    ],
    Bsc: [
      { value: "CS", label: "B.Sc Computer Science" },
      { value: "IT", label: "B.Sc Information Technology" },
      { value: "MATH", label: "B.Sc Mathematics" },
      { value: "PHY", label: "B.Sc Physics" },
      { value: "CHEM", label: "B.Sc Chemistry" },
      { value: "BOT", label: "B.Sc Botany" },
      { value: "ZOO", label: "B.Sc Zoology" },
      { value: "BIOTECH", label: "B.Sc Biotechnology" },
    ],
    Mba: [
      { value: "HRM", label: "Human Resource Management" },
      { value: "FIN", label: "Finance" },
      { value: "MKT", label: "Marketing" },
      { value: "OM", label: "Operations Management" },
      { value: "BA", label: "Business Analytics" },
      { value: "IT", label: "Information Technology" },
      { value: "SM", label: "Strategic Management" },
      { value: "E", label: "Entrepreneurship" },
    ],
  };

  // Load syllabus uploaded by admin
  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem("syllabusData")) || [];
    setSyllabusData(storedData.filter((s) => s.publish));
  }, []);

  const filteredSyllabus = syllabusData.filter(
    (s) =>
      (!branch || s.branch === branch) &&
      (!semester || s.semester === semester) &&
      (!course || s.course === course)
  );

  return (
    <Card
      title={<Title level={4} style={{ margin: 0 }}>Download Syllabus</Title>}
      style={{
        width: "100%",
        maxWidth: 900,
        margin: "20px auto",
        borderRadius: 10,
        padding: "0 10px",
      }}
    >
      {/* Filters */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Branch */}
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Select Branch"
            style={{ width: "100%" }}
            value={branch}
            onChange={(value) => {
              setBranch(value);
              setSemester(undefined);
              setCourse(undefined);
            }}
            allowClear
          >
            {branches.map((b) => (
              <Option key={b.id} value={b.id}>{b.name}</Option>
            ))}
          </Select>
        </Col>

        {/* Semester */}
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Select Semester"
            style={{ width: "100%" }}
            value={semester}
            onChange={(value) => {
              setSemester(value);
              setCourse(undefined);
            }}
            allowClear
            disabled={!branch}
          >
            {branch && semesters[branch].map((sem) => (
              <Option key={sem} value={sem}>{sem}</Option>
            ))}
          </Select>
        </Col>

        {/* Course */}
        <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="Select Course"
            style={{ width: "100%" }}
            value={course}
            onChange={setCourse}
            allowClear
            disabled={!branch || !semester}
          >
            {branch && coursesByBranch[branch].map((c) => (
              <Option key={c.value} value={c.value}>{c.label}</Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* Syllabus List */}
      {filteredSyllabus.length === 0 ? (
        <Empty description="No syllabus available" />
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={filteredSyllabus}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button
                  type="primary"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = item.fileUrl;
                    link.download = `${item.courseLabel}_${item.semester}.pdf`;
                    link.click();
                  }}
                >
                  Download PDF
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={item.courseLabel}
                description={`${item.branch} | ${item.semester}`}
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
}
