import React, { useEffect, useState } from "react";
import {
  Card,
  Select,
  Table,
  InputNumber,
  Button,
  Tag,
  Typography,
  Row,
  Col,
  message,
  Badge,
} from "antd";
import { CheckOutlined, LockOutlined, EditOutlined } from "@ant-design/icons";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Title, Text } = Typography;

const MarksEntryVerification = () => {
  const navigate = useNavigate();
  /* ================= STATES ================= */
  const [packets, setPackets] = useState([]);
  const [filteredPackets, setFilteredPackets] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [savedMarks, setSavedMarks] = useState([]);

  const [selectedPacket, setSelectedPacket] = useState(null);
  const [scripts, setScripts] = useState([]);
  const [marksData, setMarksData] = useState({});

  const [verified, setVerified] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [filters, setFilters] = useState({
    course: "",
    branch: "",
    semester: "",
    subject: "",
  });

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const pkt = JSON.parse(localStorage.getItem("examinerPackets")) || [];
    const marks = JSON.parse(localStorage.getItem("marksEntry")) || [];
    const map = JSON.parse(localStorage.getItem("studentScriptMappings")) || [];

    const lockedPackets = pkt.filter((p) => p.status === "LOCKED");

    setPackets(lockedPackets);
    setFilteredPackets(lockedPackets);
    setSavedMarks(marks);
    setMappings(map);
  }, []);

  /* ================= FILTER PACKETS ================= */
  useEffect(() => {
    let data = [...packets];

    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        data = data.filter((p) => p[key] === filters[key]);
      }
    });

    setFilteredPackets(data);
  }, [filters, packets]);

  /* ================= SELECT PACKET ================= */
  const onPacketSelect = (code) => {
    const pkt = packets.find((p) => p.packetCode === code);

    if (!pkt) return;

    setSelectedPacket(pkt);
    setScripts(pkt.scripts || []);

    const existingMarks = {};
    let allEntered = true;

    pkt.scripts.forEach((s) => {
      const found = savedMarks.find(
        (m) => m.scriptCode === s.scriptCode && m.packetCode === pkt.packetCode,
      );

      if (found) {
        existingMarks[s.scriptCode] = found.marksObtained;
      } else {
        allEntered = false;
      }
    });

    setMarksData(existingMarks);
    setVerified(allEntered);
    setEditMode(false);
  };

  /* ================= MARKS CHANGE ================= */
  const onMarksChange = (scriptCode, value) => {
    setMarksData({
      ...marksData,
      [scriptCode]: value,
    });
  };

  /* ================= VERIFY ================= */
  const verifyMarks = () => {
    for (let s of scripts) {
      if (marksData[s.scriptCode] === undefined) {
        message.error("Enter marks for all scripts");
        return;
      }
    }
    setVerified(true);
    message.success("Marks verified successfully");
  };

  /* ================= LOCK / SAVE ================= */
  const lockMarks = () => {
    const remaining = savedMarks.filter(
      (m) => m.packetCode !== selectedPacket.packetCode,
    );

    const newRecords = scripts.map((s) => ({
      packetCode: selectedPacket.packetCode,
      scriptCode: s.scriptCode,
      rollNo: s.rollNo,
      studentName: s.studentName,
      subject: selectedPacket.subject,
      marksObtained: marksData[s.scriptCode],
      maxMarks: 100,
      status: "VERIFIED",
    }));

    const final = [...remaining, ...newRecords];

    localStorage.setItem("marksEntry", JSON.stringify(final));
    setSavedMarks(final);

    message.success("Marks locked successfully");
    setEditMode(false);
  };

  /* ================= ENABLE UPDATE ================= */
  const enableEdit = () => {
    setEditMode(true);
    setVerified(false);
  };

  /* ================= UNIQUE FILTER VALUES ================= */
  const unique = (key) => [
    ...new Set(mappings.map((m) => m[key]).filter(Boolean)),
  ];

  /* ================= TABLE ================= */
  const columns = [
    { title: "Roll No", dataIndex: "rollNo" },
    { title: "Student Name", dataIndex: "studentName" },
    {
      title: "Script Code",
      dataIndex: "scriptCode",
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: "Marks (/100)",
      render: (_, r) => (
        <InputNumber
          min={0}
          max={100}
          value={marksData[r.scriptCode]}
          disabled={verified && !editMode}
          onChange={(v) => onMarksChange(r.scriptCode, v)}
        />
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
            📝 Marks Entry & Verification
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
      <Row gutter={[8, 12]} style={{ marginBottom: 16, marginTop: 16 }}>
        {["course", "branch", "semester", "subject"].map((f) => (
          <Col xs={24} sm={12} md={6} key={f}>
            <Select
              placeholder={`Select ${f}`}
              allowClear
              style={{ width: "100%" }}
              onChange={(v) => setFilters({ ...filters, [f]: v })}
            >
              {unique(f).map((v) => (
                <Option key={v} value={v}>
                  {v}
                </Option>
              ))}
            </Select>
          </Col>
        ))}
      </Row>

      {/* PACKET SELECT */}
      <Select
        placeholder="Select Packet"
        style={{ width: "100%", marginBottom: 16 }}
        onChange={onPacketSelect}
      >
        {filteredPackets.map((p) => (
          <Option key={p.packetCode} value={p.packetCode}>
            {p.packetCode} ({p.examiner})
          </Option>
        ))}
      </Select>

      {/* PACKET INFO */}
      {selectedPacket && (
        <Badge.Ribbon
          text={verified ? "LOCKED" : "IN PROGRESS"}
          color={verified ? "green" : "orange"}
        >
          <Card style={{ marginBottom: 16 }}>
            <Text strong>Course:</Text> {selectedPacket.course} <br />
            <Text strong>Branch:</Text> {selectedPacket.branch} <br />
            <Text strong>Semester:</Text> {selectedPacket.semester} <br />
            <Text strong>Subject:</Text> {selectedPacket.subject} <br />
            <Text strong>Examiner:</Text> {selectedPacket.examiner}
          </Card>
        </Badge.Ribbon>
      )}

      {/* TABLE */}
      {scripts.length > 0 && (
        <Table
          columns={columns}
          dataSource={scripts}
          rowKey="scriptCode"
          pagination={false}
          scroll={{ x: "max-content" }}
        />
      )}

      {/* ACTIONS */}
      {scripts.length > 0 && (
        <Row gutter={[8, 12]} style={{ marginTop: 16 }}>
          {!verified && (
            <Col xs={24} sm={8}>
              <Button
                type="primary"
                block
                icon={<CheckOutlined />}
                onClick={verifyMarks}
              >
                Verify
              </Button>
            </Col>
          )}

          {verified && !editMode && (
            <Col xs={24} sm={8}>
              <Button block icon={<EditOutlined />} onClick={enableEdit}>
                Update Marks
              </Button>
            </Col>
          )}

          {(verified || editMode) && (
            <Col xs={24} sm={8}>
              <Button
                type="primary"
                danger
                block
                icon={<LockOutlined />}
                onClick={lockMarks}
                disabled={!verified}
              >
                Lock Marks
              </Button>
            </Col>
          )}
        </Row>
      )}
    </Card>
  );
};

export default MarksEntryVerification;
