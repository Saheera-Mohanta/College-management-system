import React, { useState } from "react";
import { Card, Form, Input, Select, Button, Typography, Tag, message } from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

// ✅ Normalize course keys
const branchOptions = {
  BTECH: [
    "Computer Science and Engineering",
    "Artificial Intelligence and Data Science",
    "Information Technology",
    "Electronics and Communication Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Chemical Engineering",
  ],
  BSC: [
    "B.Sc Computer Science",
    "B.Sc Information Technology",
    "B.Sc Mathematics",
    "B.Sc Physics",
    "B.Sc Chemistry",
    "B.Sc Botany",
    "B.Sc Zoology",
    "B.Sc Biotechnology",
  ],
  MBA: [
    "Human Resource Management",
    "Finance",
    "Marketing",
    "Operations Management",
    "Business Analytics",
    "Information Technology",
    "Strategic Management",
    "Entrepreneurship",
  ],
};

export default function BranchAllotment() {
  const [appId, setAppId] = useState("");
  const [candidate, setCandidate] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState("");

  // Load candidate info
  const fetchCandidate = () => {
    if (!appId.trim()) {
      message.warning("Please enter your Application ID");
      return;
    }

    const allApplications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const found = allApplications.find(
      (app) => app.appId === appId.trim()
    );

    if (!found) {
      message.error("Application not found!");
      setCandidate(null);
      return;
    }

    setCandidate(found);
    setSelectedBranch(found.requestedBranch || "");
  };

  // Submit branch request
  const handleBranchRequest = () => {
    if (!candidate) return;

    if (candidate.requestStatus === "Approved") {
      message.warning("Branch already allotted. Cannot request again.");
      return;
    }

    if (!selectedBranch) {
      message.warning("Please select a branch");
      return;
    }

    const allApplications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApplications = allApplications.map((app) =>
      app.appId === candidate.appId
        ? { ...app, requestedBranch: selectedBranch, requestStatus: "Pending" }
        : app
    );

    localStorage.setItem("applications", JSON.stringify(updatedApplications));

    setCandidate({ ...candidate, requestedBranch: selectedBranch, requestStatus: "Pending" });

    message.success("Branch change request submitted successfully!");
  };

  // Normalize course name to match keys
  const courseKey = candidate?.course?.replace(".", "").toUpperCase();
  const availableBranches = candidate ? branchOptions[courseKey] || [] : [];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/admin-bg.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <Card
        bordered={false}
        style={{
          width: "100%",
          maxWidth: 480,
          borderRadius: 20,
          padding: 30,
          textAlign: "center",
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
        }}
      >
        <Title level={2} style={{ marginBottom: 4 }}>
          🎓 Candidate Branch Allotment
        </Title>

        <Text type="secondary" style={{ fontSize: 14 }}>
          Check your current branch, request changes, and track status
        </Text>

        {!candidate && (
          <Form layout="vertical" style={{ marginTop: 24 }}>
            <Form.Item label="Enter Application ID">
              <Input
                size="large"
                placeholder="APP20260001"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                style={{ borderRadius: 10, height: 48 }}
              />
            </Form.Item>
            <Button
              type="primary"
              block
              size="large"
              onClick={fetchCandidate}
              style={{
                height: 48,
                borderRadius: 12,
                fontWeight: 600,
                background: "linear-gradient(135deg, #1677ff, #40a9ff)",
                border: "none",
                color: "#fff",
                boxShadow: "0 10px 24px rgba(22,119,255,0.35)",
              }}
            >
              Load Application
            </Button>
          </Form>
        )}

        {candidate && (
          <div style={{ marginTop: 20, textAlign: "left" }}>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Name:</Text> <Text>{candidate.fullName}</Text>
            </div>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Application ID:</Text> <Text>{candidate.appId}</Text>
            </div>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Course:</Text> <Text>{candidate.course}</Text>
            </div>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Allotted Branch:</Text>{" "}
              <Text>{candidate.allottedBranch || "Pending"}</Text>
            </div>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Requested Branch:</Text>{" "}
              <Text>{candidate.requestedBranch || "Not Requested"}</Text>
            </div>
            <div style={{ marginBottom: 20 }}>
              <Text strong>Status:</Text>{" "}
              <Tag
                color={
                  candidate.requestStatus === "Approved"
                    ? "green"
                    : candidate.requestStatus === "Pending"
                      ? "orange"
                      : "blue"
                }
                style={{ fontWeight: 600 }}
              >
                {candidate.requestStatus || "-"}
              </Tag>
            </div>

            <Form layout="vertical">
              <Form.Item label="Request Branch Change">
                <Select
                  placeholder="Select Branch"
                  value={selectedBranch}
                  onChange={setSelectedBranch}
                  disabled={
                    candidate.requestStatus === "Pending" ||
                    candidate.requestStatus === "Approved"
                  }
                  size="large"
                  style={{ borderRadius: 10 }}
                >
                  {availableBranches.map((branch) => (
                    <Option key={branch} value={branch}>
                      {branch}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Button
                type="primary"
                block
                size="large"
                disabled={
                  candidate.requestStatus === "Pending" ||
                  candidate.requestStatus === "Approved"
                }
                onClick={handleBranchRequest}
                style={{
                  height: 48,
                  borderRadius: 12,
                  fontWeight: 600,
                  background:
                    candidate.requestStatus === "Pending"
                      ? "#ccc"
                      : "linear-gradient(135deg, #1677ff, #40a9ff)",
                  border: "none",
                  color: "#fff",
                  boxShadow:
                    candidate.requestStatus === "Pending"
                      ? "none"
                      : "0 10px 24px rgba(22,119,255,0.35)",
                }}
              >
                {candidate.requestStatus === "Pending"
                  ? "Request Already Submitted"
                  : "Submit Request"}
              </Button>
            </Form>
          </div>
        )}
      </Card>

    </div>
  );
}
