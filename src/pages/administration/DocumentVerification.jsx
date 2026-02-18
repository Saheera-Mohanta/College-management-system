import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Typography,
  Card,
  message,
  Modal,
  Divider,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const DocumentVerification = () => {
  const [dataSource, setDataSource] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    const allApplications = JSON.parse(localStorage.getItem("applications")) || [];
    const formattedData = allApplications.map((app) => ({
      key: app.appId,
      appId: app.appId,
      name: app.fullName,
      documents: [
        {
          type: "Photograph",
          uploaded: !!app.photo,
          status: app.photoStatus || "Pending",
          file: app.photo,
        },
        {
          type: "ID Proof",
          uploaded: !!app.idProof,
          status: app.idProofStatus || "Pending",
          file: app.idProof,
        },
        {
          type: "Marksheets",
          uploaded: !!app.marksheet,
          status: app.marksheetStatus || "Pending",
          file: app.marksheet,
        },
      ],
    }));

    setDataSource(formattedData);
  }, []);

  const updateDocumentStatus = (appId, docType, newStatus) => {
    const allApplications = JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApplications = allApplications.map((app) => {
      if (app.appId === appId) {
        if (docType === "Photograph") app.photoStatus = newStatus;
        if (docType === "ID Proof") app.idProofStatus = newStatus;
        if (docType === "Marksheets") app.marksheetStatus = newStatus;
      }
      return app;
    });

    localStorage.setItem("applications", JSON.stringify(updatedApplications));

    setDataSource((prev) =>
      prev.map((row) =>
        row.appId === appId
          ? {
              ...row,
              documents: row.documents.map((doc) =>
                doc.type === docType ? { ...doc, status: newStatus } : doc
              ),
            }
          : row
      )
    );

    message.success(`${docType} marked as ${newStatus}`);
  };

  const columns = [
    { title: "Application ID", dataIndex: "appId", width: 150 },
    { title: "Candidate Name", dataIndex: "name", width: 200 },
    {
      title: "Documents Status",
      width: 260,
      render: (_, record) => (
        <Space direction="vertical" size="small" style={{ width: "100%" }}>
          {record.documents.map((doc) => (
            <div
              key={doc.type}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Text strong style={{ minWidth: 110 }}>
                {doc.type}
              </Text>

              {doc.uploaded ? (
                <Tag
                  color={
                    doc.status === "Verified"
                      ? "green"
                      : doc.status === "Rejected"
                      ? "red"
                      : "orange"
                  }
                >
                  {doc.status}
                </Tag>
              ) : (
                <Tag>Not Uploaded</Tag>
              )}
            </div>
          ))}
        </Space>
      ),
    },
    {
      title: "Actions",
      width: 360,
      render: (_, record) => (
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          {record.documents.map(
            (doc) =>
              doc.uploaded && (
                <div
                  key={doc.type}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text strong style={{ minWidth: 110 }}>
                    {doc.type}
                  </Text>

                  <Space>
                    <Button
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => {
                        setPreviewDoc(doc);
                        setPreviewOpen(true);
                      }}
                    >
                      View
                    </Button>

                    <Button
                      size="small"
                      type="primary"
                      disabled={doc.status === "Verified"}
                      onClick={() =>
                        updateDocumentStatus(record.appId, doc.type, "Verified")
                      }
                    >
                      Verify
                    </Button>

                    <Button
                      size="small"
                      danger
                      disabled={doc.status === "Rejected"}
                      onClick={() =>
                        updateDocumentStatus(record.appId, doc.type, "Rejected")
                      }
                    >
                      Reject
                    </Button>
                  </Space>
                </div>
              )
          )}
        </Space>
      ),
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/admin-bg.jpeg')",
        backgroundSize: "cover",
        padding: 24,
      }}
    >
      <Card
        bordered={false}
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          background: "rgba(255,255,255,0.97)",
          borderRadius: 12,
          padding: 24,
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        }}
      >
        <Title level={3}>Document Verification</Title>
        <Divider />
        <Table columns={columns} dataSource={dataSource} pagination={{ pageSize: 5 }} bordered   scroll={{ x: 900 }} />
      </Card>

      {/* Preview Modal */}
      <Modal
        open={previewOpen}
        footer={null}
        onCancel={() => setPreviewOpen(false)}
        width={700}
        title={previewDoc?.type}
      >
        {previewDoc?.file?.url?.includes("pdf") ? (
          <iframe
            src={previewDoc.file.url}
            title="Document Preview"
            style={{ width: "100%", height: 500, border: "none" }}
          />
        ) : (
          <img
            src={previewDoc?.file?.url}
            alt="Document"
            style={{ width: "100%", borderRadius: 8 }}
          />
        )}
      </Modal>
    </div>
  );
};

export default DocumentVerification;
