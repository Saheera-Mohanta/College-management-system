import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Card,
  Modal,
  Typography,
  Row,
  Col,
  Divider,
  Image,
  message,
  Select,
} from "antd";
import {
  ArrowLeftOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/logo.png";

const { Title, Text } = Typography;

const AdminExamForms = () => {
  const navigate = useNavigate();

  const [examForms, setExamForms] = useState([]);
  const [timeTable, setTimeTable] = useState([]); // ✅ NEW
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  // ================= FILTER STATES =================
  const [filterCourse, setFilterCourse] = useState("");
  const [filterBranch, setFilterBranch] = useState("");
  const [filterBatch, setFilterBatch] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterCode, setFilterCode] = useState("");
  const [examControls, setExamControls] = useState([]);

  useEffect(() => {
    setExamForms(JSON.parse(localStorage.getItem("examForms")) || []);
    setTimeTable(JSON.parse(localStorage.getItem("timetable")) || []);
    setExamControls(JSON.parse(localStorage.getItem("examControls")) || []);
  }, []);

  /* ================= LOAD DATA ================= */

  /* ================= VIEW ADMIT CARD ================= */
  const viewAdmitCard = (record) => {
    setSelectedRecord(record);
    setModalOpen(true);
  };

  /* ================= APPROVE ================= */
  const approveAdmitCard = (record) => {
    const updated = examForms.map((f) =>
      f.appId === record.appId
        ? {
            ...f,
            status: "ADMIT_APPROVED",
            admitApprovedDate: new Date().toLocaleString(),
          }
        : f,
    );

    localStorage.setItem("examForms", JSON.stringify(updated));
    setExamForms(updated);
    message.success("Admit Card Approved Successfully");
  };

  /* ================= PRINT ================= */
  const printAdmitCard = () => window.print();

  /* ================= TABLE COLUMNS ================= */
  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "name" },
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branch" },
    { title: "Semester", dataIndex: "semester" },
    {
      title: "Payment",
      dataIndex: "paymentStatus",
      render: (s) => <Tag color={s === "PAID" ? "green" : "orange"}>{s}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) =>
        s === "ADMIT_APPROVED" ? (
          <Tag color="green">Approved</Tag>
        ) : (
          <Tag color="orange">Pending</Tag>
        ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => viewAdmitCard(record)}>
            View
          </Button>
          {record.status !== "ADMIT_APPROVED" && (
            <Button
              type="link"
              icon={<CheckCircleOutlined />}
              onClick={() => approveAdmitCard(record)}
            >
              Approve
            </Button>
          )}
        </>
      ),
    },
  ];

  const filteredExamForms = examForms.filter((f) => {
    return (
      (!filterCourse || f.course === filterCourse) &&
      (!filterBranch || f.branch === filterBranch) &&
      (!filterSemester || String(f.semester) === filterSemester) &&
      (!filterCode || f.subjects?.some((s) => s.code === filterCode)) &&
      (!filterBatch ||
        examControls.some(
          (ec) =>
            ec.course === f.course &&
            ec.branch === f.branch &&
            ec.semester === String(f.semester) &&
            ec.batch === filterBatch,
        ))
    );
  });

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Row justify="space-between" align="middle">
          <Title level={3} style={{ margin: 10 }}>
            Admit Card Genrate
          </Title>
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/dashboard")}
          >
            Back
          </Button>
        </Row>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Select
              placeholder="Course"
              allowClear
              style={{ width: "100%" }}
              onChange={setFilterCourse}
            >
              {[...new Set(examForms.map((e) => e.course))].map((c) => (
                <Select.Option key={c} value={c}>
                  {c}
                </Select.Option>
              ))}
            </Select>
          </Col>

          <Col span={4}>
            <Select
              placeholder="Branch"
              allowClear
              style={{ width: "100%" }}
              onChange={setFilterBranch}
            >
              {[...new Set(examForms.map((e) => e.branch))].map((b) => (
                <Select.Option key={b} value={b}>
                  {b}
                </Select.Option>
              ))}
            </Select>
          </Col>

          <Col span={4}>
            <Select
              placeholder="Batch"
              allowClear
              style={{ width: "100%" }}
              onChange={setFilterBatch}
            >
              {[...new Set(examControls.map((e) => e.batch))].map((b) => (
                <Select.Option key={b} value={b}>
                  {b}
                </Select.Option>
              ))}
            </Select>
          </Col>

          <Col span={4}>
            <Select
              placeholder="Semester"
              allowClear
              style={{ width: "100%" }}
              onChange={setFilterSemester}
            >
              {[...new Set(examForms.map((e) => e.semester))].map((s) => (
                <Select.Option key={s} value={String(s)}>
                  Sem {s}
                </Select.Option>
              ))}
            </Select>
          </Col>

          <Col span={4}>
            <Button
              danger
              block
              onClick={() => {
                setFilterCourse("");
                setFilterBranch("");
                setFilterBatch("");
                setFilterSemester("");
                setFilterCode("");
              }}
            >
              Clear
            </Button>
          </Col>
        </Row>

        <Divider />

        <Table
          columns={columns}
          dataSource={filteredExamForms}
          rowKey="appId"
          pagination={{ pageSize: 5 }}
          scroll={{ x: 900 }}
        />
      </Card>

      {/* ================= ADMIT CARD ================= */}
      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            onClick={printAdmitCard}
          >
            Print Admit Card
          </Button>,
        ]}
        width={900}
      >
        {selectedRecord && (
          <Card bordered style={{ border: "1px solid #000", padding: 20 }}>
            {/* ===== HEADER ===== */}
            <Row align="middle">
              <Col span={6}>
                <Image width={80} src={logo} preview={false} />
              </Col>

              <Col span={12} style={{ textAlign: "center" }}>
                <Title level={3} style={{ marginBottom: 0 }}>
                  ABC University
                </Title>
                <Text>Jamshedpur, Jharkhand – 831001</Text>
                <br />
                <Text strong>ADMIT CARD</Text>
              </Col>

              <Col span={6} style={{ textAlign: "right" }}>
                <Image
                  width={100}
                  src={
                    selectedRecord.photo || "https://via.placeholder.com/100"
                  }
                />
              </Col>
            </Row>

            <Divider />

            {/* ===== STUDENT INFO ===== */}
            <Row gutter={16}>
              <Col span={12}>
                <Text strong>Name:</Text> {selectedRecord.name}
                <br />
                <Text strong>Course:</Text> {selectedRecord.course}
                <br />
                <Text strong>Branch:</Text> {selectedRecord.branch}
                <br />
                <Text strong>Semester:</Text> {selectedRecord.semester}
              </Col>

              <Col span={12}>
                <Text strong>Application ID:</Text> {selectedRecord.appId}
                <br />
                <Text strong>Examination Centre:</Text> ABC University Campus
                <br />
                <Text strong>Room No:</Text> A-102
              </Col>
            </Row>

            <Divider />

            {/* ===== SUBJECT + TIMETABLE ===== */}
            <Table
              bordered
              pagination={false}
              size="small"
              columns={[
                { title: "Sr. No.", dataIndex: "sr" },
                { title: "Subject Name", dataIndex: "name" },
                { title: "Subject Code", dataIndex: "code" },
                { title: "Exam Date", dataIndex: "examDate" },
                { title: "Exam Time", dataIndex: "examTime" },
              ]}
              dataSource={selectedRecord.subjects.map((sub, index) => {
                const match = timeTable.find(
                  (t) =>
                    t.course === selectedRecord.course &&
                    t.branch === selectedRecord.branch &&
                    String(t.semester) === String(selectedRecord.semester) &&
                    t.paperCode === sub.code,
                );

                return {
                  key: index,
                  sr: index + 1,
                  name: sub.name,
                  code: sub.code,
                  examDate: match?.examDate || "Not Scheduled",
                  examTime: match?.examTime || "Not Scheduled",
                };
              })}
            />

            <Divider />

            {/* ===== SIGN ===== */}
            <Row justify="space-between">
              <Col style={{ textAlign: "center" }}>
                <Text>__________________________</Text>
                <br />
                <Text>Controller of Examination</Text>
              </Col>

              <Col style={{ textAlign: "center" }}>
                <Text>__________________________</Text>
                <br />
                <Text>Candidate Signature</Text>
              </Col>
            </Row>
          </Card>
        )}
      </Modal>
    </div>
  );
};

export default AdminExamForms;
