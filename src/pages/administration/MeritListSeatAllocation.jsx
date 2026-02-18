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
  DatePicker,
} from "antd";

const { Title } = Typography;
const { Option } = Select;

const MeritList = () => {
  const [applications, setApplications] = useState([]);
  const [viewApp, setViewApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [coursesData, setCoursesData] = useState([]);

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedSession, setSelectedSession] = useState(null);

  const [filteredApps, setFilteredApps] = useState([]);

  useEffect(() => {
    loadApplications();
    const coursesLocal = JSON.parse(localStorage.getItem("courses")) || [];
    setCoursesData(coursesLocal);
  }, []);

  const loadApplications = () => {
    const raw = JSON.parse(localStorage.getItem("applications")) || [];
    const filtered = raw.filter(
      (app) =>
        app.status === "Approved" &&
        app.photoStatus === "Verified" &&
        app.interviewResult === "Selected"
    );
    setApplications(filtered);
    setFilteredApps(filtered);
  };

  // Update filtered applications whenever filter changes
  useEffect(() => {
    let apps = [...applications];

    if (selectedCourse) apps = apps.filter((a) => a.course === selectedCourse);

    if (selectedBranch) apps = apps.filter((a) => a.branch === selectedBranch);

    if (selectedSession) {
      const year = selectedSession.year();
      apps = apps.filter(
        (a) => a.session && a.session.startsWith(year.toString())
      );
    }

    setFilteredApps(apps);
  }, [applications, selectedCourse, selectedBranch, selectedSession]);

  // Get branches dynamically for selected course
  const getBranchesForCourse = (courseName) => {
    return coursesData
      .filter((c) => c.courseName === courseName)
      .map((c) => c.branch);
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
    const allApps = JSON.parse(localStorage.getItem("applications")) || [];
    const newAllApps = allApps.map((app) => {
      const updatedApp = updatedApps.find((u) => u.appId === app.appId);
      return updatedApp ? { ...app, ...updatedApp } : app;
    });
    localStorage.setItem("applications", JSON.stringify(newAllApps));
  };

  const enablePayment = (appId) => {
  const updated = applications.map((app) =>
    app.appId === appId
      ? {
          ...app,
          paymentEnabled: true,
          paymentStatus: "Pending",
        }
      : app
  );

  setApplications(updated);
  updateLocalStorage(updated);
  message.success("Payment enabled for student");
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
            {getBranchesForCourse(record.course).map((b, idx) => (
              <Option key={idx} value={b}>
                {b}
              </Option>
            ))}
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
  title: "Payment",
  render: (_, record) => {
    // agar payment ho chuka hai
    if (record.paymentStatus === "Paid") {
      return <Tag color="green">Paid</Tag>;
    }

    // agar payment enable ho chuka hai
    if (record.paymentEnabled) {
      return <Tag color="orange">Pending</Tag>;
    }

    // default → enable payment button
    return (
      <Button
        type="primary"
        size="small"
        disabled={
          record.seatStatus !== "Allocated" || !record.branchAllocated
        }
        onClick={() => enablePayment(record.appId)}
      >
        Enable Payment
      </Button>
    );
  },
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
              const updated = applications.filter(
                (app) => app.appId !== record.appId
              );
              setApplications(updated);
              // Reset in main localStorage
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
    <div style={{ minHeight: "100vh", padding: 24 }}>
      <Card>
        <Title level={3} style={{ color: "#fff" }}>
          Merit List & Seat/Branch Allocation
        </Title>

        {/* FILTERS */}
        <div style={{ marginBottom: 16, display: "flex", gap: 16 }}>
          <Select
            placeholder="Select Course"
            style={{ width: 180 }}
            value={selectedCourse || undefined}
            onChange={(value) => {
              setSelectedCourse(value);
              setSelectedBranch("");
            }}
            allowClear
          >
            {coursesData.map((c, idx) => (
              <Option key={idx} value={c.courseName}>
                {c.courseName}
              </Option>
            ))}
          </Select>

          <Select
            placeholder="Select Branch"
            style={{ width: 180 }}
            value={selectedBranch || undefined}
            onChange={setSelectedBranch}
            allowClear
            disabled={!selectedCourse}
          >
            {getBranchesForCourse(selectedCourse).map((b, idx) => (
              <Option key={idx} value={b}>
                {b}
              </Option>
            ))}
          </Select>

          <DatePicker
            picker="year"
            placeholder="Select Start Year"
            style={{ width: 180 }}
            value={selectedSession}
            onChange={(value) => setSelectedSession(value)}
            allowClear
          />
        </div>

        {/* TABLE */}
        <Table
          columns={columns}
          dataSource={filteredApps}
          rowKey="appId"
          pagination={{ pageSize: 5 }}
            scroll={{ x: 900 }}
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
