import React, { useEffect, useState } from "react";
import { Card, Select, DatePicker, Button, Typography, Tag, message } from "antd";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

const AdminRegistrationControl = () => {
  const [coursesData, setCoursesData] = useState([]);
  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [semester, setSemester] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [registrationControls, setRegistrationControls] = useState([]);

  // Load courses & registration controls
  useEffect(() => {
    const storedCourses = JSON.parse(localStorage.getItem("courses")) || [];
    setCoursesData(storedCourses);

    const storedControls =
      JSON.parse(localStorage.getItem("registrationControls")) || [];
    setRegistrationControls(storedControls);
  }, []);

  // Check already allowed registration
  const alreadyAllowed = registrationControls.find(
    (r) =>
      r.course === course &&
      r.branch === branch &&
      r.semester === semester
  );

  const today = dayjs().format("YYYY-MM-DD");

  const isActive =
    alreadyAllowed &&
    today >= alreadyAllowed.regStartDate &&
    today <= alreadyAllowed.regEndDate;

  const allowRegistrationForm = () => {
    if (!course || !branch || !semester || !startDate || !endDate) {
      message.error("Please select all fields");
      return;
    }

    if (alreadyAllowed) {
      message.warning(
        "Registration already allowed for this Course, Branch & Semester"
      );
      return;
    }

    if (endDate < startDate) {
      message.error("End date cannot be before start date");
      return;
    }

    const newControl = {
      course: course.trim(),
      branch: branch.trim(),
      semester: semester.trim(),
      regStartDate: startDate,
      regEndDate: endDate,
    };

    const updatedControls = [...registrationControls, newControl];
    setRegistrationControls(updatedControls);
    localStorage.setItem(
      "registrationControls",
      JSON.stringify(updatedControls)
    );

    // Update applications
    const applications =
      JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApps = applications.map((app) =>
      app.course === course &&
      app.branch === branch &&
      app.semester === semester
        ? {
            ...app,
            registrationAllowed: true,
            regStartDate: startDate,
            regEndDate: endDate,
          }
        : app
    );

    localStorage.setItem("applications", JSON.stringify(updatedApps));

    message.success(
      `Registration enabled for ${course} - ${branch} - ${semester}`
    );
  };

  // Get branches
  const branches = course
    ? coursesData
        .filter((c) => c.courseName === course)
        .map((c) => c.branch)
    : [];

  // Get semesters
  const semesters =
    course && branch
      ? coursesData
          .find((c) => c.courseName === course && c.branch === branch)
          ?.semesters
          ? Object.keys(
              coursesData.find(
                (c) => c.courseName === course && c.branch === branch
              ).semesters
            )
          : []
      : [];

  return (
    <Card style={{ maxWidth: 540, margin: "30px auto" }}>
      <Title level={3}>Admin – Registration Form Control</Title>

      {/* Course */}
      <Select
        placeholder="Select Course"
        style={{ width: "100%", marginBottom: 15 }}
        value={course}
        onChange={(value) => {
          setCourse(value);
          setBranch(null);
          setSemester(null);
        }}
      >
        {coursesData.map((c) => (
          <Option key={c.courseName} value={c.courseName}>
            {c.courseName}
          </Option>
        ))}
      </Select>

      {/* Branch */}
      <Select
        placeholder="Select Branch"
        style={{ width: "100%", marginBottom: 15 }}
        value={branch}
        onChange={(value) => {
          setBranch(value);
          setSemester(null);
        }}
        disabled={!course}
      >
        {branches.map((b) => (
          <Option key={b} value={b}>
            {b}
          </Option>
        ))}
      </Select>

      {/* Semester */}
      <Select
        placeholder="Select Semester"
        style={{ width: "100%", marginBottom: 15 }}
        value={semester}
        onChange={setSemester}
        disabled={!branch}
      >
        {semesters.map((s) => (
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
            ? `ACTIVE (${alreadyAllowed.regStartDate} → ${alreadyAllowed.regEndDate})`
            : `SCHEDULED (${alreadyAllowed.regStartDate} → ${alreadyAllowed.regEndDate})`}
        </Tag>
      )}

      {/* Date Pickers */}
      {!alreadyAllowed && (
        <>
          <DatePicker
            style={{ width: "100%", marginBottom: 15 }}
            placeholder="Registration Start Date"
            disabledDate={(d) => d && d < dayjs().startOf("day")}
            onChange={(d) => setStartDate(d.format("YYYY-MM-DD"))}
          />

          <DatePicker
            style={{ width: "100%", marginBottom: 20 }}
            placeholder="Registration End Date"
            disabledDate={(d) => startDate && d && d < dayjs(startDate)}
            onChange={(d) => setEndDate(d.format("YYYY-MM-DD"))}
          />

          <Button type="primary" block onClick={allowRegistrationForm}>
            Allow Registration Form
          </Button>
        </>
      )}
    </Card>
  );
};

export default AdminRegistrationControl;