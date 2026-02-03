import React, { useState } from "react";
import {
  Card,
  Typography,
  Input,
  Button,
  List,
  Tag,
  Space,
  message,
} from "antd";
import { BellOutlined, DeleteOutlined } from "@ant-design/icons";

const { Title } = Typography;
const { TextArea } = Input;

function AdminNotifications() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Document Verification",
      content: "Document verification will close on 20 Jan 2026.",
      date: "10 Jan 2026",
      status: "Active",
    },
    {
      id: 2,
      title: "Branch Allotment",
      content: "Branch allotment results declared.",
      date: "08 Jan 2026",
      status: "Active",
    },
  ]);

  const sendNotification = () => {
    if (!title || !content) {
      message.warning("Please enter title and message");
      return;
    }

    const newNotification = {
      id: Date.now(),
      title,
      content,
      date: new Date().toLocaleDateString(),
      status: "Active",
    };

    setNotifications([newNotification, ...notifications]);
    setTitle("");
    setContent("");
    message.success("Notification sent successfully");
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter((n) => n.id !== id));
    message.success("Notification deleted");
  };

  return (
    <div
      style={{
        height: "100%",
        backgroundImage: "url('/admin-bg.jpeg')",
        // backgroundColor:"blue",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: 24,
         opacity:0.8,
      }}
    >
      {/* overlay for readability */}
      <div
        style={{
          // background: "rgba(79, 90, 114, 0.92)",
         
          borderRadius: 12,
          padding: 24,
          minHeight: "100%",
        }}
      >
    <Card style={{ borderRadius: 12 }}>
      <Title level={4}>
        <BellOutlined /> Admin Notifications
      </Title>

      {/* CREATE NOTIFICATION */}
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        <Input
          placeholder="Notification Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <TextArea
          rows={4}
          placeholder="Notification Message"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <Button type="primary" onClick={sendNotification}>
          Send Notification
        </Button>
      </Space>

      {/* NOTIFICATION LIST */}
      <List
        style={{ marginTop: 24 }}
        itemLayout="vertical"
        dataSource={notifications}
        renderItem={(item) => (
          <List.Item
            key={item.id}
            actions={[
              <Tag color="blue">{item.date}</Tag>,
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => deleteNotification(item.id)}
              >
                Delete
              </Button>,
            ]}
          >
            <List.Item.Meta
              title={item.title}
              description={item.content}
            />
          </List.Item>
        )}
      />
    </Card>
    </div>
    </div>
  );
}

export default AdminNotifications;
