import React from "react";
import { Card, Row, Col, Typography, Button, Tag, Alert } from "antd";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  UserOutlined,
  TeamOutlined,
  FileTextOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function TeacherDashboard() {
  const navigate = useNavigate();

  /* ===================== LOAD DATA ===================== */
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // 🔐 role protection (MINIMUM ADD)
  if (!currentUser || currentUser.role !== "teacher") {
    return (
      <Alert
        type="error"
        message="Unauthorized Access"
        showIcon
        style={{ margin: 40 }}
      />
    );
  }

  // ✅ SAFE NAME (MINIMUM ADD)
  const teacherName = currentUser.name || "Teacher";

  const today = dayjs().format("DD MMM YYYY");

  /* ===================== JSX ===================== */
  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fa" }}>
      {/* ================= HEADER ================= */}
      <div
        style={{
          background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
          padding: "50px 32px",
          color: "#fff",
        }}
      >
        <Title level={2} style={{ color: "#fff", marginBottom: 6 }}>
          Welcome, {teacherName}

        </Title>

        <Text style={{ color: "#d6e4ff", fontSize: 16 }}>
          Teacher Dashboard – ABC University
        </Text>

        <div style={{ marginTop: 12 }}>
          <Tag color="blue">Teacher Access</Tag>
          <Tag color="green">Academic Panel</Tag>
          <Tag color="gold">{today}</Tag>
        </div>
      </div>

      {/* ================= QUICK ACTIONS ================= */}
      <div style={{ padding: 32 }}>
        <Row gutter={[24, 24]}>
          {[
            {
              icon: <UserOutlined />,
              title: "My Profile",
              text: "View & Update Profile",
              route: "/teacher/profile",
              color: "#1677ff",
            },
            {
              icon: <TeamOutlined />,
              title: "My Students",
              text: "Course / Branch Wise Students",
              route: "/teacher/students",
              color: "#52c41a",
            },
            {
              icon: <FileTextOutlined />,
              title: "Marks Entry",
              text: "Upload & Verify Marks",
              route: "/teacher/marks-entry",
              color: "#fa8c16",
            },
            {
              icon: <BarChartOutlined />,
              title: "Reports",
              text: "Result & Attendance Reports",
              route: "/teacher/reports",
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

        {/* ================= NOTICE PANEL ================= */}
        <Row justify="center" style={{ marginTop: 32 }}>
          <Col xs={24} md={12} lg={10}>
            <Card style={{ borderRadius: 16 }}>
              <Title level={4}>Important Notices</Title>
              <Text>
                Please complete academic tasks within the given timeline.
              </Text>

              <Alert
                type="info"
                showIcon
                message="Marks Submission Reminder"
                description="Ensure all internal and external marks are uploaded before deadline."
                style={{ marginTop: 16 }}
              />

              <Alert
                type="success"
                showIcon
                message="Exam Evaluation Active"
                description="Answer script evaluation is currently in progress."
                style={{ marginTop: 16 }}
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}