import React from "react";
import { Card, Typography, Tag, Empty, Divider } from "antd";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const statusColor = (status) => {
  switch (status) {
    case "APPLIED":
      return "blue";
    case "UNDER_REVALUATION":
      return "orange";
    case "COMPLETED":
      return "green";
    case "REJECTED":
      return "red";
    default:
      return "default";
  }
};

const StudentRevaluationStatus = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const applications = JSON.parse(localStorage.getItem("applications")) || [];
  const revals =
    JSON.parse(localStorage.getItem("revaluationApplications")) || [];

  const student = applications.find(
    (s) => s.email === currentUser?.email
  );

  if (!student) {
    return (
      <div className="container py-5">
        <Empty description="Student record not found" />
      </div>
    );
  }

  const myRevals = revals.filter(
    (r) => r.rollNo === student.appId
  );

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <Card className="shadow-sm rounded-4">
            {/* HEADER */}
            <div className="text-center mb-3">
              <i className="bi bi-journal-check fs-1 text-primary"></i>
              <Title level={4} className="mt-2">
                Revaluation Status
              </Title>
              <Text type="secondary">
                Track your revaluation applications
              </Text>
            </div>

            <Divider />

            {/* STUDENT INFO */}
            <div className="border rounded-3 p-3 mb-3 bg-light">
              <div className="row">
                <div className="col-12 col-md-6 mb-1">
                  <Text type="secondary">Name:</Text>{" "}
                  <Text strong>{student.fullName}</Text>
                </div>
                <div className="col-12 col-md-6 mb-1">
                  <Text type="secondary">Roll No:</Text>{" "}
                  <Text strong>{student.appId}</Text>
                </div>
              </div>
            </div>

            {/* NO DATA */}
            {myRevals.length === 0 && (
              <Empty description="No revaluation applications found" />
            )}

            {/* APPLICATION LIST */}
            {myRevals.map((r) => (
              <Card
                key={r.id}
                className="mb-3 border rounded-3"
                size="small"
              >
                <div className="row">
                  <div className="col-12 col-md-8">
                    <Text strong>{r.subject}</Text>
                    <br />
                    <Text type="secondary">
                      Applied on:{" "}
                      {dayjs(r.appliedOn).format("DD MMM YYYY, hh:mm A")}
                    </Text>
                    <br />
                    <Text type="secondary">
                      Fee: ₹{r.fee} ({r.paymentStatus})
                    </Text>
                  </div>

                  <div className="col-12 col-md-4 text-md-end mt-2 mt-md-0">
                    <Tag color={statusColor(r.status)}>
                      {r.status.replace("_", " ")}
                    </Tag>

                    {r.status === "COMPLETED" && (
                      <div className="mt-2">
                        <Text strong>
                          Revised Marks:{" "}
                          <span className="text-success">
                            {r.revisedMarks ?? "N/A"}
                          </span>
                        </Text>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentRevaluationStatus;