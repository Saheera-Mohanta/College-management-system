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
  Input,
  Badge,
  Divider,
} from "antd";
import {
  ArrowLeftOutlined,
  LockOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Title, Text } = Typography;

const PacketPreparation = () => {
  const navigate = useNavigate();

  const [mappings, setMappings] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [batch, setBatch] = useState(""); // batch state
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [examiner, setExaminer] = useState("");
  const [examiners, setExaminers] = useState([]);

  const [copyCount, setCopyCount] = useState(0);

  const [packets, setPackets] = useState([]);
  const [searched, setSearched] = useState(false);
  const [packetCode, setPacketCode] = useState("");

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    // Fetch mappings from studentAnswerScripts
    const scripts = JSON.parse(localStorage.getItem("studentAnswerScripts")) || [];
    const allMappings = scripts.flatMap((s) =>
      s.students.map((student) => ({
        course: s.course,
        branch: s.branch,
        batch: s.batch,
        semester: s.semester,
        subject: s.subject,
        rollNo: student.roll,
        studentName: student.name,
        scriptCode: student.script,
        centre: student.centre,
      }))
    );
    setMappings(allMappings);

    setPackets(JSON.parse(localStorage.getItem("examinerPackets")) || []);
    setExaminers(JSON.parse(localStorage.getItem("examinerList")) || []);
  }, []);

  /* ================= UNIQUE DROPDOWNS ================= */
  const uniq = (key) => [...new Set(mappings.map((m) => m[key]))];

  /* ================= SEARCH ================= */
  const applyFilter = () => {
    if (!course || !branch || !batch || !semester || !subject) {
      message.error("Please select all filters");
      return;
    }

    // initial filter
    let data = mappings.filter(
      (m) =>
        m.course === course &&
        m.branch === branch &&
        m.batch === batch &&
        m.semester === semester &&
        m.subject === subject
    );

    // exclude scripts already assigned in packets
    const assignedScripts = packets.flatMap((p) => p.scripts.map((s) => s.scriptCode));
    data = data.filter((s) => !assignedScripts.includes(s.scriptCode));

    if (data.length === 0) {
      message.error("All scripts for this selection are already assigned in packets.");
      setFiltered([]);
      setSearched(false);
      return;
    }

    setFiltered(data);
    setSearched(true);
  };

  /* ================= PACKET CODE ================= */
  const generatePacketCode = () => {
    const count = packets.length + 1;
    return `PKT-${course}-${branch}-${batch}-${semester}-${subject}-${String(
      count
    ).padStart(4, "0")}`;
  };

  /* ================= CREATE PACKET ================= */
  const createPacket = () => {
    const trimmedExaminer = examiner.trim();

    if (!trimmedExaminer || !copyCount) {
      message.error("Examiner & copy count required");
      return;
    }

    if (filtered.length === 0) {
      message.error("No scripts found");
      return;
    }

    if (copyCount > filtered.length) {
      message.error("Copy count exceeds available scripts");
      return;
    }

    /* 🔹 AUTO SAVE EXAMINER */
    if (!examiners.includes(trimmedExaminer)) {
      const updatedExaminers = [...examiners, trimmedExaminer];
      setExaminers(updatedExaminers);
      localStorage.setItem("examinerList", JSON.stringify(updatedExaminers));
    }

    const code = generatePacketCode();
    setPacketCode(code);

    const packet = {
      packetCode: code,
      examiner: trimmedExaminer,
      course,
      branch,
      batch,
      semester,
      subject,
      copiesAssigned: copyCount,
      scripts: filtered.slice(0, copyCount),
      status: "LOCKED",
      createdOn: new Date().toLocaleString(),
    };

    const updatedPackets = [...packets, packet];
    setPackets(updatedPackets);
    localStorage.setItem("examinerPackets", JSON.stringify(updatedPackets));

    message.success("Packet created & locked successfully");
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Roll No", dataIndex: "rollNo" },
    { title: "Student Name", dataIndex: "studentName" },
    {
      title: "Script Code",
      dataIndex: "scriptCode",
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
  ];

  return (
    <Card bordered={false}>
      {/* HEADER */}
      <Row
        justify="space-between"
        align="middle"
        gutter={[8, 8]}
        style={{ flexWrap: "wrap" }}
      >
        <Title level={3}>📦 Packet Preparation (Examiner-wise)</Title>
        <Row gutter={8}>
          <Col>
            <Button onClick={() => navigate("/teacher/view-packets")}>
              View Packets
            </Button>
          </Col>
          <Col>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
              Back
            </Button>
          </Col>
        </Row>
      </Row>

      <Divider />

      {/* FILTERS */}
      <Row gutter={[12, 12]}>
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
            placeholder="Batch"
            onChange={setBatch}
            style={{ width: "100%" }}
          >
            {uniq("batch").map((v) => (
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

      <Button
        type="primary"
        icon={<SearchOutlined />}
        onClick={applyFilter}
        block
        style={{ marginTop: 16 }}
      >
        Search Scripts
      </Button>

      <Divider />

      {/* EXAMINER INPUT */}
      <Row gutter={[12, 12]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="Enter Examiner Name"
            value={examiner}
            onChange={(e) => setExaminer(e.target.value)}
          />
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="No. of Copies"
            type="number"
            min={1}
            value={copyCount}
            onChange={(e) => setCopyCount(Number(e.target.value))}
          />
        </Col>
      </Row>

      {/* CREATE BUTTON */}
      <Button
        type="primary"
        icon={<LockOutlined />}
        onClick={createPacket}
        block
        style={{ width: 250, marginTop: 20 }}
      >
        Create & Lock Packet
      </Button>

      {/* PACKET INFO */}
      {packetCode && (
        <Badge.Ribbon text="PACKET CREATED" color="green">
          <Card style={{ marginTop: 20 }}>
            <Text strong>Packet Code:</Text> {packetCode}
            <br />
            <Text strong>Examiner:</Text> {examiner}
            <br />
            <Text strong>Copies Assigned:</Text> {copyCount}
            <br />
            <Text strong>Batch:</Text> {batch}
          </Card>
        </Badge.Ribbon>
      )}

      {/* TABLE */}
      {searched && (
        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="scriptCode"
          scroll={{ x: "max-content" }}
          pagination={false}
          rowClassName={(_, i) => (i < copyCount ? "highlight-row" : "")}
          style={{ marginTop: 24 }}
        />
      )}
    </Card>
  );
};

export default PacketPreparation;