import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Typography,
  Card,
  message,
  Modal,
  Descriptions,
  Popconfirm,
  Select,
} from "antd";

const { Title } = Typography;
const { Option } = Select;

const MeritList = () => {
  const [applications, setApplications] = useState([]);
  const [viewApp, setViewApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    const raw = JSON.parse(localStorage.getItem("applications")) || [];
    // Only Approved + Verified + Selected Interview
    const filtered = raw.filter(
      (app) =>
        app.status === "Approved" &&
        app.photoStatus === "Verified" &&
        app.interviewResult === "Selected"
    );
    setApplications(filtered);
  };

  // View application details
  const handleView = (record) => {
    setViewApp(record);
    setIsModalOpen(true);
  };

  // Allocate seat
  const allocateSeat = (appId, seat) => {
    const updated = applications.map((app) =>
      app.appId === appId ? { ...app, seatStatus: seat } : app
    );
    setApplications(updated);
    updateLocalStorage(updated);
    message.success(`Seat "${seat}" allocated`);
  };

  // Allocate branch
  const allocateBranch = (appId, branch) => {
    const updated = applications.map((app) =>
      app.appId === appId ? { ...app, branchAllocated: branch } : app
    );
    setApplications(updated);
    updateLocalStorage(updated);
    message.success(
      `Branch "${branch}" allocated. Interview cleared! Please complete the payment.`
    );
  };

  // Update localStorage in sync
  const updateLocalStorage = (updatedApps) => {
    // Also update the original applications list
    const allApps = JSON.parse(localStorage.getItem("applications")) || [];
    const newAllApps = allApps.map((app) => {
      const updatedApp = updatedApps.find((u) => u.appId === app.appId);
      return updatedApp ? { ...app, ...updatedApp } : app;
    });
    localStorage.setItem("applications", JSON.stringify(newAllApps));
  };

  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "fullName" },
    { title: "Email", dataIndex: "email" },
    { title: "Course", dataIndex: "course" },
    {
      title: "Branch",
      dataIndex: "branchAllocated",
      render: (branch, record) =>
        branch || (
          <Select
            placeholder="Allocate Branch"
            style={{ width: 150 }}
            onChange={(value) => allocateBranch(record.appId, value)}
          >
            <Option value="Computer Science">Computer Science</Option>
            <Option value="Electronics">Electronics</Option>
            <Option value="Mechanical">Mechanical</Option>
            <Option value="Civil">Civil</Option>
          </Select>
        ),
    },
    {
      title: "Seat Allocation",
      dataIndex: "seatStatus",
      render: (seat, record) => (
        <Select
          value={seat || undefined}
          placeholder="Allocate Seat"
          style={{ width: 150 }}
          onChange={(value) => allocateSeat(record.appId, value)}
        >
          <Option value="Allocated">Allocated</Option>
          <Option value="Waitlisted">Waitlisted</Option>
          <Option value="Not Allocated">Not Allocated</Option>
        </Select>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => handleView(record)}>
            View
          </Button>
          <Popconfirm
            title="Remove this student from merit list?"
            onConfirm={() => {
              const updated = applications.filter((app) => app.appId !== record.appId);
              setApplications(updated);
              // Also remove from main localStorage
              const allApps = JSON.parse(localStorage.getItem("applications")) || [];
              const newAllApps = allApps.map((app) =>
                app.appId === record.appId
                  ? { ...app, branchAllocated: null, seatStatus: null }
                  : app
              );
              localStorage.setItem("applications", JSON.stringify(newAllApps));
              message.success("Student removed from merit list");
            }}
          >
            <Button danger type="link">
              Remove
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ minHeight: "100vh",  padding: 24 }}>
      <Card>
        <Title level={3} style={{ color: "#fff" }}>
          Merit List & Seat/Branch Allocation
        </Title>
        <Table
          columns={columns}
          dataSource={applications}
          rowKey="appId"
          pagination={{ pageSize: 5 }}
        />
      </Card>

      {/* VIEW MODAL */}
      <Modal
        open={isModalOpen}
        title="Application Details"
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={750}
      >
        {viewApp && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Application ID">{viewApp.appId}</Descriptions.Item>
            <Descriptions.Item label="Name">{viewApp.fullName}</Descriptions.Item>
            <Descriptions.Item label="Email">{viewApp.email}</Descriptions.Item>
            <Descriptions.Item label="Mobile">{viewApp.mobile}</Descriptions.Item>
            <Descriptions.Item label="Course">{viewApp.course}</Descriptions.Item>
            <Descriptions.Item label="Original Branch">{viewApp.branch}</Descriptions.Item>
            <Descriptions.Item label="Allocated Branch">{viewApp.branchAllocated || "Not Allocated"}</Descriptions.Item>
            <Descriptions.Item label="Status">{viewApp.status}</Descriptions.Item>
            <Descriptions.Item label="Document Status">{viewApp.photoStatus}</Descriptions.Item>
            <Descriptions.Item label="Interview Status">{viewApp.interviewResult || "Not Selected"}</Descriptions.Item>
            <Descriptions.Item label="Seat Allocation">{viewApp.seatStatus || "Not Allocated"}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MeritList;