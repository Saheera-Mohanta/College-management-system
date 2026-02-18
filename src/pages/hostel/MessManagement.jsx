import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Typography,
  Tag,
  Button,
  Input,
  Select,
  Row,
  Col,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

/* ================= HELPERS ================= */

// unique paid month indexes
const getPaidMonthIndexes = (student) => {
  return [...new Set(student.installments?.map((i) => i.index) || [])];
};

// per month amount (same as student page)
const getPerMonthAmount = (student) => {
  const hostelPM = Math.ceil(Number(student.hostelFee || 0) / 12);
  const messPM = Math.ceil(Number(student.messFee || 0) / 12);
  return hostelPM + messPM;
};

// paid amount
const calculatePaidAmount = (student) => {
  const perMonth = getPerMonthAmount(student);
  const paidMonths = getPaidMonthIndexes(student).length;
  return perMonth * paidMonths;
};

// next due month
const getNextDueMonth = (student) => {
  const startDate = dayjs(student.allocationDate, "DD/MM/YYYY");
  const paidIndexes = getPaidMonthIndexes(student);

  for (let i = 0; i < 12; i++) {
    if (!paidIndexes.includes(i)) {
      return startDate.add(i, "month").format("MMM YYYY");
    }
  }
  return "Completed";
};

// payment status
const getPaymentStatus = (student) => {
  const total =
    Number(student.hostelFee || 0) + Number(student.messFee || 0);
  const paid = calculatePaidAmount(student);

  if (paid === 0) return "Pending";
  if (paid < total) return "Partial Paid";
  return "Paid";
};

// month status list (for dropdown)
const getMonthStatusList = (student) => {
  const startDate = dayjs(student.allocationDate, "DD/MM/YYYY");
  const paidIndexes = getPaidMonthIndexes(student);

  return Array.from({ length: 12 }).map((_, i) => ({
    index: i,
    month: startDate.add(i, "month").format("MMM YYYY"),
    isPaid: paidIndexes.includes(i),
  }));
};

/* ================= DROPDOWN COMPONENT ================= */

const MonthStatusDropdown = ({ student }) => {
  const months = getMonthStatusList(student);

  return (
    <Select
      size="small"
      style={{ width: 180 }}
      value="View Months"
      dropdownRender={() => (
        <div>
          {months.map((m) => (
            <div
              key={m.index}
              style={{
                padding: "6px 10px",
                fontWeight: 500,
                color: m.isPaid ? "#389e0d" : "#cf1322",
              }}
            >
              {m.month} {m.isPaid ? "✔" : "✖"}
            </div>
          ))}
        </div>
      )}
    />
  );
};

/* ================= MAIN COMPONENT ================= */

const HostelMessAccountManagement = () => {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [searchText, setSearchText] = useState("");
  const [courseFilter, setCourseFilter] = useState(null);
  const [semFilter, setSemFilter] = useState(null);

  // load data
  useEffect(() => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const hostelStudents = applications.filter(
      (a) => a.roomNo && a.hostelName
    );

    setStudents(hostelStudents);
    setFilteredData(hostelStudents);
  }, []);

  // apply filters
  useEffect(() => {
    let data = [...students];

    if (searchText) {
      data = data.filter((s) =>
        s.fullName?.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    if (courseFilter) data = data.filter((s) => s.course === courseFilter);
    if (semFilter) data = data.filter((s) => s.semester === semFilter);

    setFilteredData(data);
  }, [searchText, courseFilter, semFilter, students]);

  const uniqueCourses = [
    ...new Set(students.map((s) => s.course).filter(Boolean)),
  ];
  const uniqueSems = [
    ...new Set(students.map((s) => s.semester).filter(Boolean)),
  ];

  /* ================= TABLE COLUMNS ================= */

  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "fullName" },
    { title: "Course", dataIndex: "course" },
    { title: "Semester", dataIndex: "semester" },
    { title: "Hostel", dataIndex: "hostelName" },
    {
      title: "Room",
      render: (_, r) => <Tag color="blue">{r.roomNo}</Tag>,
    },
    {
      title: "Months",
      render: (_, r) => <MonthStatusDropdown student={r} />,
    },
    {
      title: "Next Due",
      render: (_, r) => <Tag color="orange">{getNextDueMonth(r)}</Tag>,
    },
    {
      title: "Total Fee",
      render: (_, r) =>
        `₹${Number(r.hostelFee || 0) + Number(r.messFee || 0)}`,
    },
    {
      title: "Paid Amount",
      render: (_, r) => `₹${calculatePaidAmount(r)}`,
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
      render: (_, r) => {
        const status = getPaymentStatus(r);
        if (status === "Paid") return <Tag color="green">PAID</Tag>;
        if (status === "Partial Paid")
          return <Tag color="orange">PARTIAL</Tag>;
        return <Tag color="red">PENDING</Tag>;
      },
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
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Hostel & Mess Account Management
        </Title>
        <Button
          type="primary"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/admin/dashboard")}
        >
          Back
        </Button>
      </div>

      {/* Filters */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col>
          <Input
            placeholder="Search Name"
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 180 }}
          />
        </Col>
        <Col>
          <Select
            placeholder="Course"
            allowClear
            value={courseFilter}
            onChange={setCourseFilter}
            style={{ width: 150 }}
          >
            {uniqueCourses.map((c) => (
              <Option key={c} value={c}>
                {c}
              </Option>
            ))}
          </Select>
        </Col>
        <Col>
          <Select
            placeholder="Semester"
            allowClear
            value={semFilter}
            onChange={setSemFilter}
            style={{ width: 150 }}
          >
            {uniqueSems.map((s) => (
              <Option key={s} value={s}>
                {s}
              </Option>
            ))}
          </Select>
        </Col>
        <Col>
          <Button
            danger
            onClick={() => {
              setSearchText("");
              setCourseFilter(null);
              setSemFilter(null);
            }}
          >
            Clear
          </Button>
        </Col>
      </Row>

      {/* Table */}
      <Table
        rowKey="appId"
        columns={columns}
        dataSource={filteredData}
        bordered
        pagination={{ pageSize: 8 }}
          scroll={{ x: 900 }}
      />
    </Card>
  );
};

export default HostelMessAccountManagement;
