import React, { useState } from "react";
import { Table, Button, Tag, Space, Typography, message, Card } from "antd";

const { Title } = Typography;

function AdminBranchChange() {
  const [requests, setRequests] = useState([
    {
      id: 1,
      regNo: "MBM2024001",
      name: "Rahul Sharma",
      currentBranch: "Computer Science",
      requestedBranch: "Artificial Intelligence",
      status: "Pending",
    },
    {
      id: 2,
      regNo: "MBM2024015",
      name: "Anjali Verma",
      currentBranch: "Mechanical",
      requestedBranch: "Electrical",
      status: "Approved",
    },
    {
      id: 3,
      regNo: "MBM2024028",
      name: "Amit Kumar",
      currentBranch: "Civil",
      requestedBranch: "Computer Science",
      status: "Rejected",
    },
  ]);

  const handleStatusChange = (id, status) => {
    const updated = requests.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    setRequests(updated);
    message.success(`Request ${status}`);
  };

  const columns = [
    {
      title: "Reg No",
      dataIndex: "regNo",
    },
    {
      title: "Student Name",
      dataIndex: "name",
    },
    {
      title: "Current Branch",
      dataIndex: "currentBranch",
    },
    {
      title: "Requested Branch",
      dataIndex: "requestedBranch",
    },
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
      render: function (_, record) {
        return record.status === "Pending" ? (
          <Space>
            <Button
              type="primary"
              onClick={() => handleStatusChange(record.id, "Approved")}
            >
              Approve
            </Button>
            <Button
              danger
              onClick={() => handleStatusChange(record.id, "Rejected")}
            >
              Reject
            </Button>
          </Space>
        ) : null;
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
      <Title level={4}>Branch Change Requests</Title>
      <Table
        columns={columns}
        dataSource={requests}
        rowKey="id"
        pagination={{ pageSize: 5 }}
      />
    </Card>
    </div>
    </div>
  );
}

export default AdminBranchChange;
