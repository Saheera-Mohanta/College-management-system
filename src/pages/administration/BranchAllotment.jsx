import React, { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Space,
  Typography,
  Card,
  Select,
  message,
} from "antd";

const { Title } = Typography;
const { Option } = Select;

const AdminBranchAllotment = () => {
  const [data, setData] = useState([]);
  useEffect(() => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const formatted = applications.map((app) => ({
      key: app.appId,
      appId: app.appId,
      name: app.fullName,
      rank: app.rank || "-",
      preferredBranch: app.branch,
      requestedBranch: app.requestedBranch,
      allottedBranch: app.allottedBranch,
      status: app.allottedBranch ? "Allotted" : "Pending",
    }));

    setData(formatted);
  }, []);



  const handleAllot = (key, branch) => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApplications = applications.map((app) => {
      if (app.appId === key) {
        return {
          ...app,
          allottedBranch: branch,
          requestStatus: "Approved",
        };
      }
      return app;
    });

    localStorage.setItem(
      "applications",
      JSON.stringify(updatedApplications)
    );

    const refreshed = updatedApplications.map((app) => ({
      key: app.appId,
      appId: app.appId,
      name: app.fullName,
      rank: app.rank || "-",
      preferredBranch: app.branch,
      requestedBranch: app.requestedBranch,
      allottedBranch: app.allottedBranch,
      status: app.allottedBranch ? "Allotted" : "Pending",
    }));

    setData(refreshed);
    message.success("Branch allotted successfully");
  };


  const columns = [
    {
      title: "Application ID",
      dataIndex: "appId",
    },
    {
      title: "Candidate Name",
      dataIndex: "name",
    },
    {
      title: "Rank",
      dataIndex: "rank",
    },
    {
      title: "Preferred Branch",
      dataIndex: "preferredBranch",
    },
    {
      title: "Requested Branch",
      dataIndex: "requestedBranch",
      render: (text) => text || <Tag color="blue">No Request</Tag>,
    },

    {
      title: "Allotted Branch",
      dataIndex: "allottedBranch",
      render: function (text) {
        return text || <Tag color="orange">Not Allotted</Tag>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: function (status) {
        const color = status === "Allotted" ? "green" : "orange";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Action",
      render: function (_, record) {
        return (
          <Space>
            <Select
              placeholder="Select Branch"
              style={{ width: 160 }}
              onChange={(value) => handleAllot(record.key, value)}
              disabled={!record.requestedBranch || record.status === "Allotted"}

            >
              <Option value="Computer Science">Computer Science</Option>
              <Option value="Mechanical">Mechanical</Option>
              <Option value="Electrical">Electrical</Option>
              <Option value="Civil">Civil</Option>
            </Select>
          </Space>
        );
      },
    },
  ];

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
        opacity: 0.8,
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
        <Card>
          <Title level={3}>Seat / Branch Allotment</Title>
          <Table
            dataSource={data}
            columns={columns}
            pagination={{ pageSize: 5 }}
          />
        </Card>
      </div>
    </div>
  );
};

export default AdminBranchAllotment;
