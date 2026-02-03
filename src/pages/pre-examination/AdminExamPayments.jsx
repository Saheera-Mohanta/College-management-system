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
} from "antd";
import {
  ArrowLeftOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const AdminExamForms = () => {
  const navigate = useNavigate();

  const [examForms, setExamForms] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  /* ================= LOAD EXAM FORMS ================= */
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("examForms")) || [];
    setExamForms(data);
  }, []);

  /* ================= VIEW ADMIT CARD ================= */
  const viewAdmitCard = (record) => {
    setSelectedRecord(record);
    setModalOpen(true);
  };

  /* ================= APPROVE ADMIT CARD ================= */
  const approveAdmitCard = (record) => {
    const updated = examForms.map((f) =>
      f.appId === record.appId
        ? {
            ...f,
            status: "ADMIT_APPROVED",
            admitApprovedDate: new Date().toLocaleString(),
          }
        : f
    );

    localStorage.setItem("examForms", JSON.stringify(updated));
    setExamForms(updated);

    message.success("Admit Card Approved Successfully");
  };

  /* ================= PRINT ================= */
  const printAdmitCard = () => {
    window.print();
  };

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
      render: (status) => (
        <Tag color={status === "PAID" ? "green" : "orange"}>{status}</Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => {
        if (status === "ADMIT_APPROVED")
          return <Tag color="green">Approved</Tag>;
        if (status === "PAYMENT_SUCCESS")
          return <Tag color="orange">Pending</Tag>;
        return <Tag>{status}</Tag>;
      },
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

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Row justify="space-between" align="middle">
          <Title level={3} style={{ margin: 0 }}>
            Examination Forms
          </Title>
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/dashboard")}
          >
            Back
          </Button>
        </Row>

        <Divider />

        <Table
          columns={columns}
          dataSource={examForms}
          rowKey="appId"
          pagination={{ pageSize: 5 }}
        />
      </Card>

      {/* ================= ADMIT CARD MODAL ================= */}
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
                <Image
                  width={80}
                  src="/logo.png"
                  fallback="https://via.placeholder.com/80"
                />
              </Col>

              <Col span={12} style={{ textAlign: "center" }}>
                <Title level={3} style={{ marginBottom: 0 }}>
                  MBM University
                </Title>
                <Text>Jodhpur, Rajasthan – 342001</Text>
                <br />
                <Text strong>ADMIT CARD</Text>
              </Col>

              <Col span={6} style={{ textAlign: "right" }}>
                <Image
                  width={100}
                  src={
                    selectedRecord.photo ||
                    "https://via.placeholder.com/100"
                  }
                />
              </Col>
            </Row>

            <Divider />

            {/* ===== STUDENT INFO ===== */}
            <Row gutter={16}>
              <Col span={12}>
                <Text strong>Application ID:</Text> {selectedRecord.appId}
                <br />
                <Text strong>Name:</Text> {selectedRecord.name}
                <br />
                <Text strong>Course:</Text> {selectedRecord.course}
                <br />
                <Text strong>Branch:</Text> {selectedRecord.branch}
                <br />
                <Text strong>Semester:</Text> {selectedRecord.semester}
              </Col>

              <Col span={12}>
                <Text strong>Submit Date:</Text>{" "}
                {selectedRecord.submitDate}
                <br />
                <Text strong>Status:</Text>{" "}
                <Tag color="green">{selectedRecord.status}</Tag>
              </Col>
            </Row>

            <Divider />

            {/* ===== SUBJECT TABLE ===== */}
            <Table
              bordered
              pagination={false}
              size="small"
              columns={[
                { title: "Sr. No.", dataIndex: "sr" },
                { title: "Subject Name", dataIndex: "name" },
                { title: "Subject Code", dataIndex: "code" },
              ]}
              dataSource={selectedRecord.subjects.map((sub, index) => ({
                key: index,
                sr: index + 1,
                name: sub.name,
                code: sub.code,
              }))}
            />

            <Divider />

            {/* ===== SIGNATURES ===== */}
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
