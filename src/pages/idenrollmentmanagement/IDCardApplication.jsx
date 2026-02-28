import React, { useState } from "react";
import {
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Select,
  message,
  Modal,
  Upload,
} from "antd";
import { UploadOutlined, CloseCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { TabPane } = Tabs;
const { Option } = Select;

export default function IdCardManagement() {
  const [form] = Form.useForm();
  const [applicantId, setApplicantId] = useState("");
  const [studentData, setStudentData] = useState(null);
  const [photo, setPhoto] = useState(null);

  // 🔹 Fetch Applicant
  const fetchApplicant = () => {
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const applicant = applications.find(
      (app) => app.appId === applicantId
    );

    if (!applicant) {
      message.error("Applicant ID not found");
      return;
    }

    const existingApplications =
      JSON.parse(localStorage.getItem("idApplications")) || [];

    const alreadyApplied = existingApplications.some(
      (item) => item.appId === applicantId
    );

    if (alreadyApplied) {
      message.warning("ID Card already applied for this Applicant ID");
      return;
    }

    const data = {
      appId: applicant.appId,
      fullName: applicant.fullName,
      dob: applicant.dob
        ? dayjs(applicant.dob).format("DD-MM-YYYY")
        : "",
      course: applicant.course,
    };

    form.setFieldsValue(data);
    setStudentData(data);
    message.success("Applicant details fetched");
  };

  // 🔹 Photo Upload Handler
  const handlePhotoUpload = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
    return false; // prevent auto upload
  };

  // 🔹 Submit ID Card Application
  const submitIdApplication = (values) => {
    if (!studentData) {
      message.error("Please fetch applicant first");
      return;
    }

    if (!photo) {
      message.error("Please upload passport size photo");
      return;
    }

    const finalData = {
      ...studentData,
      ...values,
      photo,
      status: "ID_APPLICATION_SUBMITTED",
      submittedAt: new Date().toISOString(),
    };

    const idApplications =
      JSON.parse(localStorage.getItem("idApplications")) || [];

    idApplications.push(finalData);

    localStorage.setItem(
      "idApplications",
      JSON.stringify(idApplications)
    );

    Modal.success({
      title: "ID Card Application Submitted",
      content: (
        <div style={{ fontSize: 16, lineHeight: 1.8 }}>
          <p><b>Applicant Name:</b> {finalData.fullName}</p>
          <p><b>Course:</b> {finalData.course}</p>
          <p><b>Status:</b> Pending Admin Approval</p>
        </div>
      ),
      centered: true,
    });

    // Reset
    form.resetFields();
    setApplicantId("");
    setStudentData(null);
    setPhoto(null);
  };

  return (
    <div
        style={{
        padding: 16,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Card
        title="Student ID Card Application"
        style={{
          width: "100%",
          maxWidth: 500,
        }}
      >
        <Tabs defaultActiveKey="1">
          <TabPane tab="Apply for ID Card" key="1">
            <Form layout="vertical" form={form} onFinish={submitIdApplication}>

              <Form.Item label="Applicant ID">
                <div style={{ display: "flex", gap: 10 }}>
                  <Input
                    placeholder="Enter Applicant ID"
                    value={applicantId}
                    onChange={(e) => setApplicantId(e.target.value)}
                  />
                  <Button type="primary" onClick={fetchApplicant}>
                    Fetch
                  </Button>
                </div>
              </Form.Item>

              <Form.Item name="fullName" label="Student Name">
                <Input disabled />
              </Form.Item>

              <Form.Item name="dob" label="Date of Birth">
                <Input disabled />
              </Form.Item>

              <Form.Item name="course" label="Course">
                <Input disabled />
              </Form.Item>

              {/* 📸 PASSPORT SIZE PHOTO */}
              <Form.Item label="Passport Size Photo" required>
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={handlePhotoUpload}
                >
                  <Button icon={<UploadOutlined />}>Upload Photo</Button>
                </Upload>

                {photo && (
                  <div
                    style={{
                      marginTop: 12,
                      position: "relative",
                      width: 100,
                    }}
                  >
                    {/* ❌ CUT / REMOVE ICON */}
                    <CloseCircleOutlined
                      onClick={() => setPhoto(null)}
                      style={{
                        position: "absolute",
                        top: -8,
                        right: -8,
                        color: "red",
                        fontSize: 20,
                        cursor: "pointer",
                        background: "#fff",
                        borderRadius: "50%",
                      }}
                      title="Remove photo"
                    />

                    <img
                      src={photo}
                      alt="Passport"
                      style={{
                        width: 100,
                        height: 120,
                        objectFit: "cover",
                        border: "1px solid #ccc",
                        borderRadius: 6,
                      }}
                    />
                  </div>
                )}
              </Form.Item>


              <Form.Item
                name="bloodGroup"
                label="Blood Group"
                rules={[{ required: true }]}
              >
                <Select placeholder="Select Blood Group">
                  <Option value="A+">A+</Option>
                  <Option value="A-">A-</Option>
                  <Option value="B+">B+</Option>
                  <Option value="B-">B-</Option>
                  <Option value="O+">O+</Option>
                  <Option value="O-">O-</Option>
                  <Option value="AB+">AB+</Option>
                  <Option value="AB-">AB-</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="session"
                label="Session"
                rules={[{ required: true }]}
              >
                <Select placeholder="Select Session">
                  <Option value="2024-2028">2024 – 2028</Option>
                  <Option value="2025-2029">2025 – 2029</Option>
                </Select>
              </Form.Item>

              <Button type="primary" htmlType="submit" block size="large">
                Submit ID Application
              </Button>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}
