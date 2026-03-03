import React, { useEffect, useState } from "react";
import { Card, Table, Select, Tag, Typography, message } from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

const AdminRevaluationDashboard = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const stored =
      JSON.parse(localStorage.getItem("revaluationApplications")) || [];
    setData(stored);
  }, []);

  const updateStatus = (id, newStatus) => {
    const updated = data.map((item) =>
      item.id === id ? { ...item, status: newStatus } : item
    );

    setData(updated);
    localStorage.setItem(
      "revaluationApplications",
      JSON.stringify(updated)
    );

    message.success("Status updated successfully");
  };

  const columns = [
    {
      title: "Student",
      dataIndex: "studentName",
      render: (_, r) => (
        <div>
          <strong>{r.studentName}</strong>
          <div className="text-muted" style={{ fontSize: 12 }}>
            Roll: {r.rollNo}
          </div>
        </div>
      ),
    },
    {
      title: "Course",
      render: (_, r) => (
        <>
          <Tag color="blue">{r.course}</Tag>
          <Tag color="purple">{r.branch}</Tag>
          <Tag color="green">Sem {r.semester}</Tag>
        </>
      ),
    },
    {
      title: "Subject",
      dataIndex: "subject",
    },
    {
      title: "Fee",
      render: () => <Tag color="gold">₹500 PAID</Tag>,
    },
    {
      title: "Status",
      render: (_, r) => (
        <Select
          value={r.status}
          style={{ width: 180 }}
          onChange={(value) => updateStatus(r.id, value)}
        >
          <Option value="APPLIED">APPLIED</Option>
          <Option value="UNDER_REVALUATION">
            UNDER REVALUATION
          </Option>
          <Option value="COMPLETED">COMPLETED</Option>
        </Select>
      ),
    },
    {
      title: "Applied On",
      dataIndex: "appliedOn",
    },
  ];

  return (
    <div className="container py-4">
      <Card className="shadow-sm rounded-4">
        <div className="d-flex align-items-center mb-3">
          <i className="bi bi-speedometer2 fs-3 text-primary me-2"></i>
          <Title level={4} className="mb-0">
            Revaluation Dashboard (Admin)
          </Title>
        </div>

        <Text type="secondary">
          Manage student revaluation applications
        </Text>

        <div className="table-responsive mt-3">
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        </div>
      </Card>
    </div>
  );
};

export default AdminRevaluationDashboard;