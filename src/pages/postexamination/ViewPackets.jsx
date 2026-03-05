import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  Typography,
  Collapse,
  Tag,
  Table,
  Button,
  Select,
  Row,
  Col,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

const ViewPackets = () => {
  const navigate = useNavigate();
  const [packets, setPackets] = useState([]);

  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [semester, setSemester] = useState(null);
  const [subject, setSubject] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("examinerPackets");
    if (stored) {
      setPackets(JSON.parse(stored));
    } else {
      setPackets([]);
    }
  }, []);

  /* ================= UNIQUE FILTER VALUES ================= */
  const courses = [...new Set(packets.map((p) => p.course))];
  const branches = [
    ...new Set(packets.filter((p) => p.course === course).map((p) => p.branch)),
  ];
  const semesters = [
    ...new Set(
      packets.filter((p) => p.branch === branch).map((p) => p.semester)
    ),
  ];
  const subjects = [
    ...new Set(
      packets.filter((p) => p.semester === semester).map((p) => p.subject)
    ),
  ];

  /* ================= FILTERED PACKETS ================= */
  const filteredPackets = packets.filter(
    (p) =>
      (!course || p.course === course) &&
      (!branch || p.branch === branch) &&
      (!semester || p.semester === semester) &&
      (!subject || p.subject === subject)
  );

  /* ================= GROUP PACKETS ================= */
  const grouped = useMemo(() => {
    return filteredPackets.reduce((acc, p) => {
      const key = `${p.course}|${p.branch}|${p.semester}|${p.subject}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});
  }, [filteredPackets]);

  const columns = [
    { title: "Packet Code", dataIndex: "packetCode" },
    { title: "Examiner", dataIndex: "examiner" },
    {
      title: "Copies",
      dataIndex: "copiesAssigned",
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: "Status",
      render: () => <Tag color="green">LOCKED</Tag>,
    },
    { title: "Created On", dataIndex: "createdOn" },
  ];

  // ===== Student Table Columns =====
  const studentColumns = [
    { title: "Student Name", dataIndex: "studentName" },
    { title: "Roll Number", dataIndex: "rollNumber" },
    { title: "Centre", dataIndex: "centre" },
    { title: "Script Code", dataIndex: "scriptCode" },
    {
      title: "Status",
      dataIndex: "status",
      render: (v) => <Tag color={v === "EVALUATED" ? "green" : "orange"}>{v}</Tag>,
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
            📚 Packet Viewer
          </Title>
        </Col>

        <Col xs={24} sm={6} style={{ textAlign: "right" }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} block>
            Back
          </Button>
        </Col>
      </Row>

      {/* FILTERS */}
      <Row gutter={[12, 12]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="Select Course"
            allowClear
            style={{ width: "100%" }}
            onChange={(v) => {
              setCourse(v);
              setBranch(null);
              setSemester(null);
              setSubject(null);
            }}
          >
            {courses.map((c) => (
              <Option key={c}>{c}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="Select Branch"
            allowClear
            value={branch}
            style={{ width: "100%" }}
            onChange={(v) => {
              setBranch(v);
              setSemester(null);
              setSubject(null);
            }}
            disabled={!course}
          >
            {branches.map((b) => (
              <Option key={b}>{b}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="Select Semester"
            allowClear
            value={semester}
            style={{ width: "100%" }}
            onChange={(v) => {
              setSemester(v);
              setSubject(null);
            }}
            disabled={!branch}
          >
            {semesters.map((s) => (
              <Option key={s}>{s}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="Select Subject"
            allowClear
            value={subject}
            style={{ width: "100%" }}
            onChange={setSubject}
            disabled={!semester}
          >
            {subjects.map((s) => (
              <Option key={s}>{s}</Option>
            ))}
          </Select>
        </Col>
      </Row>

      {/* GROUPED VIEW */}
      <Collapse accordion style={{ marginTop: 20 }}>
        {Object.keys(grouped).map((key) => {
          const [c, b, s, sub] = key.split("|");

          return (
            <Panel
              key={key}
              header={
                <Text strong>
                  {c} → {b} → {s} → {sub}
                </Text>
              }
            >
              {/* Packet Table */}
              <Table
                columns={columns}
                dataSource={grouped[key]}
                rowKey="packetCode"
                pagination={false}
                scroll={{ x: "max-content" }}
              />

              {/* Student Table for Each Packet */}
              {grouped[key].map((pkt) => (
                <div key={pkt.packetCode} style={{ marginTop: 16 }}>
                  <Text strong style={{ marginBottom: 8, display: "block" }}>
                    Students in Packet: {pkt.packetCode}
                  </Text>
                  <Table
                    columns={studentColumns}
                    dataSource={pkt.scripts || []}
                    rowKey="scriptCode"
                    pagination={false}
                    scroll={{ x: "max-content" }}
                  />
                </div>
              ))}
            </Panel>
          );
        })}
      </Collapse>
    </Card>
  );
};

export default ViewPackets;