import React from "react";
import { Card, Row, Col, Button, Tag, Typography } from "antd";
import {
  InboxOutlined,
  UserSwitchOutlined,
  BarcodeOutlined,
  FolderOpenOutlined,
  EditOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const steps = [
  {
    step: 1,
    title: "Receipt & Reconciliation",
    desc: "Receive and verify answer scripts from centres",
    key: "receipt",
    route: "/admin/answerscriptreceipt",
    icon: <InboxOutlined />,
  },
  {
    step: 2,
    title: "Script Coding",
    desc: "Anonymous barcode coding of answer scripts",
    key: "coding",
    route: "/teacher/scriptcoding",
    icon: <BarcodeOutlined />,
  },
  {
    step: 3,
    title: "Student–Script Mapping",
    desc: "Confidential mapping of student with script code",
    key: "mapping",
    route: "/teacher/studentscriptmapping",
    icon: <UserSwitchOutlined />,
  },
  {
    step: 4,
    title: "Packet Preparation",
    desc: "Prepare examiner-wise answer script packets",
    key: "packet",
    route: "/teacher/packetpreparation",
    icon: <FolderOpenOutlined />,
  },
  {
    step: 5,
    title: "Evaluation",
    desc: "Marks entry & verification by examiners",
    key: "evaluation",
    route: "/teacher/offline-evaluation",
    icon: <EditOutlined />,
  },
  {
    step: 6,
    title: "Result Processing",
    desc: "Result calculation, approval & locking",
    key: "result",
    route: "/teacher/marksentryverification",
    icon: <CheckCircleOutlined />,
  },
];

export default function PostExamDashboard() {
  const navigate = useNavigate();

  // 🔐 Lock status (API / localStorage se aa sakta hai)
  const locks = {
    receipt: false,
    mapping: false,
    coding: false,
    packet: false,
    evaluation: false,
    result: false,
  };

  return (
    <div
    style={{
      minHeight: "100vh",
      overflowY: "auto",
      padding: "12px"
    }}
  >
    <Card bordered={false}>
      <Title level={3}>Post-Examination Workflow</Title>
      <Text type="secondary">
        Manage post-exam activities in a secure and sequential manner
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        {steps.map((step) => {
          const locked = locks[step.key];

          return (
            
            <Col
              key={step.key}
              xs={24} 
              sm={12}
              md={8} 
            >
              <Card
                hoverable={!locked}
                style={{
                  height: "100%",
                  borderRadius: 12,
                  background: locked ? "#fafafa" : "#f6ffed",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                }}
                bodyStyle={{
                  padding: 16,
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      fontSize: 20,
                      padding: 10,
                      borderRadius: "50%",
                      background: locked ? "#fff1f0" : "#e6fffb",
                      color: locked ? "#cf1322" : "#08979c",
                    }}
                  >
                    {step.icon}
                  </div>

                  <div>
                    <Text type="secondary">Step {step.step}</Text>
                    <Title level={5} style={{ margin: 0 }}>
                      {step.title}
                    </Title>
                  </div>
                </div>

                {/* Description */}
                <Text
                  style={{
                    display: "block",
                    marginTop: 12,
                    fontSize: 14,
                  }}
                >
                  {step.desc}
                </Text>

                {/* Status */}
                <div style={{ marginTop: 14 }}>
                  <Tag color={locked ? "red" : "green"}>
                    {locked ? "Locked" : "Open"}
                  </Tag>
                </div>

                {/* Action */}
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Button
                    type="primary"
                    style={{ marginTop: 18, width: "100%", maxWidth: 220 }}
                    disabled={locked}
                    onClick={() => navigate(step.route)}
                  >
                    Open Module
                  </Button>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Card>
    </ div>
  );
}
