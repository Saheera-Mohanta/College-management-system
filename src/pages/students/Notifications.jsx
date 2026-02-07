import React from "react";
import { Card, List, Typography, Avatar, Tag, Space } from "antd";
import { CheckCircleOutlined, ClockCircleOutlined, SwapOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function Notifications({ notifications }) {
  const defaultNotifications = [
    { text: "Application submitted successfully", type: "success" },
    { text: "Document verification pending", type: "pending" },
    { text: "Branch sliding opens on 20 Jan", type: "info" },
  ];

  const notifs = notifications || defaultNotifications;

  const typeMap = {
    success: { color: "green", icon: <CheckCircleOutlined /> },
    pending: { color: "orange", icon: <ClockCircleOutlined /> },
    info: { color: "blue", icon: <SwapOutlined /> },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/admin-bg.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 480,
          borderRadius: 12,
          padding: 30,
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          backgroundColor: "rgba(255,255,255,0.95)",
        }}
      >
        <Title level={3} style={{ textAlign: "center", marginBottom: 20 }}>
         🎓 Notifications
        </Title>

        <List
          dataSource={notifs}
          itemLayout="horizontal"
          renderItem={(item) => {
            const tag = typeMap[item.type] || { color: "gray", icon: null };
            return (
              <List.Item
                style={{
                  background: "rgba(0,0,0,0.03)",
                  borderRadius: 8,
                  marginBottom: 12,
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Space>
                  <Avatar size="small" style={{ backgroundColor: tag.color }}>
                    {tag.icon}
                  </Avatar>
                  <Text>{item.text}</Text>
                </Space>
                <Tag color={tag.color} style={{ fontWeight: 600 }}>
                  {item.type.toUpperCase()}
                </Tag>
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
}
