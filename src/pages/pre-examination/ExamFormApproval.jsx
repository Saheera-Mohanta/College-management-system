import React, { useEffect, useState } from "react";
import {
  Card,
  Select,
  DatePicker,
  Button,
  Typography,
  Tag,
  message,
} from "antd";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

const AdminExamBulkControl = () => {
  const [course, setCourse] = useState(null);
  const [semester, setSemester] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [examControls, setExamControls] = useState([]);

  // Load stored exam controls
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("examControls")) || [];
    setExamControls(stored);
  }, []);

  // Check if already allowed
  const alreadyAllowed = examControls.find(
    (e) => e.course === course && e.semester === semester,
  );

  // Today date
  const today = dayjs().format("YYYY-MM-DD");

  // Active status (NO plugins)
  const isActive =
    alreadyAllowed &&
    today >= alreadyAllowed.examStartDate &&
    today <= alreadyAllowed.examEndDate;

  const allowExamForm = () => {
    if (!course || !semester || !startDate || !endDate) {
      message.error("Please select all fields");
      return;
    }

    if (alreadyAllowed) {
      message.warning("Exam already allowed for this Course & Semester");
      return;
    }

    if (endDate < startDate) {
      message.error("End date cannot be before start date");
      return;
    }

    // Save exam control
    const newControl = {
      course,
      semester,
      examStartDate: startDate,
      examEndDate: endDate,
    };

    const updatedControls = [...examControls, newControl];
    setExamControls(updatedControls);
    localStorage.setItem("examControls", JSON.stringify(updatedControls));

    // Update applications
    const applications = JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApps = applications.map((app) =>
      app.course === course && app.semester === semester
        ? {
            ...app,
            examAllowed: true,
            examStartDate: startDate,
            examEndDate: endDate,
          }
        : app,
    );

    localStorage.setItem("applications", JSON.stringify(updatedApps));

    message.success(`Exam form enabled for ${course} ${semester}`);
  };

  return (
    <Card style={{ maxWidth: 540, margin: "30px auto" }}>
      <Title level={3}>Admin – Exam Form Control</Title>

      {/* Course */}
      <Select
        placeholder="Select Course"
        style={{ width: "100%", marginBottom: 15 }}
        value={course}
        onChange={setCourse}
      >
        <Option value="MBA">MBA</Option>
        <Option value="BTech">BTech</Option>
      </Select>

      {/* Semester */}
      <Select
        placeholder="Select Semester"
        style={{ width: "100%", marginBottom: 15 }}
        value={semester}
        onChange={setSemester}
      >
        {["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"].map((s) => (
          <Option key={s} value={s}>
            {s}
          </Option>
        ))}
      </Select>

      {/* Status */}
      {alreadyAllowed && (
        <Tag
          color={isActive ? "green" : "orange"}
          style={{ marginBottom: 15, display: "block" }}
        >
          {isActive
            ? `ACTIVE (${alreadyAllowed.examStartDate} → ${alreadyAllowed.examEndDate})`
            : `SCHEDULED (${alreadyAllowed.examStartDate} → ${alreadyAllowed.examEndDate})`}
        </Tag>
      )}

      {/* Date Pickers & Button only if NOT allowed */}
      {!alreadyAllowed && (
        <>
          <DatePicker
            style={{ width: "100%", marginBottom: 15 }}
            placeholder="Exam Start Date"
            disabledDate={(d) => d && d < dayjs().startOf("day")}
            onChange={(d) => setStartDate(d.format("YYYY-MM-DD"))}
          />

          <DatePicker
            style={{ width: "100%", marginBottom: 20 }}
            placeholder="Exam End Date"
            disabledDate={(d) => startDate && d && d < dayjs(startDate)}
            onChange={(d) => setEndDate(d.format("YYYY-MM-DD"))}
          />

          <Button type="primary" block onClick={allowExamForm}>
            Allow Exam Form
          </Button>
        </>
      )}
    </Card>
  );
};

export default AdminExamBulkControl;
