import React, { useEffect, useState } from "react";
import {
  Card,
  Button,
  Typography,
  Progress,
  Tag,
  Space,
  message,
} from "antd";
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

/* ===============================
   SESSION CONFIG
================================ */
const SESSION_DURATION = 5 * 60; // 5 minutes (seconds)

const StudentAttendance = () => {
  const [secondsLeft, setSecondsLeft] = useState(SESSION_DURATION);
  const [marked, setMarked] = useState(false);
  const [loading, setLoading] = useState(false);

  /* ===============================
     COUNTDOWN TIMER
  ================================ */
  useEffect(() => {
    if (secondsLeft <= 0 || marked) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, marked]);

  /* ===============================
     MARK ATTENDANCE
  ================================ */
  const markAttendance = () => {
    setLoading(true);

    setTimeout(() => {
      setMarked(true);
      setLoading(false);
      message.success("Attendance marked successfully ✅");
    }, 800);
  };

  const progress =
    ((SESSION_DURATION - secondsLeft) / SESSION_DURATION) * 100;

  return (
    <Card
      style={{
        maxWidth: 420,
        margin: "auto",
        borderRadius: 12,
      }}
      headStyle={{
        background: "linear-gradient(90deg,#1677ff,#4096ff)",
        color: "#fff",
        borderRadius: "12px 12px 0 0",
      }}
      title="📘 Live Attendance"
    >
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        {/* SUBJECT INFO */}
        <div>
          <Title level={5}>Subject: DBMS</Title>
          <Text type="secondary">Faculty: Dr. Sharma</Text>
        </div>

        {/* TIMER */}
        <Space>
          <ClockCircleOutlined />
          <Text>
            Time Left:
            <Tag color="blue">
              {Math.floor(secondsLeft / 60)}:
              {(secondsLeft % 60).toString().padStart(2, "0")}
            </Tag>
          </Text>
        </Space>

        {/* PROGRESS */}
        <Progress
          percent={Math.round(progress)}
          status={marked ? "success" : "active"}
        />

        {/* ACTION BUTTON */}
        <Button
          type="primary"
          block
          size="large"
          icon={marked && <CheckCircleOutlined />}
          loading={loading}
          disabled={marked || secondsLeft <= 0}
          onClick={markAttendance}
        >
          {marked ? "Attendance Marked" : "Mark Attendance"}
        </Button>

        {/* STATUS MESSAGE */}
        {secondsLeft <= 0 && !marked && (
          <Text type="danger">
            ❌ Attendance session closed
          </Text>
        )}
      </Space>
    </Card>
  );
};

export default StudentAttendance;
