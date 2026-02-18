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
  Select,
  Input,
  Popconfirm,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;
const { Option } = Select;

const ApplicationList = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [viewApp, setViewApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    const data = JSON.parse(localStorage.getItem("applications")) || [];
    setApplications(data);
    setFilteredData(data);
  };

  // 🔍 FILTER + SEARCH
  useEffect(() => {
    let data = [...applications];

    if (statusFilter) {
      data = data.filter((app) => app.status === statusFilter);
    }

    if (courseFilter) {
      data = data.filter((app) => app.course === courseFilter);
    }

    if (searchText) {
      data = data.filter(
        (app) =>
          app.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
          app.appId.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    setFilteredData(data);
  }, [statusFilter, courseFilter, searchText, applications]);

  // 👁 View
  const handleView = (record) => {
    setViewApp(record);
    setIsModalOpen(true);
  };

  // ✔ Status Update
  const updateStatus = (appId, status) => {
    const updated = applications.map((app) =>
      app.appId === appId ? { ...app, status } : app,
    );
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success(`Application ${status}`);
    setApplications(updated);
  };

  // ❌ Delete
  const deleteApplication = (appId) => {
    const updated = applications.filter((app) => app.appId !== appId);
    localStorage.setItem("applications", JSON.stringify(updated));
    message.success("Application deleted");
    setApplications(updated);
  };

  // 🖨 Print
  const printApplication = () => {
    window.print();
  };

  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "fullName" },
    { title: "Email", dataIndex: "email" },
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branch" },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => (
        <Tag
          color={
            status === "Approved"
              ? "green"
              : status === "Rejected"
                ? "red"
                : "orange"
          }
        >
          {status}
        </Tag>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => handleView(record)}>
            View
          </Button>
          <Button
            type="link"
            onClick={() => updateStatus(record.appId, "Approved")}
          >
            Approve
          </Button>
          <Button
            type="link"
            danger
            onClick={() => updateStatus(record.appId, "Rejected")}
          >
            Reject
          </Button>
          <Popconfirm
            title="Delete this application?"
            onConfirm={() => deleteApplication(record.appId)}
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
  <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/admin-bg.jpeg')",
        backgroundSize: "cover",
        padding: 24,
      }}
    >


      <Card>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Title level={3} style={{ margin: 0 }}>
            Application Management
          </Title>

          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/dashboard")}
          >
            Back
          </Button>
        </div>

        {/* FILTER BAR */}
        <Space
  style={{
    marginBottom: 16,
    width: "100%",
    flexWrap: "wrap",
  }}
>

         <Input
  placeholder="Search Name / App ID"
  value={searchText}
  onChange={(e) => setSearchText(e.target.value)}
  style={{ width: "100%", maxWidth: 220 }}
/>


          <Button onClick={() => setSearchText("")}>Clear</Button>

          <Select
            placeholder="Filter Status"
            style={{ width: "100%", maxWidth: 160 }}
            value={statusFilter || "all"}
            onChange={(value) => setStatusFilter(value === "all" ? "" : value)}
          >
            <Option value="all">All</Option>
            <Option value="Pending">Pending</Option>
            <Option value="Approved">Approved</Option>
            <Option value="Rejected">Rejected</Option>
          </Select>

          <Select
            placeholder="Filter Course"
            style={{ width: 150 }}
            value={courseFilter || "all"}
            onChange={(value) => setCourseFilter(value === "all" ? "" : value)}
          >
            <Option value="all">All</Option>
            <Option value="B.Tech">B.Tech</Option>
            <Option value="B.Sc">B.Sc</Option>
            <Option value="MBA">MBA</Option>
          </Select>
        </Space>
<Table
  columns={columns}
  dataSource={filteredData}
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
        footer={[
          <Button key="print" onClick={printApplication}>
            Print
          </Button>,
        ]}
        width={750}
      >
        {viewApp && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Application ID">
              {viewApp.appId}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewApp.fullName}
            </Descriptions.Item>
            <Descriptions.Item label="Email">{viewApp.email}</Descriptions.Item>
            <Descriptions.Item label="Mobile">
              {viewApp.mobile}
            </Descriptions.Item>
            <Descriptions.Item label="Course">
              {viewApp.course}
            </Descriptions.Item>
            <Descriptions.Item label="Branch">
              {viewApp.branch}
            </Descriptions.Item>
            <Descriptions.Item label="Quota">{viewApp.quota}</Descriptions.Item>
            <Descriptions.Item label="Status">
              {viewApp.status}
            </Descriptions.Item>

            <Descriptions.Item label="Uploaded Files">
              📷 Photo: {viewApp.photo?.file?.name || "N/A"} <br />
              🪪 ID Proof: {viewApp.idProof?.file?.name || "N/A"} <br />
              📄 Marksheet: {viewApp.marksheet?.file?.name || "N/A"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default ApplicationList;
