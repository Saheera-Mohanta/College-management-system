import React, { useState } from "react";
import { Card, Form, Input, Button, Typography, Select, message } from "antd";
import { UserOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import loginBg from "../../assets/images/admin-bg.jpeg";

const { Title, Text } = Typography;
const { Option } = Select;

const containerStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundImage: `url(${loginBg})`, // make sure this image is in public folder
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  padding: "16px",
};

const cardStyle = {
  maxWidth: 500, // extended width
  width: "100%",
  height: "700px",
  borderRadius: 16,
  boxShadow: "0 6px 25px rgba(0,0,0,0.35)", // stronger shadow
  padding: "40px", // more padding
  backdropFilter: "blur(10px)", // frosted glass effect
  backgroundColor: "rgba(255,255,255,0.12)",
  color: "#fff",
};

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = (values) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const users = JSON.parse(localStorage.getItem("users") || "{}");

      if (users[values.email]) {
        message.error("Email is already registered!");
        return;
      }

      users[values.email] = {
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
      };
      localStorage.setItem("users", JSON.stringify(users));
      message.success("Registration successful!");
      navigate("/login");
    }, 1500);
  };

  return (
    <div style={containerStyle}>
      <Card style={cardStyle}>
        <Title level={3} style={{ textAlign: "center", marginBottom: 24, color: "#fff" }}>
          Register
        </Title>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="role" label="Register As" rules={[{ required: true }]}>
            <Select
              size="large"
              placeholder="Select role"
              style={{ fontSize: "16px", height: "38px" }}
            >
              <Option value="student">Student</Option>
              <Option value="admin">Admin</Option>
              <Option value="teacher">Teacher</Option>
            </Select>
          </Form.Item>

          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input
              prefix={<UserOutlined />}
              size="large"
              style={{ height: "38px", fontSize: "16px" }}
            />
          </Form.Item>

          <Form.Item name="email" label="Email" rules={[{ required: true }, { type: "email" }]}>
            <Input
              prefix={<MailOutlined />}
              size="large"
              style={{ height: "38px", fontSize: "16px" }}
            />
          </Form.Item>

          <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password
              prefix={<LockOutlined />}
              size="large"
              style={{ height: "38px", fontSize: "16px" }}
            />
          </Form.Item>

          <Form.Item
            name="confirm"
            label="Confirm Password"
            dependencies={["password"]}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  return !value || getFieldValue("password") === value
                    ? Promise.resolve()
                    : Promise.reject("Passwords do not match!");
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              size="large"
              style={{ height: "38px", fontSize: "16px" }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            style={{ height: "38px", fontSize: "16px", marginTop: "10px" }}
          >
            Register
          </Button>

          <Text style={{ display: "block", textAlign: "center", marginTop: 12, color: "#fff" }}>
            Already have an account?{" "}
            <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/login")}>
              Login
            </Button>
          </Text>
        </Form>
      </Card>
    </div>
  );
}
