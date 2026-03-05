import React, { useEffect, useState } from "react";
import { Card, Select, Button, Typography, message, Divider } from "antd";
import { FileSearchOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;
const { Option } = Select;

const RevaluationApply = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const applications = JSON.parse(localStorage.getItem("applications")) || [];
  const examForms = JSON.parse(localStorage.getItem("examForms")) || [];

  const student = applications.find(
    (s) => s.email === currentUser?.email
  );

  const examForm = examForms.find(
    (f) => f.appId === student?.appId
  );

  const [subject, setSubject] = useState(null);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    if (examForm?.subjects) {
      // fetch all subjects
      setSubjects(examForm.subjects);
    }
  }, [examForm]);

  // fetch already applied subjects
  const appliedSubjects =
    (JSON.parse(localStorage.getItem("revaluationApplications")) || [])
      .filter((r) => r.rollNo === student?.appId)
      .map((r) => r.subject);

  const applyRevaluation = () => {
    if (!subject) {
      message.error("Please select subject");
      return;
    }

    const old =
      JSON.parse(localStorage.getItem("revaluationApplications")) || [];

    const exists = old.some(
      (r) =>
        r.rollNo === student.appId &&
        r.subject === subject
    );

    if (exists) {
      message.warning("Revaluation already applied for this subject");
      return;
    }

    const data = {
      id: Date.now(),
      rollNo: student.appId,
      studentName: student.fullName,
      course: student.course,
      branch: student.branch,
      semester: examForm.semester,
      subject,
      fee: 500,
      paymentStatus: "PAID", // mock
      status: "APPLIED",
      appliedOn: new Date().toLocaleString(),
    };

    localStorage.setItem(
      "revaluationApplications",
      JSON.stringify([...old, data])
    );

    message.success("Revaluation applied successfully");
    setSubject(null);
  };

  if (!student || !examForm) {
    return (
      <div className="container mt-5">
        <Card>
          <Text type="danger">
            Student data or exam form not found
          </Text>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-6">
          <Card className="shadow-sm rounded-4">
            {/* HEADER */}
            <div className="text-center mb-3">
              <i className="bi bi-file-earmark-check-fill fs-1 text-primary"></i>
              <Title level={4} className="mt-2">
                Online Revaluation Application
              </Title>
              <Text type="secondary">
                Apply for answer script rechecking
              </Text>
            </div>

            <Divider />

            {/* STUDENT BASIC DETAILS */}
            <div className="border rounded-3 p-3 bg-white">
              <div className="row mb-2">
                <div className="col-12 col-md-6">
                  <span className="text-secondary">Name:</span>{" "}
                  <span className="fw-semibold">{student.fullName}</span>
                </div>
                <div className="col-12 col-md-6">
                  <span className="text-secondary">Roll No:</span>{" "}
                  <span className="fw-semibold">{student.appId}</span>
                </div>
              </div>

              <div className="row mb-2">
                <div className="col-12 col-md-6">
                  <span className="text-secondary">Course:</span>{" "}
                  <span className="fw-semibold">{student.course}</span>
                </div>
                <div className="col-12 col-md-6">
                  <span className="text-secondary">Branch:</span>{" "}
                  <span className="fw-semibold">{examForm.branch}</span>
                </div>
              </div>

              <div className="row">
                <div className="col-12 col-md-6">
                  <span className="text-secondary">Semester:</span>{" "}
                  <span className="fw-semibold">{examForm.semester}</span>
                </div>
              </div>
            </div>

            <Divider />

            {/* SUBJECT SELECT */}
            <Text strong>Select Subject for Revaluation</Text>
            <Select
              placeholder="Choose subject"
              value={subject}
              onChange={setSubject}
              style={{ width: "100%", marginTop: 8 }}
            >
              {subjects.map((s) => (
                <Option
                  key={s.code}
                  value={s.name}
                  disabled={appliedSubjects.includes(s.name)} // ✅ disable already applied
                >
                  {s.name}
                </Option>
              ))}
            </Select>

            <Divider />

            {/* ACTION */}
            <Button
              type="primary"
              size="large"
              block
              icon={<FileSearchOutlined />}
              onClick={applyRevaluation}
            >
              Apply & Pay ₹500
            </Button>

            <div className="text-center mt-3">
              <Text type="secondary" style={{ fontSize: 12 }}>
                * Revaluation fee is non-refundable
              </Text>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RevaluationApply;