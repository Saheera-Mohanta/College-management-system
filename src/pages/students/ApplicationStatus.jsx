import React, { useState } from "react";
import {
  Card,
  Input,
  Button,
  Tag,
  Typography,
  message,
  Modal,
  Space,
  List,
  Select,
  DatePicker,
  Upload,
} from "antd";
import dayjs from "dayjs";
import { UploadOutlined } from "@ant-design/icons";


const { Title, Text } = Typography;
const { Option } = Select;

export default function ApplicationStatus() {
  const [appId, setAppId] = useState("");
  const [application, setApplication] = useState(null);
  const [editData, setEditData] = useState({});
  const [isEdit, setIsEdit] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [history, setHistory] = useState([]);

  const checkStatus = () => {
    if (!appId.trim()) {
      message.warning("Please enter Application ID");
      return;
    }

    const allApplications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const app = allApplications.find(
      (a) => a.appId.toLowerCase() === appId.trim().toLowerCase()
    );

    if (!app) {
      message.error("Application ID not found!");
      return;
    }

    setApplication(app);
    setEditData({
      ...app,
      dob: app.dob ? dayjs(app.dob) : null,
    });
    setIsEdit(false);
    setIsModalOpen(true);

    setHistory((prev) =>
      [appId, ...prev.filter((id) => id !== appId)].slice(0, 5)
    );
  };

  const saveUpdatedDetails = () => {
    const allApplications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApplications = allApplications.map((app) =>
      app.appId === editData.appId
        ? { ...editData, dob: editData.dob?.toISOString() }
        : app
    );

    localStorage.setItem(
      "applications",
      JSON.stringify(updatedApplications)
    );

    setApplication(editData);
    setIsEdit(false);
    message.success("Application updated successfully!");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "orange";
      case "Approved":
        return "green";
      case "Rejected":
        return "red";
      default:
        return "blue";
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: "url('/admin-bg.jpeg')",
        backgroundSize: "cover",
        padding: 20,
      }}
    >
      <Card
        bordered={false}
        style={{
          width: 480,
          borderRadius: 20,
          padding: 28,
          textAlign: "center",
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
        }}
      >
        <Title level={2} style={{ marginBottom: 4 }}>
          🎓 Track Application
        </Title>

        <Text type="secondary" style={{ fontSize: 14 }}>
          Track, review, and update your application details
        </Text>

        <Input
          size="large"
          placeholder="Enter Application ID (APP2026XXXX)"
          value={appId}
          onChange={(e) => setAppId(e.target.value)}
          style={{
            marginTop: 24,
            borderRadius: 10,
            height: 48,
          }}
        />

        <Button
          size="large"
          onClick={checkStatus}
          style={{
            marginTop: 20,
            width: "100%",
            height: 48,
            borderRadius: 12,
            fontWeight: 600,
            background: "linear-gradient(135deg, #1677ff, #40a9ff)",
            border: "none",
            color: "#fff",
            boxShadow: "0 10px 24px rgba(22,119,255,0.35)",
          }}
        >
          Check Application Status
        </Button>

        {history.length > 0 && (
          <div style={{ marginTop: 28, textAlign: "left" }}>
            <Text strong>Recently Checked</Text>

            <List
              size="small"
              style={{
                marginTop: 10,
                borderRadius: 10,
                overflow: "hidden",
              }}
              dataSource={history}
              renderItem={(item) => (
                <List.Item
                  style={{
                    cursor: "pointer",
                    padding: "10px 14px",
                    background: "#fafafa",
                    borderBottom: "1px solid #eee",
                  }}
                  onClick={() => setAppId(item)}
                >
                  🔎 {item}
                </List.Item>
              )}
            />
          </div>
        )}
      </Card>


      {/* MODAL */}
      <Modal
        open={isModalOpen}
        title={`Application Details - ${application?.appId}`}
        footer={null}
        onCancel={() => setIsModalOpen(false)}
        width={700}
      >
        {application && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {/* PERSONAL DETAILS */}
            <Title level={5}>Personal Details</Title>

            <Input
              addonBefore="Full Name"
              value={editData.fullName}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, fullName: e.target.value })
              }
            />

            <Select
              value={editData.gender}
              disabled={!isEdit}
              onChange={(v) => setEditData({ ...editData, gender: v })}
            >
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
              <Option value="other">Other</Option>
            </Select>

            <DatePicker
              value={editData.dob}
              disabled={!isEdit}
              style={{ width: "100%" }}
              onChange={(date) =>
                setEditData({ ...editData, dob: date })
              }
            />

            <Input
              addonBefore="Mobile"
              value={editData.mobile}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, mobile: e.target.value })
              }
            />

            <Input
              addonBefore="Email"
              value={editData.email}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, email: e.target.value })
              }
            />

            {/* ACADEMIC DETAILS */}
            <Title level={5}>Academic Details</Title>

            <Input
              addonBefore="Qualification"
              value={editData.qualification}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, qualification: e.target.value })
              }
            />

            <Input
              addonBefore="Board / University"
              value={editData.board}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, board: e.target.value })
              }
            />

            <Input
              addonBefore="Passing Year"
              value={editData.year}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, year: e.target.value })
              }
            />

            <Input
              addonBefore="Marks"
              value={editData.marks}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, marks: e.target.value })
              }
            />

            {/* COURSE DETAILS */}
            <Title level={5}>Course Details</Title>

            <Input
              addonBefore="Course"
              value={editData.course}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, course: e.target.value })
              }
            />

            <Input
              addonBefore="Branch"
              value={editData.branch}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, branch: e.target.value })
              }
            />

            <Input
              addonBefore="Quota"
              value={editData.quota}
              disabled={!isEdit}
              onChange={(e) =>
                setEditData({ ...editData, quota: e.target.value })
              }
            />

            {/* DOCUMENT UPLOAD SECTION */}
            <Title level={5}>Uploaded Documents</Title>

            <Text strong>Photograph</Text>
            <Upload
              beforeUpload={() => false}
              fileList={editData.photo?.fileList || []}
              onChange={({ fileList }) =>
                setEditData({ ...editData, photo: { fileList } })
              }
              disabled={!isEdit}
            >
              {isEdit && (
                <Button icon={<UploadOutlined />}>Upload / Replace Photo</Button>
              )}
            </Upload>

            <Text strong>ID Proof</Text>
            <Upload
              beforeUpload={() => false}
              fileList={editData.idProof?.fileList || []}
              onChange={({ fileList }) =>
                setEditData({ ...editData, idProof: { fileList } })
              }
              disabled={!isEdit}
            >
              {isEdit && (
                <Button icon={<UploadOutlined />}>Upload / Replace ID Proof</Button>
              )}
            </Upload>

            <Text strong>Marksheet</Text>
            <Upload
              beforeUpload={() => false}
              fileList={editData.marksheet?.fileList || []}
              onChange={({ fileList }) =>
                setEditData({ ...editData, marksheet: { fileList } })
              }
              disabled={!isEdit}
            >
              {isEdit && (
                <Button icon={<UploadOutlined />}>Upload / Replace Marksheet</Button>
              )}
            </Upload>


            <Text>
              <strong>Status:</strong>{" "}
              <Tag color={getStatusColor(application.status)}>
                {application.status}
              </Tag>
            </Text>

            <Space style={{ marginTop: 20 }}>
              {!isEdit ? (
                <Button type="primary" onClick={() => setIsEdit(true)}>
                  Edit Application
                </Button>
              ) : (
                <Button type="primary" onClick={saveUpdatedDetails}>
                  Save Changes
                </Button>
              )}
              <Button onClick={() => setIsModalOpen(false)}>Close</Button>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  );
}
