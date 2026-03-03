import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Modal,
  Input,
  Switch,
  Tag,
  message,
  Popconfirm,
  DatePicker,
  Row,
  Col,
} from "antd";
import { PlusOutlined, EditOutlined } from "@ant-design/icons";

const { Title } = Typography;
const { RangePicker } = DatePicker;

const SessionManagement = () => {
  const [sessions, setSessions] = useState([]);

  // create session
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [sessionName, setSessionName] = useState("");

  // admission update
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [admissionDates, setAdmissionDates] = useState([]);
  const [admissionOpen, setAdmissionOpen] = useState(true);
  const [totalDays, setTotalDays] = useState(0);

  /* ======================
     LOAD DATA
  ====================== */
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("sessions")) || [];
    setSessions(data);
  }, []);

  /* ======================
     CREATE SESSION
  ====================== */
  const createSession = () => {
    if (!sessionName) {
      message.error("Session name required");
      return;
    }

    if (sessions.find((s) => s.session === sessionName)) {
      message.error("Session already exists");
      return;
    }

    const newSession = {
      id: Date.now(),
      session: sessionName,
      admissionStart: null,
      admissionEnd: null,
      admissionDays: 0,
      admissionOpen: false,
    };

    const updated = [...sessions, newSession];
    localStorage.setItem("sessions", JSON.stringify(updated));
    setSessions(updated);

    message.success("Session created");
    setSessionName("");
    setIsCreateModalOpen(false);
  };

  /* ======================
     DATE CHANGE HANDLER
  ====================== */
  const handleDateChange = (dates) => {
    setAdmissionDates(dates);

    if (dates && dates.length === 2) {
      const days =
        dates[1].diff(dates[0], "day") + 1; // inclusive
      setTotalDays(days);
    } else {
      setTotalDays(0);
    }
  };

  /* ======================
     UPDATE ADMISSION WINDOW
  ====================== */
  const updateAdmissionDates = () => {
    if (!admissionDates || admissionDates.length !== 2) {
      message.error("Select admission dates");
      return;
    }

    const updated = sessions.map((s) =>
      s.id === editingSession.id
        ? {
            ...s,
            admissionStart: admissionDates[0].format("YYYY-MM-DD"),
            admissionEnd: admissionDates[1].format("YYYY-MM-DD"),
            admissionDays: totalDays,
            admissionOpen,
          }
        : s
    );

    localStorage.setItem("sessions", JSON.stringify(updated));
    setSessions(updated);

    message.success("Admission window updated");
    setIsDateModalOpen(false);
    setAdmissionDates([]);
    setTotalDays(0);
  };

  /* ======================
     DELETE
  ====================== */
  const deleteSession = (id) => {
    const updated = sessions.filter((s) => s.id !== id);
    localStorage.setItem("sessions", JSON.stringify(updated));
    setSessions(updated);
    message.success("Session deleted");
  };

  /* ======================
     TABLE
  ====================== */
  const columns = [
    {
      title: "Session",
      dataIndex: "session",
    },
    {
      title: "Admission Window",
      render: (_, r) =>
        r.admissionStart ? (
          <>
            {r.admissionStart} → {r.admissionEnd}
            <br />
            <Tag color="blue">{r.admissionDays} Days</Tag>
          </>
        ) : (
          <Tag color="orange">Not Set</Tag>
        ),
    },
    {
      title: "Admission",
      dataIndex: "admissionOpen",
      render: (v) =>
        v ? <Tag color="green">Open</Tag> : <Tag color="red">Closed</Tag>,
    },
    {
      title: "Action",
      render: (_, r) => (
        <Space wrap>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingSession(r);
              setAdmissionOpen(r.admissionOpen);
              setIsDateModalOpen(true);
            }}
          >
            Set Dates
          </Button>

          <Popconfirm
            title="Delete this session?"
            onConfirm={() => deleteSession(r.id)}
          >
            <Button danger size="small">
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 16, background: "#f5f7fb", minHeight: "100vh" }}>
      <Row justify="center">
        <Col xs={24} md={20}>
          <Card>
            <Row justify="space-between" align="middle">
              <Title level={4}>Session Management</Title>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setIsCreateModalOpen(true)}
              >
                Create Session
              </Button>
            </Row>

            <Table
              columns={columns}
              dataSource={sessions}
              rowKey="id"
              pagination={{ pageSize: 5 }}
              scroll={{ x: 600 }}
            />
          </Card>
        </Col>
      </Row>

      {/* CREATE SESSION */}
      <Modal
        title="Create Academic Session"
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
        onOk={createSession}
      >
        <Input
          placeholder="Session (e.g. 2026-2027)"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
        />
      </Modal>

      {/* ADMISSION DATE MODAL */}
      <Modal
        title={`Admission Window – ${editingSession?.session || ""}`}
        open={isDateModalOpen}
        onCancel={() => setIsDateModalOpen(false)}
        onOk={updateAdmissionDates}
      >
        <RangePicker
          style={{ width: "100%", marginBottom: 12 }}
          onChange={handleDateChange}
        />

        {totalDays > 0 && (
          <Tag color="purple" style={{ marginBottom: 12 }}>
            Admission Open for {totalDays} Days
          </Tag>
        )}

        <div style={{ marginTop: 8 }}>
          Admission Open:{" "}
          <Switch
            checked={admissionOpen}
            onChange={(v) => setAdmissionOpen(v)}
          />
        </div>
      </Modal>
    </div>
  );
};

export default SessionManagement;