import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Typography,
  Card,
  Popconfirm,
  message,
} from "antd";
import { EyeOutlined, DeleteOutlined } from "@ant-design/icons";

const { Title } = Typography;

const HostelStudentList = () => {
  const [students, setStudents] = useState([]);

  // ===== LOAD FROM LOCAL STORAGE =====
  useEffect(() => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    // ✅ FILTER ONLY HOSTEL SELECTED & ADMISSION CLEARED
    const hostelStudents = applications
      .filter(
        (app) =>
          app.hostel === "Yes" &&
          app.interviewResult === "Selected" &&
          app.seatStatus === "Allocated"
      )
      .map((app, index) => ({
        key: index,
        appId: app.appId,
        name: `${app.fullName} ${app.lastName}`,
        course: app.course,
        branch: app.branchAllocated || app.branch,
        email: app.email,
        hostelStatus: "Allotted",
      }));

    setStudents(hostelStudents);
  }, []);

  // ===== REMOVE HOSTEL =====
  const removeHostel = (appId) => {
    let applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    applications = applications.map((app) =>
      app.appId === appId
        ? { ...app, hostel: "No" }
        : app
    );

    localStorage.setItem(
      "applications",
      JSON.stringify(applications)
    );

    setStudents(
      students.filter((s) => s.appId !== appId)
    );

    message.success("Hostel removed successfully");
  };

  // ===== TABLE COLUMNS =====
  const columns = [
    {
      title: "Application ID",
      dataIndex: "appId",
    },
    {
      title: "Student Name",
      dataIndex: "name",
    },
    {
      title: "Course",
      dataIndex: "course",
    },
    {
      title: "Branch",
      dataIndex: "branch",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Hostel Status",
      dataIndex: "hostelStatus",
      render: (status) => (
        <Tag color="green">{status}</Tag>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() =>
              message.info(
                `Viewing ${record.name}`
              )
            }
          >
            View
          </Button>

          <Popconfirm
            title="Remove hostel for this student?"
            onConfirm={() =>
              removeHostel(record.appId)
            }
          >
            <Button danger icon={<DeleteOutlined />}>
              Remove
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Title level={4}>
        Hostel Student List
      </Title>

      <Table
        columns={columns}
        dataSource={students}
        pagination={{ pageSize: 5 }}
      />
    </Card>
  );
};

export default HostelStudentList;