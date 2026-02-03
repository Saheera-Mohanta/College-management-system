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

export default function StudentDashboard() {
  const navigate = useNavigate();

  // ------------------- STUDENT DATA -------------------
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const applications = JSON.parse(localStorage.getItem("applications")) || [];
  const examControls = JSON.parse(localStorage.getItem("examControls")) || [];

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

  // Make sure semester exists (default to "Sem 1" if missing)
  const studentSemester = student.semester || "Sem 1";

  const examControl = examControls.find(
    (e) => e.course === student.course && e.semester === studentSemester,
  );

  const today = dayjs().format("YYYY-MM-DD");

  // const examNotOpened = !examControl;
  // const examUpcoming = examControl && today < examControl.examStartDate;
  // const examClosed = examControl && today > examControl.examEndDate;
  // const canFillExam = examControl && today >= examControl.examStartDate && today <= examControl.examEndDate;
  // At the top of your StudentDashboard.jsx component
  const examForms = JSON.parse(localStorage.getItem("examForms")) || [];

  const studentForm = examForms.find((f) => f.appId === student.appId);

  const examNotOpened = new Date() < new Date(examControl.examStartDate);
  const examClosed = new Date() > new Date(examControl.examEndDate);
  const canFillExam = !studentForm && !examNotOpened && !examClosed;

  // ------------------- JSX -------------------
  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fa" }}>
      {/* HEADER */}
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

      {/* QUICK ACTIONS */}
      <div style={{ padding: 32 }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <UserOutlined style={{ fontSize: 34, color: "#1677ff" }} />
              <Title level={4}>View Profile</Title>
              <Text>Personal & Academic Details</Text>
              <br />
              <Button
                type="primary"
                style={{ marginTop: 14 }}
                onClick={() => navigate("/student/profile")}
              >
                Open
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <FileDoneOutlined style={{ fontSize: 34, color: "#52c41a" }} />
              <Title level={4}>My Marks</Title>
              <Text>View Exam Results</Text>
              <br />
              <Button
                type="primary"
                style={{ marginTop: 14 }}
                onClick={() => navigate("/student/marks")}
              >
                View
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <DollarOutlined style={{ fontSize: 34, color: "#fa8c16" }} />
              <Title level={4}>Pay Fees</Title>
              <Text>Hostel & Mess Fees</Text>
              <br />
              <Button
                type="primary"
                style={{ marginTop: 14 }}
                onClick={() => navigate("/student/fees")}
              >
                Pay
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <BarChartOutlined style={{ fontSize: 34, color: "#722ed1" }} />
              <Title level={4}>Reports</Title>
              <Text>Academic & Finance Reports</Text>
              <br />
              <Button
                type="primary"
                style={{ marginTop: 14 }}
                onClick={() => navigate("/student/reports")}
              >
                View
              </Button>
            </Card>
          </Col>
        </Row>

        {/* NOTICE + EXAM FORM */}
        <Row justify="center" style={{ marginTop: 32 }}>
          <Col xs={24} md={12} lg={10}>
            <Card style={{ borderRadius: 16 }}>
              <Title level={4}>Notices & Exam Form</Title>
              <Text>Please stay updated with university notifications.</Text>

              {/* ===== Exam not opened yet ===== */}
              {examNotOpened && (
                <Alert
                  type="warning"
                  message="Exam form is not allowed for your course/semester yet"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}

              {/* ===== Exam will open soon ===== */}
              {!studentForm && !examNotOpened && !examClosed && (
                <Alert
                  type="info"
                  message={`Exam form will open on ${examControl.examStartDate}`}
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}

              {/* ===== Exam closed ===== */}
              {examClosed && !studentForm && (
                <Alert
                  type="error"
                  message="Exam form submission is closed"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}

              {/* ===== Can fill exam ===== */}
              {canFillExam && examControl?.examStartDate && (
                <Alert
                  type="success"
                  showIcon
                  message="Exam Form is Open"
                  description={
                    <div style={{ marginTop: 8 }}>
                      <Text>
                        Exam Window:{" "}
                        <strong>
                          {examControl.examStartDate} to{" "}
                          {examControl.examEndDate}
                        </strong>
                      </Text>
                      <br />
                      <Link to="/student/examform">Open Exam Form</Link>
                    </div>
                  }
                />
              )}

              {/* ===== Form submitted but payment pending ===== */}
              {studentForm && studentForm.paymentStatus === "PENDING" && (
                <Alert
                  type="warning"
                  showIcon
                  message="Your exam form is submitted but payment is pending"
                  description={
                    <Link
                      to="/student/examform"
                      state={{ openPaymentModal: true }} // 🔑 pass state
                      style={{
                        color: "#1890ff",
                        fontWeight: 500,
                        textDecoration: "underline",
                      }}
                    >
                      Complete Payment Here
                    </Link>
                  }
                  style={{ marginTop: 16 }}
                />
              )}

              {/* ===== Payment done, waiting for admit card ===== */}
              {/* ===== NOTICE: Admit Card Available ===== */}
{studentForm &&
  studentForm.paymentStatus === "PAID" &&
  studentForm.status === "ADMIT_APPROVED" && (
    <Alert
      type="success"
      showIcon
      banner
      message="📢 Important Notice"
      description={
        <div style={{ marginTop: 8 }}>
          <Text strong>
            Your Admit Card has been approved by the Examination Department.
          </Text>
          <br />
          <Text type="secondary">
            Please download and print your admit card before the examination.
          </Text>
          <br />
       <Link
  to="/admin/exampayments"
  state={{ openModal: true, fromStudent: true }}   // 🔑 flags
  style={{
    display: "inline-block",
    marginTop: 10,
    color: "#1677ff",
    fontWeight: 600,
    textDecoration: "underline",
  }}
>
  👉 Download Admit Card
</Link>


        </div>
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
