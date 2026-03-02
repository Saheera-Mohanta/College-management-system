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
  const [coursesData, setCoursesData] = useState([]);
  const [branchFilter, setBranchFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState("");

  const uniqueBranches = [
    ...new Set(applications.map((a) => a.branch).filter(Boolean)),
  ];

  const uniqueBatches = [
    ...new Set(applications.map((a) => a.batch).filter(Boolean)),
  ];

  // Load applications from localStorage
  useEffect(() => {
    loadApplications();
    const courses = JSON.parse(localStorage.getItem("courses")) || [];

    setCoursesData(courses);
  }, []);

  const loadApplications = () => {
    let data = JSON.parse(localStorage.getItem("applications")) || [];

    const courses = JSON.parse(localStorage.getItem("courses")) || [];

    data = data.map((app) => {
      const course = courses.find(
        (c) => c.courseName === app.course && c.branch === app.branch,
      );

      const duration = course?.duration || "-";
      let batch = "-";

      if (app.session && duration !== "-") {
        const startYear = parseInt(app.session.split("-")[0].trim());
        const endYear = startYear + parseInt(duration);
        batch = `${startYear} - ${endYear}`;
      }

      return { ...app, duration, batch };
    });

    setApplications(data);
    setFilteredData(data);
  };

  // 🔍 FILTER + SEARCH
  useEffect(() => {
    let data = [...applications];

    // ➤ Calculate duration and batch from course + session
    data = data.map((app) => {
      const course = coursesData.find(
        (c) => c.courseName === app.course && c.branch === app.branch,
      );

      const duration = course?.duration || "-"; // number of years

      let batch = "-";
      if (app.session && duration !== "-") {
        const startYear = parseInt(app.session.split("-")[0].trim());
        const endYear = startYear + parseInt(duration);
        batch = `${startYear} - ${endYear}`;
      }

      return { ...app, duration, batch };
    });

    // Apply status filter
    if (statusFilter) {
      data = data.filter((app) => app.status === statusFilter);
    }

    // Apply course filter
    if (courseFilter) {
      data = data.filter((app) => app.course === courseFilter);
    }
    // ➤ Branch filter
    if (branchFilter) {
      data = data.filter((app) => app.branch === branchFilter);
    }

    // ➤ Batch filter
    if (batchFilter) {
      data = data.filter((app) => app.batch === batchFilter);
    }
    // Apply search filter
    if (searchText) {
      data = data.filter(
        (app) =>
          app.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
          app.appId.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    setFilteredData(data);
  }, [
    statusFilter,
    courseFilter,
    branchFilter, // ✅ ADD THIS
    batchFilter,
    searchText,
    applications,
    coursesData,
  ]);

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
    { title: "Duration", dataIndex: "duration" },
    { title: "Batch", dataIndex: "batch" },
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
            disabled={record.status === "Approved"}
            onClick={() => updateStatus(record.appId, "Approved")}
          >
            Approve
          </Button>

          <Button
            type="link"
            danger
            disabled={record.status === "Rejected"}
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
          <Select
            placeholder="Filter Course"
            style={{ width: 180 }}
            allowClear // 👈 optional clear (X button)
            value={courseFilter || undefined}
            onChange={(value) => setCourseFilter(value || "")}
          >
            {coursesData.map((c, index) => (
              <Option key={index} value={c.courseName}>
                {c.courseName}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Filter Branch"
            style={{ width: 180 }}
            allowClear
            value={branchFilter || undefined}
            onChange={(value) => setBranchFilter(value || "")}
          >
            {uniqueBranches.map((b) => (
              <Option key={b} value={b}>
                {b}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Filter Batch"
            style={{ minWidth: 180 }}
            allowClear
            value={batchFilter || undefined}
            onChange={(value) => setBatchFilter(value || "")}
          >
            {uniqueBatches.map((b) => (
              <Option key={b} value={b}>
                {b}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Filter Status"
            style={{ minWidth: 180 }}
            allowClear
            value={statusFilter || undefined}
            onChange={(value) => setStatusFilter(value || "")}
          >
            <Option value="Pending">Pending</Option>
            <Option value="Approved">Approved</Option>
            <Option value="Rejected">Rejected</Option>
          </Select>

          <Button onClick={() => setSearchText("")}>Clear</Button>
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
            <Descriptions.Item label="Duration (Years)">
              {viewApp.session && viewApp.duration !== "-"
                ? `${viewApp.session.split("-")[0].trim()} - ${parseInt(viewApp.session.split("-")[0].trim()) + parseInt(viewApp.duration)}`
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Batch">{viewApp.batch}</Descriptions.Item>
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
