import React from "react";
import { Card, Row, Col, Typography, Button, Tag, Statistic } from "antd";
import {
  TeamOutlined,
  UserAddOutlined,
  FileDoneOutlined,
  DollarOutlined,
  BarChartOutlined,
  SettingOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function AdminDashboard() {
  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fa" }}>
      {/* 🔹 HEADER */}
      <div
        style={{
          background: "linear-gradient(135deg, #1f1c2c, #928dab)",
          padding: "50px 32px",
          color: "#fff",
        }}
      >
        <Title level={2} style={{ color: "#fff", marginBottom: 6 }}>
          MBM University – Admin Dashboard
        </Title>
        <Text style={{ color: "#e0e0ff", fontSize: 16 }}>
          University ERP Control Panel
        </Text>
        <div style={{ marginTop: 12 }}>
          <Tag color="gold">Academic Session 2025–26</Tag>
          <Tag color="green">Admin Access</Tag>
        </div>
      </div>

      {/* 🔹 CONTENT */}
      <div style={{ padding: "32px" }}>
        {/* 🔹 STATISTICS */}
        <Row gutter={[24, 24]}>
          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 16 }}>
              <Statistic
                title="Total Students"
                value={1248}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 16 }}>
              <Statistic
                title="New Applications"
                value={312}
                valueStyle={{ color: "#1677ff" }}
                prefix={<UserAddOutlined />}
              />
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 16 }}>
              <Statistic
                title="Approved Admissions"
                value={198}
                valueStyle={{ color: "#52c41a" }}
                prefix={<FileDoneOutlined />}
              />
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card style={{ borderRadius: 16 }}>
              <Statistic
                title="Fees Collected"
                value={7850000}
                valueStyle={{ color: "#fa8c16" }}
                prefix={<DollarOutlined />}
                suffix="₹"
              />
            </Card>
          </Col>
        </Row>

        {/* 🔹 QUICK ACTIONS */}
        <Row gutter={[24, 24]} style={{ marginTop: 32 }}>
          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <TeamOutlined style={{ fontSize: 34, color: "#1677ff" }} />
              <Title level={4}>Manage Students</Title>
              <Text>Add / Edit / View Students</Text>
              <br />
              <Button type="primary" style={{ marginTop: 14 }}>
                Open
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <BarChartOutlined style={{ fontSize: 34, color: "#52c41a" }} />
              <Title level={4}>Reports</Title>
              <Text>Academic & Finance Reports</Text>
              <br />
              <Button type="primary" style={{ marginTop: 14 }}>
                View Reports
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <DollarOutlined style={{ fontSize: 34, color: "#fa8c16" }} />
              <Title level={4}>Fees Management</Title>
              <Text>Payments & Structure</Text>
              <br />
              <Button type="primary" style={{ marginTop: 14 }}>
                Manage Fees
              </Button>
            </Card>
          </Col>

          <Col xs={24} md={6}>
            <Card hoverable style={{ borderRadius: 16, textAlign: "center" }}>
              <SettingOutlined style={{ fontSize: 34, color: "#722ed1" }} />
              <Title level={4}>Administration</Title>
              <Text>Roles & Permissions</Text>
              <br />
              <Button type="primary" style={{ marginTop: 14 }}>
                Settings
              </Button>
            </Card>
          </Col>
        </Row>

        {/* 🔹 NOTICE */}
        <Row gutter={[24, 24]} style={{ marginTop: 32 }}>
          <Col xs={24} md={24}>
            <Card style={{ borderRadius: 16 }}>
              <Title level={4}>Admin Notice</Title>
              <Text>
                Please verify pending student documents before branch
                allotment deadline.
              </Text>
              <div style={{ marginTop: 12 }}>
                <Tag color="orange">Pending Verifications</Tag>
                <Tag color="red">Action Required</Tag>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
