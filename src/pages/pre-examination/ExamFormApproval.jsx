import React, { useEffect, useState } from "react";
import { Card, Select, DatePicker, Button, Typography, Tag, message } from "antd";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

const AdminExamBulkControl = () => {
  const [coursesData, setCoursesData] = useState([]);
  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [semester, setSemester] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [examControls, setExamControls] = useState([]);
  const [batch, setBatch] = useState(null);

  // Load courses and exam controls from localStorage
  useEffect(() => {
    const storedCourses = JSON.parse(localStorage.getItem("courses")) || [];
    setCoursesData(storedCourses);

    const storedControls = JSON.parse(localStorage.getItem("examControls")) || [];
    setExamControls(storedControls);
  }, []);

  // Already allowed exam for this course/branch/semester
  const alreadyAllowed = examControls.find(
    (e) => e.course === course && e.branch === branch && e.semester === semester
  );

  // Today's date
  const today = dayjs().format("YYYY-MM-DD");

  // Active status
  const isActive =
    alreadyAllowed &&
    today >= alreadyAllowed.examStartDate &&
    today <= alreadyAllowed.examEndDate;

  const allowExamForm = () => {
    if (!course || !branch || !batch || !semester || !startDate || !endDate) { 
      message.error("Please select all fields");
      return;
    }

    if (alreadyAllowed) {
      message.warning("Exam already allowed for this Course, Branch & Semester");
      return;
    }

    if (endDate < startDate) {
      message.error("End date cannot be before start date");
      return;
    }

    // Save exam control
    const newControl = {
  course: course.trim(),
  branch: branch.trim(),
  batch: batch.trim(),
  semester: semester.trim(),
  examStartDate: startDate,
  examEndDate: endDate,
};
    const updatedControls = [...examControls, newControl];
    setExamControls(updatedControls);
    localStorage.setItem("examControls", JSON.stringify(updatedControls));

    // Update applications
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const updatedApps = applications.map((app) =>
      app.course === course && app.branch === branch && app.batch === batch && app.semester === semester
        ? { ...app, examAllowed: true, examStartDate: startDate, examEndDate: endDate }
        : app
    );
    localStorage.setItem("applications", JSON.stringify(updatedApps));

    message.success(`Exam form enabled for ${course} - ${branch} - ${semester}`);
  };

  // Get branches for selected course
  const branches = course
    ? coursesData.filter((c) => c.courseName === course).map((c) => c.branch)
    : [];

const batches =
  course && branch
    ? [
        ...new Set(
          (JSON.parse(localStorage.getItem("applications")) || [])
            .filter(
              (a) =>
                a.course === course &&
                a.branch === branch &&
                a.session
            )
            .map((a) => {
              const courseObj = coursesData.find(
                (c) =>
                  c.courseName === a.course &&
                  c.branch === a.branch
              );

              if (!courseObj) return null;

              const startYear = parseInt(
                a.session.split("-")[0].trim()
              );
              const endYear =
                startYear + parseInt(courseObj.duration);

              return `${startYear} - ${endYear}`;
            })
            .filter(Boolean)
        ),
      ]
    : [];

  // Get semesters for selected course & branch
  const semesters =
    course && branch
      ? coursesData
          .find((c) => c.courseName === course && c.branch === branch)
          ?.semesters
          ? Object.keys(
              coursesData.find((c) => c.courseName === course && c.branch === branch)
                .semesters
            )
          : []
      : [];

  return (
    <Card style={{ maxWidth: 540, margin: "30px auto" }}>
      <Title level={3}>Admin – Exam Form Control</Title>
      {/* Batch */}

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

{/* Batch */}
<Select
  placeholder="Select Batch"
  style={{ width: "100%", marginBottom: 15 }}
  value={batch}
  onChange={(value) => {
    setBatch(value);
    setSemester(null);
  }}
  disabled={!branch}
>
  {batches.map((b) => (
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
