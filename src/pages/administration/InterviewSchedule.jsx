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
  DatePicker,
  Form,
} from "antd";

const { Title } = Typography;

const InterviewSchedule = () => {
  const [applications, setApplications] = useState([]);
  const [viewApp, setViewApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [interviewApp, setInterviewApp] = useState(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [form] = Form.useForm();

  const [resultApp, setResultApp] = useState(null);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    const raw = JSON.parse(localStorage.getItem("applications")) || [];
    const filtered = raw.filter(
      (app) => app.status === "Approved" && app.photoStatus === "Verified"
    );
    setApplications(filtered);
  };

  // VIEW MODAL
  const handleView = (record) => {
    setViewApp(record);
    setIsModalOpen(true);
  };

  // SCHEDULE INTERVIEW MODAL
  const openScheduleModal = (record) => {
    setInterviewApp(record);
    setIsScheduleModalOpen(true);
    form.resetFields();
  };

  const handleSchedule = (values) => {
    const formatted = values.datetime.format("YYYY-MM-DD HH:mm");
    const updated = applications.map((app) =>
      app.appId === interviewApp.appId
        ? { ...app, interviewStatus: `Scheduled on ${formatted}`, interviewResult: null }
        : app
    );
    setApplications(updated);
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success("Interview scheduled");
    setIsScheduleModalOpen(false);
    setInterviewApp(null);
  };

  // MARK INTERVIEW RESULT
  const openResultModal = (record) => {
    setResultApp(record);
    setIsResultModalOpen(true);
  };

  const handleResultSubmit = (result) => {
    const updated = applications.map((app) =>
      app.appId === resultApp.appId ? { ...app, interviewResult: result } : app
    );
    setApplications(updated);
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success("Interview result updated");
    setIsResultModalOpen(false);
    setResultApp(null);
  };

  // REJECT APPLICATION
  const rejectApplication = (appId) => {
    const updated = applications.map((app) =>
      app.appId === appId ? { ...app, status: "Rejected" } : app
    );
    setApplications(updated);
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success("Application rejected");
  };

  // DELETE APPLICATION
  const deleteApplication = (appId) => {
    const updated = applications.filter((app) => app.appId !== appId);
    setApplications(updated);
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success("Application deleted");
  };

  // TABLE COLUMNS
  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "fullName" },
    { title: "Email", dataIndex: "email" },
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branch" },
    {
      title: "Application Status",
      dataIndex: "status",
      render: (status) => (
        <Tag color={status === "Approved" ? "green" : "red"}>{status}</Tag>
      ),
    },
    {
      title: "Document Status",
      dataIndex: "photoStatus",
      render: (status) => (
        <Tag color={status === "Verified" ? "green" : "red"}>{status}</Tag>
      ),
    },
    {
      title: "Interview Status",
      render: (_, record) => {
        if (!record.interviewStatus) return <Tag color="orange">Not Scheduled</Tag>;
        if (record.interviewResult === "Selected") return <Tag color="green">Selected</Tag>;
        if (record.interviewResult === "Rejected") return <Tag color="red">Rejected</Tag>;
        return <Tag color="blue">{record.interviewStatus}</Tag>; // Scheduled but pending
      },
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          {!record.interviewStatus ? (
            <Button type="primary" onClick={() => openScheduleModal(record)}>
              Schedule Interview
            </Button>
          ) : !record.interviewResult ? (
            <Button type="default" onClick={() => openResultModal(record)}>
              Mark Result
            </Button>
          ) : null}

          <Button type="link" onClick={() => handleView(record)}>
            View
          </Button>

          <Button danger type="link" onClick={() => rejectApplication(record.appId)}>
            Reject
          </Button>

          <Popconfirm
            title="Delete this application?"
            onConfirm={() => deleteApplication(record.appId)}
          >
            <Button danger type="link">
              Delete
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
          Interview Schedule
        </Title>
        <Table
          columns={columns}
          dataSource={applications}
          rowKey="appId"
          pagination={{ pageSize: 10}}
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
            <Descriptions.Item label="Branch">{viewApp.branch}</Descriptions.Item>
            <Descriptions.Item label="Status">{viewApp.status}</Descriptions.Item>
            <Descriptions.Item label="Document Status">{viewApp.photoStatus}</Descriptions.Item>
            <Descriptions.Item label="Interview Status">
              {viewApp.interviewResult
                ? viewApp.interviewResult
                : viewApp.interviewStatus || "Not Scheduled"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* SCHEDULE INTERVIEW MODAL */}
      <Modal
        open={isScheduleModalOpen}
        title={`Schedule Interview for ${interviewApp?.fullName}`}
        onCancel={() => setIsScheduleModalOpen(false)}
        okText="Schedule"
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSchedule}>
          <Form.Item
            label="Select Date & Time"
            name="datetime"
            rules={[{ required: true, message: "Please select date and time" }]}
          >
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* MARK INTERVIEW RESULT MODAL */}
      <Modal
        open={isResultModalOpen}
        title={`Mark Interview Result for ${resultApp?.fullName}`}
        onCancel={() => setIsResultModalOpen(false)}
        footer={[
          <Button
            key="selected"
            type="primary"
            onClick={() => handleResultSubmit("Selected")}
          >
            Selected
          </Button>,
          <Button key="rejected" danger onClick={() => handleResultSubmit("Rejected")}>
            Rejected
          </Button>,
        ]}
      >
        <p>Mark the interview result for this student.</p>
      </Modal>
    </div>
  );
};

export default InterviewSchedule;