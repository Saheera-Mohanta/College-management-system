import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  message,
} from "antd";
import {
  CheckCircleOutlined,
  EyeOutlined,
  DownloadOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function IdCardApproval() {
  const [applications, setApplications] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const idCardRef = useRef(null);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("idApplications")) || [];
    setApplications(data);
  }, []);

  const approveApplication = (record) => {
    // 1️⃣ Update status
    const updated = applications.map((item) =>
      item.appId === record.appId
        ? { ...item, status: "APPROVED" }
        : item
    );

    setApplications(updated);
    localStorage.setItem("idApplications", JSON.stringify(updated));

    // 2️⃣ 🔥 ADD NOTICE LOGIC (HERE ONLY)
    const notices =
      JSON.parse(localStorage.getItem("studentNotices")) || [];

    const alreadyExists = notices.some(
      (n) => n.appId === record.appId && n.type === "ID_CARD"
    );

    if (!alreadyExists) {
      notices.push({
        appId: record.appId,
        type: "ID_CARD",
        message:
          "Your ID card is approved. Collect it from the office.",
      });
    }

    localStorage.setItem("studentNotices", JSON.stringify(notices));

    message.success("ID Card Approved");
  };



  /* ================= DOWNLOAD ================= */
  const downloadIdCard = async () => {
    if (!idCardRef.current) return;

    const canvas = await html2canvas(idCardRef.current, {
      scale: 3,
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgHeight = (canvas.height * pageWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, pageWidth - 20, imgHeight);
    pdf.save(`${previewData.fullName}_ID_Card.pdf`);
  };

  /* ================= PRINT ================= */
  const printIdCard = () => {
    if (!idCardRef.current) return;

    const win = window.open("", "_blank", "width=900,height=650");
    win.document.write(`
      <html>
        <head>
          <title>ID Card Print</title>
          <style>
            body {
              font-family: Arial;
              display: flex;
              justify-content: center;
              padding: 20px;
            }
            #idCardPreview {
              display: flex;
              gap: 30px;
            }
          </style>
        </head>
        <body>
          ${idCardRef.current.outerHTML}
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Applicant ID", dataIndex: "appId" },
    { title: "Student Name", dataIndex: "fullName" },
    { title: "Course", dataIndex: "course" },
    { title: "Session", dataIndex: "session" },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => (
        <Tag color={status === "APPROVED" ? "green" : "orange"}>
          {status}
        </Tag>
      ),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Space>
          {/* 🔹 PREVIEW BUTTON */}
          <Button
            icon={<EyeOutlined />}
            onClick={() => setPreviewData(record)}
          >
            Preview
          </Button>

          {/* 🔹 APPROVE */}
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            disabled={record.status !== "ID_APPLICATION_SUBMITTED"}
            onClick={() => approveApplication(record)}
          >
            Approve
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card
        title="ID Card Approval"
        style={{
          width: "100%",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        <Table
          columns={columns}
          dataSource={applications}
          rowKey="appId"
          scroll={{ x: 800 }}
        />
      </Card>

      {/* ================= PREVIEW MODAL ================= */}
      <Modal
        open={!!previewData}
        onCancel={() => setPreviewData(null)}
        width={window.innerWidth < 768 ? "95%" : 850}
        footer={[
          <Button
            key="download"
            icon={<DownloadOutlined />}
            onClick={downloadIdCard}
          >
            Download
          </Button>,
          <Button
            key="print"
            icon={<PrinterOutlined />}
            onClick={printIdCard}
          >
            Print
          </Button>,
        ]}
      >
        {previewData && (
          <div
            id="idCardPreview"
            ref={idCardRef}
            style={{
              display: "flex",
              gap: 30,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {/* ================= FRONT SIDE ================= */}
            <div
              style={{
                width: "100%",
                maxWidth: 380,
                borderRadius: 15,
                overflow: "hidden",
                boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
                fontFamily: "Arial",
                backgroundColor: "#fff",
                border: "1px solid #ddd",
              }}
            >
              <div
                style={{
                  backgroundColor: "#004080",
                  color: "#fff",
                  padding: "14px 0",
                  textAlign: "center",
                  fontWeight: "bold",
                  fontSize: 18,
                }}
              >
                ABC University
              </div>

              <div style={{ display: "flex", padding: 20, gap: 16 }}>
                <div
                  style={{
                    width: 100,
                    height: 120,
                    borderRadius: 10,
                    border: "2px solid #004080",
                    backgroundColor: "#e8e8e8",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {previewData.photo ? (
                    <img
                      src={previewData.photo}
                      alt="Student"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 12, color: "#555" }}>
                      NO PHOTO
                    </span>
                  )}
                </div>


                <div style={{ fontSize: 14, lineHeight: 1.6 }}>
                  <p><b>Name:</b> {previewData.fullName}</p>
                  <p><b>DOB:</b> {previewData.dob}</p>
                  <p><b>Course:</b> {previewData.course}</p>
                  <p><b>Blood Group:</b> {previewData.bloodGroup}</p>
                  <p><b>Session:</b> {previewData.session}</p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "12px 20px",
                  backgroundColor: "#f7f7f7",
                  fontSize: 12,
                }}
              >
                <span>Authorized Sign</span>
                <span>ID Card</span>
              </div>
            </div>

            {/* ================= BACK SIDE ================= */}
            <div
              style={{
                width: "100%",
                maxWidth: 380,
                borderRadius: 15,
                overflow: "hidden",
                boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
                fontFamily: "Arial",
                backgroundColor: "#f9f9f9",
                border: "1px solid #ddd",
              }}
            >
              <div
                style={{
                  backgroundColor: "#004080",
                  color: "#fff",
                  padding: "10px 0",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                Student ID – Back Side
              </div>

              <div style={{ padding: 16, fontSize: 13 }}>
                <p><b>Emergency Contact:</b> +91-XXXXXXXXXX</p>
                <p><b>University Address:</b> ABC University, Jamshedpur, Jharkhand – 831001</p>
                <ul>
                  <li>Carry this card inside campus</li>
                  <li>Non-transferable</li>
                  <li>Report if lost</li>
                </ul>
                <p style={{ textAlign: "center", marginTop: 20 }}>
                  Property of ABC University
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
