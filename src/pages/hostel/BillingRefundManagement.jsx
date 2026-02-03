import React, { useState, useEffect } from "react";
import { Table, Card, Button, Modal, Form, Input, Select, Tag, Typography, message } from "antd";
import { DollarCircleOutlined, EditOutlined, FileTextOutlined } from "@ant-design/icons";

const { Title } = Typography;

const BillingRefundManagement = () => {
  const [students, setStudents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [actionType, setActionType] = useState(""); // "payment" or "refund"

  useEffect(() => {
    const applications = JSON.parse(localStorage.getItem("applications")) || [];

    // Map all students with payments and refunds
    const billingData = applications
      .filter(a => a.hostelStatus === "Fee Paid") // only active students
      .map(a => ({
        id: a.appId,
        name: a.fullName,
        room: a.roomNo,
        hostelFee: a.hostelFee || 0,
        hostelPaid: a.hostelPaid || a.hostelFee || 0,
        messFee: a.messFee || 3000,
        messPaid: a.messPaid || 0,
        refund: a.refund || 0,
      }));

    setStudents(billingData);
  }, []);

  const openModal = (record, type) => {
    setSelectedStudent(record);
    setActionType(type);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (values) => {
    const updated = students.map(s => {
      if (s.id === selectedStudent.id) {
        if (actionType === "payment") {
          return { ...s, messPaid: s.messPaid + Number(values.amount) };
        } else if (actionType === "refund") {
          return { ...s, refund: s.refund + Number(values.amount) };
        }
      }
      return s;
    });

    // Update localStorage
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const updatedApps = applications.map(a => {
      if (a.appId === selectedStudent.id) {
        if (actionType === "payment") {
          a.messPaid = (a.messPaid || 0) + Number(values.amount);
        } else if (actionType === "refund") {
          a.refund = (a.refund || 0) + Number(values.amount);
        }
      }
      return a;
    });
    localStorage.setItem("applications", JSON.stringify(updatedApps));

    setStudents(updated);
    message.success(`${actionType === "payment" ? "Payment" : "Refund"} updated successfully!`);
    setIsModalOpen(false);
  };

  const columns = [
    { title: "Student Name", dataIndex: "name", key: "name" },
    { title: "Room", dataIndex: "room", key: "room" },
    { 
      title: "Hostel Fee", 
      dataIndex: "hostelFee", 
      key: "hostelFee", 
      render: val => <><DollarCircleOutlined /> {val}</> 
    },
    { 
      title: "Hostel Paid", 
      dataIndex: "hostelPaid", 
      key: "hostelPaid", 
      render: val => <><DollarCircleOutlined /> {val}</> 
    },
    { 
      title: "Mess Fee", 
      dataIndex: "messFee", 
      key: "messFee", 
      render: val => <><DollarCircleOutlined /> {val}</> 
    },
    { 
      title: "Mess Paid", 
      dataIndex: "messPaid", 
      key: "messPaid", 
      render: val => <><DollarCircleOutlined /> {val}</> 
    },
    { 
      title: "Refund", 
      dataIndex: "refund", 
      key: "refund", 
      render: val => <><DollarCircleOutlined /> {val}</> 
    },
    { 
      title: "Due", 
      key: "due", 
      render: (_, record) => (record.hostelFee + record.messFee) - (record.hostelPaid + record.messPaid - record.refund) 
    },
    { 
      title: "Status", 
      key: "status", 
      render: (_, record) => {
        const due = (record.hostelFee + record.messFee) - (record.hostelPaid + record.messPaid - record.refund);
        let color = due === 0 ? "green" : due > 0 ? "orange" : "red";
        let text = due === 0 ? "Paid" : due > 0 ? "Partial" : "Overpaid";
        return <Tag color={color}>{text}</Tag>;
      }
    },
    { 
      title: "Action", 
      key: "action", 
      render: (_, record) => (
        <>
          <Button type="default" size="small" style={{ marginRight: 5 }} onClick={() => openModal(record, "payment")}>
            Add Payment
          </Button>
          <Button type="dashed" size="small" onClick={() => openModal(record, "refund")}>
            Add Refund
          </Button>
        </>
      )
    }
  ];

  return (
    <Card>
      <Title level={3}>Billing & Refund Management</Title>
      <Table columns={columns} dataSource={students} rowKey="id" />

      <Modal
        title={`${actionType === "payment" ? "Add Payment" : "Add Refund"} - ${selectedStudent?.name}`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={handleModalSubmit}>
          <Form.Item 
            label="Amount" 
            name="amount" 
            rules={[{ required: true, message: "Please enter amount" }]}
          >
            <Input type="number" placeholder="Enter amount" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              {actionType === "payment" ? "Add Payment" : "Add Refund"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default BillingRefundManagement;