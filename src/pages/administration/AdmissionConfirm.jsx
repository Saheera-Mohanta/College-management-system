import React, { useState } from "react";
import {
  Table,
  Button,
  Tag,
  Typography,
  Card,
  message,
  Modal,
} from "antd";

const { Title } = Typography;

function AdminAdmissionConfirmation() {
  const [students, setStudents] = useState([
    {
      id: 1,
      regNo: "MBM202401",
      name: "Rahul Sharma",
      branch: "Computer Science",
      category: "GEN",
      feePaid: true,
      status: "Pending",
    },
    {
      id: 2,
      regNo: "MBM202418",
      name: "Anjali Verma",
      branch: "Mechanical",
      category: "OBC",
      feePaid: true,
      status: "Confirmed",
    },
    {
      id: 3,
      regNo: "MBM202436",
      name: "Amit Kumar",
      branch: "Civil",
      category: "SC",
      feePaid: false,
      status: "Pending",
    },
  ]);

  const confirmAdmission = (id) => {
    Modal.confirm({
      title: "Confirm Admission",
      content: "Are you sure you want to confirm this admission?",
      okText: "Confirm",
      cancelText: "Cancel",
      onOk() {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === id ? { ...s, status: "Confirmed" } : s
          )
        );
        message.success("Admission Confirmed");
      },
    });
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
      title: "Branch",
      dataIndex: "branch",
    },
    {
      title: "Category",
      dataIndex: "category",
    },
    {
      title: "Fee Status",
      dataIndex: "feePaid",
      render: (paid) =>
        paid ? <Tag color="green">Paid</Tag> : <Tag color="red">Pending</Tag>,
    },
    {
      title: "Admission Status",
      dataIndex: "status",
      render: (status) => (
        <Tag color={status === "Confirmed" ? "green" : "orange"}>
          {status}
        </Tag>
      ),
    },
    {
      title: "Action",
      render: function (_, record) {
        return record.status === "Pending" ? (
          <Button
            type="primary"
            disabled={!record.feePaid}
            onClick={() => confirmAdmission(record.id)}
          >
            Confirm Admission
          </Button>
        ) : (
          "-"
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
      <Title level={4}>Admission Confirmation</Title>
      <Table
        columns={columns}
        dataSource={students}
        rowKey="id"
        pagination={{ pageSize: 5 }}
      />
    </Card>
    </div>
    </div>
  );
}

export default AdminAdmissionConfirmation;
