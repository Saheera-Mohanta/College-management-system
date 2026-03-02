import React, { useEffect, useState } from "react";

import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Typography,
  Row,
  Col,
  Divider,
  message,
  Modal,
  Tag,
} from "antd";
import { Upload } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Option } = Select;

const ExamForm = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [student, setStudent] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [paymentMode, setPaymentMode] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  /* ===== LOAD DATA ===== */
  const location = useLocation(); // inside the component

  useEffect(() => {
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const courses = JSON.parse(localStorage.getItem("courses")) || [];
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) return;

    const studentData = applications.find((a) => a.email === currentUser.email);

    if (!studentData) {
      message.error("Student record not found");
      return;
    }

    setStudent(studentData);

    const matchedCourse = courses.find(
      (c) =>
        c.courseName === studentData.course && c.branch === studentData.branch,
    );

    if (!matchedCourse) {
      message.error("Subject master not configured for your course");
      return;
    }

    setCourseData(matchedCourse);
    setSemesters(Object.keys(matchedCourse.semesters));

    if (location.state?.openPaymentModal) {
      const examForms = JSON.parse(localStorage.getItem("examForms")) || [];
      const lastIndex = examForms.findIndex(
        (f) => f.appId === studentData.appId,
      );

      if (lastIndex !== -1) {
        setPaymentModalOpen(true);
      }
    }
  }, [location.state]);

  /* ===== SEM CHANGE ===== */
  const handleSemesterChange = (semester) => {
    const semSubjects = courseData?.semesters?.[semester] || [];
    setSubjects(semSubjects);
    form.setFieldsValue({ subject: [] });
  };

  const handlePhotoUpload = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
    return false;
  };
  /* ===== SUBMIT ===== */
  const onFinish = (values) => {
    const examForms = JSON.parse(localStorage.getItem("examForms")) || [];

    examForms.push({
      appId: student.appId,
      name: `${student.fullName} ${student.lastName}`,
      course: student.course,
      branch: student.branch,
      semester: values.semester,
      subjects: values.subject.map((code) => {
        const s = subjects.find((sub) => sub.code === code);
        return { code: s.code, name: s.name };
      }),
      photo: photo || "",
      status: "FORM_SUBMITTED",
      paymentStatus: "PENDING",

      submitDate: new Date().toLocaleString(),
    });

    localStorage.setItem("examForms", JSON.stringify(examForms));

    setPaymentModalOpen(true);

    message.success("Exam Form Submitted. Please complete payment.");
  };
  if (!student) return null;

  if (formSubmitted) {
    return (
      <Card style={{ maxWidth: 600, margin: "60px auto", textAlign: "center" }}>
        <Title level={3}>✅ Examination Form Submitted</Title>
        <Text>
          Your examination form has been successfully submitted and payment is
          completed.
        </Text>

        <Divider />

        <Button
          type="primary"
          onClick={() => (window.location.href = "/student/dashboard")}
        >
          Go to Dashboard
        </Button>
      </Card>
    );
  }

  return (
    <Card
      bordered={false}
      style={{
        maxWidth: 950,
        margin: "30px auto",
        boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
      }}
    >
      {/* ===== COLLEGE HEADER ===== */}
      <div style={{ textAlign: "center" }}>
        <Title level={3} style={{ marginBottom: 0 }}>
          MBM University
        </Title>
        <Text type="secondary">Jodhpur, Rajasthan – 342001</Text>

        <Divider />
        <Title level={4}>Examination Application Form</Title>
      </div>

      <Form layout="vertical" form={form} onFinish={onFinish}>
        {/* ===== STUDENT DETAILS ===== */}
        <Card
          size="small"
          title="Student Information"
          style={{ marginBottom: 20 }}
        >
          <Form.Item label="Upload Photo" required>
            <Upload.Dragger
              name="photo"
              multiple={false}
              beforeUpload={handlePhotoUpload}
              accept="image/*"
              maxCount={1}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Click or drag file to this area to upload
              </p>
            </Upload.Dragger>
          </Form.Item>

          {photo && (
            <div style={{ marginTop: 10, textAlign: "center" }}>
              <Text strong>Preview:</Text>
              <br />
              <img
                src={photo}
                alt="Preview"
                style={{ maxWidth: 120, borderRadius: 6, marginTop: 5 }}
              />
            </div>
          )}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Student Name">
                <Input
                  value={`${student.fullName} ${student.lastName}`}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Father Name">
                <Input value={student.fatherName} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Mother Name">
                <Input value={student.motherName} disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={6}>
              <Form.Item label="Gender">
                <Input value={student.gender} disabled />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="DOB">
                <Input value={student.dob} disabled />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Category">
                <Input value={student.category} disabled />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Session">
                <Input value={student.session} disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Course">
                <Input value={student.course} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Branch">
                <Input value={student.branch} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Mobile No.">
                <Input value={student.mobile} disabled />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* ===== EXAM DETAILS ===== */}
        <Card size="small" title="Examination Details">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Semester"
                name="semester"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="Select Semester"
                  onChange={handleSemesterChange}
                >
                  {semesters.map((s) => (
                    <Option key={s} value={s}>
                      Semester {s}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Subjects"
                name="subject"
                rules={[{ required: true, message: "Select subject(s)" }]}
              >
                <Select
                  mode="multiple"
                  placeholder="Select Subjects"
                  optionLabelProp="label"
                >
                  {subjects.map((sub) => (
                    <Option
                      key={sub.code}
                      value={sub.code}
                      label={`${sub.name} (${sub.subjectType})`}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>
                          {sub.code} — {sub.name}
                        </span>
                        <Tag
                          color={
                            sub.subjectType === "Core"
                              ? "blue"
                              : sub.subjectType === "Elective"
                                ? "green"
                                : "orange"
                          }
                        >
                          {sub.subjectType}
                        </Tag>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* ===== DECLARATION ===== */}
        <Divider />
        <Text type="secondary">
          I hereby declare that the information furnished above is true and
          correct to the best of my knowledge. I agree to abide by the rules and
          regulations of the examination.
        </Text>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 16,
            marginTop: 25,
          }}
        >
          <Button size="large" onClick={() => window.history.back()}>
            Back
          </Button>

          <Button type="primary" size="large" htmlType="submit">
            Submit Examination Form
          </Button>
        </div>
      </Form>

      {/* ===== PAYMENT MODAL ===== */}
      <Modal
        title="Examination Fee Payment"
        open={paymentModalOpen}
        footer={null}
        closable
        onCancel={() => {
          message.warning("Payment not completed");
          setPaymentModalOpen(false);
        }}
      >
        <Form
          layout="vertical"
          onFinish={() => {
            // 1️⃣ Create payment payload (backend ready)
            const paymentPayload = {
              appId: student.appId,
              studentName:
                student.name || `${student.fullName} ${student.lastName}`,
              course: student.course,
              branch: student.branch,
              semester: student.semester,

              amount: 1500,
              currency: "INR",

              paymentMode,
              transactionId,

              paymentStatus: "PAID",
              gatewayStatus: "SUCCESS",
              paymentDate: new Date().toISOString(),

              createdBy: "STUDENT",
            };

            // 2️⃣ Save payment (replace with API later)
            const payments =
              JSON.parse(localStorage.getItem("examFeePayments")) || [];
            payments.push(paymentPayload);
            localStorage.setItem("examFeePayments", JSON.stringify(payments));

            // 3️⃣ Update exam form status ONLY (minimal update)
            const examForms =
              JSON.parse(localStorage.getItem("examForms")) || [];

            const idx = examForms.findIndex((f) => f.appId === student.appId);

            if (idx !== -1) {
              examForms[idx] = {
                ...examForms[idx],
                paymentStatus: "PAID",
                status: "PAYMENT_SUCCESS",
              };
              localStorage.setItem("examForms", JSON.stringify(examForms));
            }
            setFormSubmitted(true);

            message.success("Payment Successful 🎉");

            setTimeout(() => {
              navigate("/dashboard", { replace: true });
            }, 2000);

            setPaymentModalOpen(false);
            setPaymentMode("");
            setTransactionId("");
          }}
        >
          {/* Student Info */}
          <Form.Item label="Student Name">
            <Input value={student.name || student.fullName} disabled />
          </Form.Item>

          <Form.Item label="Course">
            <Input value={`${student.course} (${student.branch})`} disabled />
          </Form.Item>

          <Form.Item label="Examination Fee">
            <Input value="₹ 1500" disabled />
          </Form.Item>

          {/* Payment Mode */}
          <Form.Item
            label="Payment Mode"
            rules={[{ required: true, message: "Select payment mode" }]}
          >
            <Select
              placeholder="Select Payment Mode"
              onChange={(val) => setPaymentMode(val)}
            >
              <Select.Option value="UPI">UPI</Select.Option>
              <Select.Option value="CARD">Debit / Credit Card</Select.Option>
              <Select.Option value="NET_BANKING">Net Banking</Select.Option>
            </Select>
          </Form.Item>

          {/* Transaction ID */}
          <Form.Item
            label="Transaction ID"
            rules={[{ required: true, message: "Enter transaction ID" }]}
          >
            <Input
              placeholder="Enter Transaction ID"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            Pay Now
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default ExamForm;
