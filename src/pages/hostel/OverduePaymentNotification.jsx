import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Typography,
  Tag,
  Button,
  Select,
  Row,
  Col,
  message,
} from "antd";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

/* ================= HELPERS ================= */

const getPaidMonthIndexes = (student) => {
  return [...new Set(student.installments?.map(i => i.index) || [])];
};

const getPerMonthAmount = (student) => {
  const hostelPM = Math.ceil(Number(student.hostelFee || 0) / 12);
  const messPM = Math.ceil(Number(student.messFee || 0) / 12);
  return hostelPM + messPM;
};

const calculatePaidAmount = (student) => {
  return getPerMonthAmount(student) * getPaidMonthIndexes(student).length;
};

const getNextDueMonthDate = (student) => {
  const startDate = dayjs(student.allocationDate, "DD/MM/YYYY");
  const paidIndexes = getPaidMonthIndexes(student);

  for (let i = 0; i < 12; i++) {
    if (!paidIndexes.includes(i)) {
      return startDate.add(i, "month");
    }
  }
  return null;
};

// check overdue (>15)
const isPaymentOverdue = (student) => {
  const dueMonth = getNextDueMonthDate(student);
  if (!dueMonth) return false;

  const dueDate = dueMonth.date(15);
  return dayjs().isAfter(dueDate);
};

/* ================= MAIN COMPONENT ================= */

const OverduePaymentNotification = () => {
  const [students, setStudents] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [semFilter, setSemFilter] = useState(null);

  useEffect(() => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const hostelStudents = applications.filter(
      (a) => a.roomNo && a.hostelName
    );

    // only overdue students
    const overdue = hostelStudents.filter(isPaymentOverdue);

    setStudents(overdue);
    setFilteredData(overdue);
  }, []);

  // semester filter
  useEffect(() => {
    let data = [...students];
    if (semFilter) {
      data = data.filter((s) => s.semester === semFilter);
    }
    setFilteredData(data);
  }, [semFilter, students]);

  const uniqueSems = [
    ...new Set(students.map((s) => s.semester).filter(Boolean)),
  ];

  // Notification button
  const sendNotification = (student) => {
    console.log("EMAIL SENT TO:", student.email);
    console.log("SMS SENT TO:", student.mobile);

    message.success(
      `Notification sent to ${student.fullName}`
    );
  };

  /* ================= TABLE ================= */

  const columns = [
    { title: "Name", dataIndex: "fullName" },
    { title: "Semester", dataIndex: "semester" },
    { title: "Course", dataIndex: "course" },
    {
      title: "Mobile",
      render: (_, r) => r.mobile || "N/A",
    },
    {
      title: "Email",
      render: (_, r) => r.email || "N/A",
    },
    {
      title: "Due Month",
      render: (_, r) =>
        getNextDueMonthDate(r)?.format("MMM YYYY"),
    },
    {
      title: "Due Date",
      render: (_, r) =>
        getNextDueMonthDate(r)?.date(15).format("DD MMM YYYY"),
    },
    {
      title: "Due Amount",
      render: (_, r) => {
        const total =
          Number(r.hostelFee || 0) + Number(r.messFee || 0);
        return `₹${total - calculatePaidAmount(r)}`;
      },
    },
    {
      title: "Status",
      render: () => <Tag color="red">OVERDUE</Tag>,
    },
    {
      title: "Action",
      render: (_, r) => (
        <Button
          type="primary"
          danger
          onClick={() => sendNotification(r)}
        >
          Send Notification
        </Button>
      ),
    },
  ];

  return (
    <Card
      style={{
        borderRadius: 12,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        padding: 20,
      }}
    >
      <Title level={4}>Overdue Payment – Notification Panel</Title>

      {/* Filters */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col>
          <Select
            placeholder="Filter by Semester"
            allowClear
            value={semFilter}
            onChange={setSemFilter}
            style={{ width: 200 }}
          >
            {uniqueSems.map((s) => (
              <Option key={s} value={s}>
                {s}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* Table */}
      <Table
        rowKey="appId"
        columns={columns}
        dataSource={filteredData}
        bordered
        pagination={{ pageSize: 8 }}
      />
    </Card>
  );
};

export default OverduePaymentNotification;
