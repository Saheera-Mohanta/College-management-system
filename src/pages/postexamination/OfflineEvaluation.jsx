import React, { useEffect, useState } from "react";
import {
  Card,
  Select,
  Button,
  Table,
  Tag,
  Typography,
  Row,
  Col,
  message,
  Badge,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Title } = Typography;

const OfflineEvaluation = () => {
  const navigate = useNavigate();

  const [packets, setPackets] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searched, setSearched] = useState(false);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [examiner, setExaminer] = useState("");

  /* ================= LOAD PACKETS ================= */
  useEffect(() => {
    const data =
      JSON.parse(localStorage.getItem("examinerPackets")) || [];
    setPackets(data);
  }, []);

  /* ================= UNIQUE DROPDOWNS ================= */
  const uniq = (key) => [...new Set(packets.map((p) => p[key]))];

  /* ================= SEARCH ================= */
  const searchPackets = () => {
    if (!course || !branch || !semester || !subject) {
      message.error("Please select all filters");
      return;
    }

    const data = packets.filter(
      (p) =>
        p.course === course &&
        p.branch === branch &&
        p.semester === semester &&
        p.subject === subject &&
        (!examiner || p.examiner === examiner)
    );

    setFiltered(data);
    setSearched(true);
  };

  /* ================= UPDATE STATUS ================= */
  const updateStatus = (packetCode, status) => {
    const updated = packets.map((p) =>
      p.packetCode === packetCode
        ? {
            ...p,
            evaluationStatus: status,
            evaluatedOn:
              status === "EVALUATED"
                ? new Date().toLocaleString()
                : p.evaluatedOn,
          }
        : p
    );

    setPackets(updated);
    localStorage.setItem("examinerPackets", JSON.stringify(updated));
    message.success("Status updated");
    searchPackets();
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Packet Code", dataIndex: "packetCode" },
    { title: "Examiner", dataIndex: "examiner" },
    { title: "Subject", dataIndex: "subject" },
    {
      title: "Copies",
      dataIndex: "copiesAssigned",
      render: (v) => <Badge count={v} color="blue" />,
    },
    {
      title: "Status",
      dataIndex: "evaluationStatus",
      render: (v) => {
        if (v === "EVALUATED")
          return <Tag color="green">Evaluated</Tag>;
        if (v === "IN_PROGRESS")
          return <Tag color="orange">In Evaluation</Tag>;
        return <Tag color="red">Pending</Tag>;
      },
    },
    {
      title: "Action",
      render: (_, r) => (
        <>
          {r.evaluationStatus !== "IN_PROGRESS" && (
            <Button
              size="small"
              onClick={() =>
                updateStatus(r.packetCode, "IN_PROGRESS")
              }
            >
              Start
            </Button>
          )}
          &nbsp;
          {r.evaluationStatus !== "EVALUATED" && (
            <Button
              size="small"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() =>
                updateStatus(r.packetCode, "EVALUATED")
              }
            >
              Complete
            </Button>
          )}
        </>
      ),
    },
  ];

  return (
  <Card>
    {/* HEADER */}
    <Row
      justify="space-between"
      align="middle"
      gutter={[8, 8]}
      style={{ flexWrap: "wrap" }}
    >
      <Col xs={24} sm={18}>
        <Title level={3} style={{ marginBottom: 0 }}>
          📝 Offline Evaluation Tracking
        </Title>
      </Col>

      <Col xs={24} sm={6} style={{ textAlign: "right" }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          block
        >
          Back
        </Button>
      </Col>
    </Row>

    {/* FILTERS */}
    <Row gutter={[8, 12]} style={{ marginTop: 16 }}>
      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Course"
          onChange={setCourse}
          style={{ width: "100%" }}
        >
          {uniq("course").map((v) => (
            <Option key={v}>{v}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Branch"
          onChange={setBranch}
          style={{ width: "100%" }}
        >
          {uniq("branch").map((v) => (
            <Option key={v}>{v}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Semester"
          onChange={setSemester}
          style={{ width: "100%" }}
        >
          {uniq("semester").map((v) => (
            <Option key={v}>{v}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Subject"
          onChange={setSubject}
          style={{ width: "100%" }}
        >
          {uniq("subject").map((v) => (
            <Option key={v}>{v}</Option>
          ))}
        </Select>
      </Col>
    </Row>

    <Row gutter={[8, 12]} style={{ marginTop: 12 }}>
      <Col xs={24} sm={12} md={6}>
        <Select
          placeholder="Examiner (optional)"
          onChange={setExaminer}
          style={{ width: "100%" }}
          allowClear
        >
          {uniq("examiner").map((v) => (
            <Option key={v}>{v}</Option>
          ))}
        </Select>
      </Col>

      <Col xs={24} sm={12} md={6}>
        <Button
          type="primary"
          icon={<SyncOutlined />}
          onClick={searchPackets}
          block
        >
          Search Packets
        </Button>
      </Col>
    </Row>

    {/* TABLE */}
    {searched && (
      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="packetCode"
        pagination={false}
        scroll={{ x: "max-content" }}
        style={{ marginTop: 24 }}
      />
    )}
  </Card>
);
};

export default OfflineEvaluation;