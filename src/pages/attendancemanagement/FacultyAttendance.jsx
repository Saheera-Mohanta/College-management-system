import React, { useState } from "react";
import {
  Card,
  Row,
  Col,
  Select,
  DatePicker,
  Table,
  Tag,
  Button,
} from "antd";
import {
  SearchOutlined,
  DownloadOutlined,
} from "@ant-design/icons";

const { Option } = Select;

export default function FacultyAttendance() {
  const [loading, ] = useState(false);

  const columns = [
    {
      title: "Faculty ID",
      dataIndex: "facultyId",
      key: "facultyId",
    },
    {
      title: "Faculty Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        if (status === "Present") return <Tag color="green">Present</Tag>;
        if (status === "Absent") return <Tag color="red">Absent</Tag>;
        return <Tag color="orange">On Leave</Tag>;
      },
    },
  ];

  const data = [
    {
      key: 1,
      facultyId: "FAC101",
      name: "Dr. R. Sharma",
      department: "CSE",
      status: "Present",
    },
    {
      key: 2,
      facultyId: "FAC102",
      name: "Prof. Neha Verma",
      department: "ECE",
      status: "On Leave",
    },
  ];

  return (
    <Card
      title="Faculty Attendance"
      extra={
        <Button
          icon={<DownloadOutlined />}
          type="default"
        >
          Export
        </Button>
      }
    >
      {/* FILTER SECTION */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Select
            placeholder="Select Department"
            style={{ width: "100%" }}
          >
            <Option value="CSE">CSE</Option>
            <Option value="ECE">ECE</Option>
            <Option value="ME">ME</Option>
          </Select>
        </Col>

        <Col span={6}>
          <DatePicker style={{ width: "100%" }} />
        </Col>

        <Col span={6}>
          <Button
            type="primary"
            icon={<SearchOutlined />}
            block
          >
            Search
          </Button>
        </Col>
      </Row>

      {/* ATTENDANCE TABLE */}
      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </Card>
  );
}
