import React from "react";
import { Card, Row, Col, Typography, Button, Tag, Alert } from "antd";
import { useNavigate, Link } from "react-router-dom";
import dayjs from "dayjs";
import {
  UserOutlined,
  FileDoneOutlined,
  DollarOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;
const normalize = (val = "") =>
  val
    .toString()
    .replace(/[-.\s]/g, "")
    .toLowerCase();

export default function StudentDashboard() {
  const navigate = useNavigate();

  /* ===================== LOAD DATA ===================== */
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const applications = JSON.parse(localStorage.getItem("applications")) || [];
  const examControls = JSON.parse(localStorage.getItem("examControls")) || [];
  const examForms = JSON.parse(localStorage.getItem("examForms")) || [];
  const publishedResults = JSON.parse(localStorage.getItem("publishedResults")) || [];

  const student = applications.find((a) => a.email === currentUser?.email);

  if (!student) {
    return (
      <Alert
        type="error"
        message="Student record not found"
        showIcon
        style={{ margin: 40 }}
      />
    );
  }

  const studentSemester = student.semester;

  const studentForm = examForms.find((f) => f.appId === student.appId);

  const studentResult = publishedResults.find((r) => {
    return (
      normalize(r.course) === normalize(student.course) &&
      normalize(r.branch) === normalize(student.branch) &&
      normalize(r.semester) === normalize(student.semester)
    );
  });

  const examControl = examControls.find(
    (e) =>
      normalize(e.course) === normalize(student.course) &&
      normalize(e.branch || "") === normalize(student.branch || "") &&
      normalize(e.semester).includes(normalize(student.semester)),
  );

  const today = dayjs().startOf("day").valueOf();

  const hasSubmittedForm = !!studentForm;

  const examStart = examControl
    ? dayjs(examControl.examStartDate).startOf("day").valueOf()
    : null;

  const examEnd = examControl
    ? dayjs(examControl.examEndDate).endOf("day").valueOf()
    : null;

  const examNotOpened = examControl && !hasSubmittedForm && today < examStart;

  const canFillExam =
    examControl && !hasSubmittedForm && today >= examStart && today <= examEnd;

  /* ===================== JSX ===================== */
  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fa" }}>
      {/* ================= HEADER ================= */}
      <div
        style={{
          background: "linear-gradient(135deg, #1f1c2c, #928dab)",
          padding: "50px 32px",
          color: "#fff",
        }}
      >
        <Title level={2} style={{ color: "#fff", marginBottom: 6 }}>
          Welcome, {student.fullName}
        </Title>
        <Text style={{ color: "#e0e0ff", fontSize: 16 }}>
          Student Dashboard – MBM University
        </Text>

        <div style={{ marginTop: 12 }}>
          <Tag color="gold">Session 2025–26</Tag>
          <Tag color="green">Student Access</Tag>
          <Tag color="blue">
            {student.course} – {student.branch}
          </Tag>
          <Tag color="purple">{studentSemester}</Tag>
        </div>
      </div>

      {/* ================= QUICK ACTIONS ================= */}
      <div style={{ padding: 32 }}>
        <Row gutter={[24, 24]}>
          {[
            {
              icon: <UserOutlined />,
              title: "View Profile",
              text: "Personal & Academic Details",
              route: "/student/profile",
              color: "#1677ff",
            },
            {
              icon: <FileDoneOutlined />,
              title: "My Marks",
              text: "View Exam Results",
              route: "/student/marks",
              color: "#52c41a",
            },
            {
              icon: <DollarOutlined />,
              title: "Pay Fees",
              text: "Hostel & Mess Fees",
              route: "/student/fees",
              color: "#fa8c16",
            },
            {
              icon: <BarChartOutlined />,
              title: "Reports",
              text: "Academic & Finance Reports",
              route: "/student/reports",
              color: "#722ed1",
            },
          ].map((item, i) => (
            <Col xs={24} md={6} key={i}>
              <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
                {React.cloneElement(item.icon, {
                  style: { fontSize: 34, color: item.color },
                })}
                <Title level={4}>{item.title}</Title>
                <Text>{item.text}</Text>
                <br />
                <Button
                  type="primary"
                  style={{ marginTop: 14 }}
                  onClick={() => navigate(item.route)}
                >
                  Open
                </Button>
              </Card>
            </Col>
          ))}
        </Row>

        {/* ================= NOTICE & EXAM FORM ================= */}
        <Row justify="center" style={{ marginTop: 32 }}>
          <Col xs={24} md={12} lg={10}>
            <Card style={{ borderRadius: 16 }}>
              <Title level={4}>Notices </Title>
              <Text>Please stay updated with university notifications.</Text>

              {/* Exam control not created */}
              {!examControl && (
                <Alert
                  type="warning"
                  showIcon
                  message="Exam form is not available yet"
                  description="Please wait for the examination department to open the exam form."
                  style={{ marginTop: 16 }}
                />
              )}

              {/* Exam will open soon */}
              {examNotOpened && (
                <Alert
                  type="info"
                  showIcon
                  message="Exam form will open soon"
                  description={`Opening Date: ${examControl.examStartDate}`}
                  style={{ marginTop: 16 }}
                />
              )}

              {/* Exam open */}
              {canFillExam && (
                <Alert
                  type="success"
                  showIcon
                  message="Exam Form is Open"
                  description={
                    <>
                      <Text>
                        Window:{" "}
                        <strong>
                          {examControl.examStartDate} →{" "}
                          {examControl.examEndDate}
                        </strong>
                      </Text>
                      <br />
                      <Link to="/student/examform">Open Exam Form</Link>
                    </>
                  }
                  style={{ marginTop: 16 }}
                />
              )}

              {/* Payment pending */}
              {studentForm && studentForm.paymentStatus === "PENDING" && (
                <Alert
                  type="warning"
                  showIcon
                  message="Exam form submitted, payment pending"
                  description={
                    <Link
                      to="/student/examform"
                      state={{ openPaymentModal: true }}
                    >
                      Complete Payment
                    </Link>
                  }
                  style={{ marginTop: 16 }}
                />
              )}

              {/* Admit card approved */}
              {studentForm &&
                studentForm.paymentStatus === "PAID" &&
                studentForm.status === "ADMIT_APPROVED" && (
                  <Alert
                    type="success"
                    showIcon
                    banner
                    message="📢 Admit Card Approved"
                    description={
                      <>
                        <Text strong>Your admit card is ready.</Text>
                        <br />
                        <Link to="/student/admit-card">
                          👉 Download Admit Card
                        </Link>
                      </>
                    }
                    style={{ marginTop: 16 }}
                  />
                )}

              {/* ================= RESULT PUBLISHED ================= */}
              {studentResult && (
                <Alert
                  type="success"
                  showIcon
                  banner
                  message="🎉 Semester Result Published"
                  description={
                    <>
                      <Text strong>Your semester result has been published.</Text>
                      <br />
                      <Link to="/student/marks">
                        👉 Click here to view your result
                      </Link>
                    </>
                  }
                  style={{ marginTop: 16 }}
                />
              )}

            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
