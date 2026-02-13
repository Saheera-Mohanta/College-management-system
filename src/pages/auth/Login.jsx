import React, { useState } from "react";
import { Card, Form, Input, Button, Typography, Select, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import loginBg from "../../assets/images/admin-bg.jpeg";

const { Title, Text } = Typography;
const { Option } = Select;

// ✅ BACKGROUND CONTAINER
const containerStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundImage: `url(${loginBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  padding: "16px",
};

// ✅ GLASS CARD
const cardStyle = {
  maxWidth: 500,
  width: "100%",
  borderRadius: 16,
  boxShadow: "0 6px 25px rgba(0,0,0,0.35)",
  padding: "40px",
  backdropFilter: "blur(10px)",
  backgroundColor: "rgba(255,255,255,0.15)",
};

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = (values) => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      const users = JSON.parse(localStorage.getItem("users") || "{}");
      const user = users[values.email];

      if (!user || user.role !== values.role) {
        message.error("User not found!");
        return;
      }

      if (user.password !== values.password) {
        message.error("Incorrect password!");
        return;
      }

      // ✅ STORE LOGIN INFO
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          name: user.name,
          email: user.email,
          role: user.role,
        })
      );
      localStorage.setItem("auth", "true");
      localStorage.setItem("role", user.role);

      message.success("Login successful!");

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "teacher") {
        navigate("/teacher/dashboard");
      } else {
        navigate("/dashboard"); // student
      }

    }, 1000);
  };

  return (
    // ✅ APPLY BACKGROUND STYLE HERE
    <div style={containerStyle}>
      <Card style={cardStyle}>
        <Title level={3} style={{ textAlign: "center", marginBottom: 24, color: "#fff" }}>
          Login
        </Title>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="role"
            label={<Text style={{ color: "#fff" }}>Login As</Text>}
            rules={[{ required: true }]}
          >
            <Select placeholder="Select role">
              <Option value="student">Student</Option>
              <Option value="admin">Admin</Option>
              <Option value="teacher">Teacher</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="email"
            label={<Text style={{ color: "#fff" }}>Email</Text>}
            rules={[{ required: true, type: "email" }]}
          >
            <Input prefix={<UserOutlined />} />
          </Form.Item>

          <Form.Item
            name="password"
            label={<Text style={{ color: "#fff" }}>Password</Text>}
            rules={[{ required: true }]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
            style={{ marginBottom: 12 }}
          >
            Login
          </Button>

          {/* ✅ REGISTRATION LINK */}
          <Text style={{ display: "block", textAlign: "center", color: "#fff" }}>
            Don’t have an account?{" "}
            <Text
              strong
              style={{ color: "#00d4ff", cursor: "pointer" }}
              onClick={() => navigate("/register")}
            >
              Go to Registration
            </Text>

            <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/reset-password")}>
              Forgot Password?
            </Button>
          </Text>

        </Form>
      </Card>
    </div>
  );
}