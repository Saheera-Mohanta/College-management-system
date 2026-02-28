import React, { useEffect, useMemo, useState } from "react";
import { Card, Row, Col, Select, Typography, List, Button, message } from "antd";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;
const { Option } = Select;

const ResultProcessing = () => {
  const [coursesData, setCoursesData] = useState([]);
  const [examPayments, setExamPayments] = useState([]);

  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [semester, setSemester] = useState(null);

  // ✅ ADDED (already correct)
  const navigate = useNavigate();

  /* ✅ FETCH FROM localStorage */
  useEffect(() => {
    const courses = localStorage.getItem("courses");
    const payments = localStorage.getItem("examFeePayments");

    if (courses) setCoursesData(JSON.parse(courses));
    if (payments) setExamPayments(JSON.parse(payments));
  }, []);

  /* ✅ COURSE LIST */
  const courseOptions = useMemo(() => {
    return [...new Set(coursesData.map(c => c.courseName))];
  }, [coursesData]);

  /* ✅ BRANCH LIST */
  const branchOptions = useMemo(() => {
    return coursesData
      .filter(c => c.courseName === course)
      .map(c => c.branch);
  }, [coursesData, course]);

  /* ✅ SELECTED COURSE + BRANCH RECORD */
  const selectedRecord = useMemo(() => {
    return coursesData.find(
      c => c.courseName === course && c.branch === branch
    );
  }, [coursesData, course, branch]);

  /* ✅ SEMESTER LIST */
  const semesterOptions = useMemo(() => {
    if (!selectedRecord?.semesters) return [];
    return Object.keys(selectedRecord.semesters).sort(
      (a, b) => Number(a) - Number(b)
    );
  }, [selectedRecord]);

  /* ✅ STUDENT LIST */
  const studentList = useMemo(() => {
    if (!course || !branch || !semester) return [];

    return examPayments.filter(
      p =>
        p.course === course &&
        p.branch === branch &&
        p.paymentStatus === "PAID" &&
        p.semester === `Sem-${semester}`
    );
  }, [examPayments, course, branch, semester]);

  /* ✅ VIEW BUTTON LOGIC (ADDED ONLY THIS PART) */
  const handleView = (student) => {
    // 🔹 Student basic info
    const studentInfo = {
      name: student.studentName,
      registrationNumber: student.registrationNumber || "NA",
      course,
      branch,
      semester,
    };

    // 🔹 Get subjects from coursesData (localStorage)
    const courseRecord = coursesData.find(
      c => c.courseName === course && c.branch === branch
    );

    const semesterSubjects =
      courseRecord?.semesters?.[semester] || [];

    // 🔹 Convert subjects → marksheet format
    const marks = semesterSubjects.map(sub => ({
      code: sub.code,
      subject: sub.name,
      subjectType: sub.subjectType,
      fullMarks: sub.subjectType === "Practical" ? 50 : 100,
      grade: "—", // later calculated
    }));

    navigate("/teacher/marksheet", {
      state: { studentInfo, marks },
    });
  };

  const handleDownload = (student) => {
    // 🔹 Student basic info
    const studentInfo = {
      name: student.studentName,
      registrationNumber: student.registrationNumber || "NA",
      course,
      branch,
      semester,
    };


    // 🔹 Get subjects from coursesData (localStorage)
    const courseRecord = coursesData.find(
      c => c.courseName === course && c.branch === branch
    );

    const semesterSubjects =
      courseRecord?.semesters?.[semester] || [];

    // 🔹 Convert subjects → marksheet format
    const marks = semesterSubjects.map(sub => ({
      code: sub.code,
      subject: sub.name,
      subjectType: sub.subjectType,
      fullMarks: sub.subjectType === "Practical" ? 50 : 100,
      grade: "—",
    }));

    // 🔹 Navigate to SAME MarkSheet page
    navigate("/teacher/marksheet", {
      state: { studentInfo, marks },
    });
  };

  const handlePublishResult = () => {
    if (!studentList.length) {
      message.warning("No students available to publish.");
      return;
    }

    const existingResults =
      JSON.parse(localStorage.getItem("publishedResults")) || [];

    // 🔎 Check if already published for same course + branch + semester
    const alreadyPublished = existingResults.some(
      (result) =>
        result.course === course &&
        result.branch === branch &&
        result.semester === semester
    );

    if (alreadyPublished) {
      message.warning("Result already published for this course.");
      return;
    }

    // ✅ Create new publish records
    const newPublishedResults = studentList.map((student) => ({
      studentName: student.studentName,
      registrationNumber: student.registrationNumber || "NA",
      course,
      branch,
      semester,
      publishedAt: new Date().toISOString(),
      resultStatus: "PUBLISHED",
    }));

    const updatedResults = [...existingResults, ...newPublishedResults];

    localStorage.setItem(
      "publishedResults",
      JSON.stringify(updatedResults)
    );

    message.success("Result Published Successfully!");
  };

  return (
    <Card
      style={{
        borderRadius: 16,
        boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
        overflow: "hidden",
        padding: 0,
      }}
      bodyStyle={{ padding: 0 }}
    >
      {/* 🔵 Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #212529, #343a40)",
          padding: "25px 30px",
          color: "white",
        }}
      >
        <Title
          level={3}
          style={{
            color: "white",
            margin: 0,
            wordBreak: "break-word",
          }}
        >
          Result Processing Panel
        </Title>
        <div style={{ opacity: 0.9 }}>
          Manage and generate semester results easily
        </div>
      </div>

      <div style={{ padding: 25 }}>
        {/* 🔷 Filter Section */}
        <Card
          style={{
            borderRadius: 14,
            background: "#f8f9fa",
            border: "1px solid #e9ecef",
            marginBottom: 25,
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={24} md={8}>
              <div style={{ fontWeight: 600, marginBottom: 6, color: "#444" }}>
                🎓 Select Course
              </div>
              <Select
                size="large"
                placeholder="Choose Course"
                style={{ width: "100%" }}
                value={course}
                onChange={(v) => {
                  setCourse(v);
                  setBranch(null);
                  setSemester(null);
                }}
              >
                {courseOptions.map(c => (
                  <Option key={c} value={c}>
                    {c}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={24} md={8}>
              <div style={{ fontWeight: 600, marginBottom: 6, color: "#444" }}>
                🏫 Select Branch
              </div>
              <Select
                size="large"
                placeholder="Choose Branch"
                style={{ width: "100%" }}
                value={branch}
                disabled={!course}
                onChange={(v) => {
                  setBranch(v);
                  setSemester(null);
                }}
              >
                {branchOptions.map(b => (
                  <Option key={b} value={b}>
                    {b}
                  </Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={24} md={8}>
              <div style={{ fontWeight: 600, marginBottom: 6, color: "#444" }}>
                📚 Select Semester
              </div>
              <Select
                size="large"
                placeholder="Choose Semester"
                style={{ width: "100%" }}
                value={semester}
                disabled={!branch}
                onChange={setSemester}
              >
                {semesterOptions.map(sem => (
                  <Option key={sem} value={sem}>
                    Semester {sem}
                  </Option>
                ))}
              </Select>
            </Col>
          </Row>
        </Card>

        {/* 🔷 Student Section */}
        {semester && (
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <span style={{ fontWeight: 600 }}>
                  👨‍🎓 Eligible Students (Fee Paid)
                </span>

                <Button
                  type="primary"
                  size="middle"
                  style={{
                    borderRadius: 6,
                    background: "#212529",
                    border: "none",
                  }}
                  onClick={handlePublishResult}
                >
                  Publish Result
                </Button>
              </div>
            }
            style={{
              borderRadius: 14,
              background: "#ffffff",
              border: "1px solid #e9ecef",
            }}
          >
            {studentList.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40 }}>
                <div style={{ fontSize: 18, color: "#aaa" }}>
                  No students found for selected filters
                </div>
              </div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={studentList}
                renderItem={(item, index) => (
                  <List.Item
                    style={{
                      borderRadius: 10,
                      marginBottom: 10,
                      padding: "12px 18px",
                      background: "#f8f9fa",
                      border: "1px solid #e9ecef",
                    }}
                    actions={[
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <Button
                          type="primary"
                          size="small"
                          style={{
                            borderRadius: 6,
                            background: "#343a40",
                            border: "none",
                          }}
                          onClick={() => handleView(item)}
                        >
                          View
                        </Button>

                        <Button
                          size="small"
                          style={{ borderRadius: 6 }}
                          onClick={() => handleDownload(item)}
                        >
                          Download
                        </Button>
                      </div>,
                    ]}
                  >
                    <div style={{ wordBreak: "break-word" }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 15,
                          color: "#333",
                        }}
                      >
                        {index + 1}. {item.studentName}
                      </div>
                      <div style={{ fontSize: 12, color: "#777" }}>
                        Registration No:{" "}
                        {item.registrationNumber || "N/A"}
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        )}
      </div>
    </Card>
  );
};

export default ResultProcessing;