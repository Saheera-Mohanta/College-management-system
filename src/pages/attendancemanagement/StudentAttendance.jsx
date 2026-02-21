import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Select,
  DatePicker,
  Button,
  Row,
  Col,
  message,
  Divider,
  Modal,
  Avatar,
} from "antd";
import { UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
const { Option } = Select;

// ⏱️ Attendance allowed till class end + 5 minutes
const isAttendanceAllowed = (timeSlot) => {
  if (!timeSlot) return false;

  // Example: "10:00 AM - 11:00 AM"
  const endTimeStr = timeSlot.split("-")[1]?.trim();
  if (!endTimeStr) return false;

  const now = new Date();

  const endTime = new Date(
    now.toDateString() + " " + endTimeStr
  );

  // Add 5 minutes grace time
  endTime.setMinutes(endTime.getMinutes() + 5);

  return now <= endTime;
};


export default function AttendanceDetail() {
  const [form] = Form.useForm();


  // ===================== STATE =====================
  const [applications, setApplications] = useState([]);
  const [coursesData, setCoursesData] = useState([]);

  const [courseNames, setCourseNames] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);

  const [attendanceStudents, setAttendanceStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [assignedSubjectName, setAssignedSubjectName] = useState("");
  const [loggedInFaculty, setLoggedInFaculty] = useState("");
  const [availableTimings, setAvailableTimings] = useState([]);


  // ===================== LOAD FROM LOCALSTORAGE =====================
  useEffect(() => {
    const apps = JSON.parse(localStorage.getItem("applications")) || [];
    const courses = JSON.parse(localStorage.getItem("courses")) || [];

    setApplications(apps);
    setCoursesData(courses);

    const uniqueCourses = [...new Set(apps.map((a) => a.course))];
    setCourseNames(uniqueCourses);
  }, []);

  // ===================== LOGGED-IN TEACHER =====================
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser?.role === "teacher") {
      setLoggedInFaculty(currentUser.name);
    }
  }, []);


  // ===================== COURSE CHANGE =====================
  const handleCourseChange = (course) => {
    form.resetFields(["branch", "semester", "subject"]);
    setBranches([]);
    setSemesters([]);
    setFilteredSubjects([]);
    setAttendanceStudents([]);

    const branchList = applications
      .filter((a) => a.course === course)
      .map((a) => a.branch);

    setBranches([...new Set(branchList)]);
  };

  // ===================== BRANCH CHANGE → SEM FETCH =====================
  const handleBranchChange = (branch) => {
    form.resetFields(["semester", "subject"]);
    setSemesters([]);
    setFilteredSubjects([]);

    const course = form.getFieldValue("course");

    const courseObj = coursesData.find(
      (c) => c.courseName === course && c.branch === branch
    );

    if (courseObj?.semesters) {
      setSemesters(Object.keys(courseObj.semesters));
    }
  };

  // ===================== SEM CHANGE → SUBJECT FETCH =====================
  const handleSemesterChange = (semester) => {
    form.resetFields(["subject"]);
    setFilteredSubjects([]);

    const course = form.getFieldValue("course");
    const branch = form.getFieldValue("branch");

    const courseObj = coursesData.find(
      (c) => c.courseName === course && c.branch === branch
    );

    if (courseObj?.semesters?.[semester]) {
      setFilteredSubjects(courseObj.semesters[semester]);
    }
  };

  const handleSubjectChange = (subjectCode) => {
    form.resetFields(["timing"]);
    setAvailableTimings([]);

    const values = form.getFieldsValue();
    const timetableData = JSON.parse(localStorage.getItem("TIMETABLE")) || [];

    const selectedDate = form.getFieldValue("date");
    const dayOfClass = selectedDate
      ? dayjs(selectedDate).format("dddd")
      : dayjs().format("dddd");

    const matchedTimings = timetableData.filter(
      (t) =>
        String(t.course) === String(values.course) &&
        String(t.branch) === String(values.branch) &&
        String(t.semester) === String(values.semester) &&
        String(t.subjectCode) === String(subjectCode) &&
        t.teacherName?.toLowerCase() === loggedInFaculty?.toLowerCase() &&
        t.day === dayOfClass
    );


    const timings = [...new Set(matchedTimings.map((t) => t.timeSlot))];
    setAvailableTimings(timings);

    if (!timings.length) {
      message.warning("No class timing assigned in timetable");
    }
  };



  // ===================== FORM SUBMIT (ATTENDANCE) =====================
  const handleSubmit = (values) => {
    const isTeacherActive =
      localStorage.getItem("TEACHER_ACTIVE_TODAY") === "true";

    if (!isTeacherActive) {
      message.error("Teacher must check in before taking attendance");
      return;
    }
    const { course, branch, semester, subject, sessionStart, timing, date } = values;
    // ⛔ Time slot expired check
    if (!isAttendanceAllowed(timing)) {
      message.error(
        "Attendance time is over. You can mark attendance only till 5 minutes after class end."
      );
      return;
    }
    const timetableData = JSON.parse(localStorage.getItem("TIMETABLE")) || [];
    if (!sessionStart) {
      message.error("Please select session year");
      return;
    }
    const existingAttendance =
      JSON.parse(localStorage.getItem("STUDENT_ATTENDANCE")) || [];

    const selectedDate = date.format("YYYY-MM-DD");

    const alreadyTaken = existingAttendance.find(
      (a) =>
        String(a.subjectCode) === String(subject) &&
        String(a.timing) === String(timing) &&
        String(a.date) === String(selectedDate)
    );

    if (alreadyTaken) {
      message.warning(
        "Attendance already taken for this subject, time slot and date"
      );
      return;
    }

    const sessionYear = sessionStart.$y;
    const timetableMatch = timetableData.find(
      (t) =>
        String(t.course) === String(course) &&
        String(t.branch) === String(branch) &&
        String(t.semester) === String(semester) &&
        String(t.subjectCode) === String(subject) &&
        String(t.timeSlot) === String(timing) &&
        String(t.teacherName) === String(loggedInFaculty)

    );

    if (!timetableMatch) {
      message.error("No timetable found for selected timing");
      return;
    }
    if (timetableMatch) {
      setAssignedSubjectName(timetableMatch.subjectName);
    }
    const filteredStudents = applications.filter(
      (a) =>
        String(a.course) === String(course) &&
        String(a.branch) === String(branch) &&
        String(a.sessionStart) === String(sessionYear)
    );

    if (!filteredStudents.length) {
      message.warning("No students found for selected criteria");
      setAttendanceStudents([]);
      return;
    }

    const initialAttendance = {};
    filteredStudents.forEach((s) => {
      initialAttendance[s.appId] = "Present";
    });

    setAttendance(initialAttendance);
    setAttendanceStudents(filteredStudents);
    setAttendanceModalOpen(true);
  };

  // ===================== ATTENDANCE CHANGE =====================
  const handleAttendanceChange = (appId, value) => {
    setAttendance((prev) => ({
      ...prev,
      [appId]: value,
    }));
  };

  // ===================== SUBMIT ATTENDANCE =====================
  const handleSubmitAttendance = () => {
    const isTeacherActive =
      localStorage.getItem("TEACHER_ACTIVE_TODAY") === "true";

    if (!isTeacherActive) {
      message.error("Teacher must be checked in to submit attendance");
      return;
    }
    const values = form.getFieldsValue();

    // ✅ Save loggedInFaculty directly
    const attendanceData = {
      date: values.date.format("YYYY-MM-DD"),
      course: values.course,
      branch: values.branch,
      semester: values.semester,
      subjectCode: values.subject,
      subjectName: assignedSubjectName,
      timing: values.timing,
      faculty: loggedInFaculty || "Faculty",
      students: attendanceStudents.map((s) => ({
        appId: s.appId,
        studentName: s.fullName || s.name || "",
        status: attendance[s.appId] || "Present",
      })),
    };

    const existing =
      JSON.parse(localStorage.getItem("STUDENT_ATTENDANCE")) || [];

    existing.push(attendanceData);
    localStorage.setItem("STUDENT_ATTENDANCE", JSON.stringify(existing));

    message.success("Attendance saved successfully");
    setAttendanceModalOpen(false);
  };

  // ===================== UI =====================
  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <h5 style={{ color: "#080001", marginBottom: 16 }}>
            Student Attendance
          </h5>
          <Divider style={{ margin: "8px 0 24px 0" }} />

          {/* COURSE & BRANCH */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="course"
                label="Course"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="Select Course"
                  onChange={handleCourseChange}
                >
                  {courseNames.map((c) => (
                    <Option key={c} value={c}>
                      {c}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="branch"
                label="Branch"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="Select Branch"
                  onChange={handleBranchChange}
                >
                  {branches.map((b) => (
                    <Option key={b} value={b}>
                      {b}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* SESSION & DATE */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="sessionStart"
                label="Session Year"
                rules={[{ required: true }]}
              >
                <DatePicker
                  picker="year"
                  style={{ width: "100%" }}
                  placeholder="Select Session Year"
                  disabledDate={(current) => {
                    const currentYear = new Date().getFullYear();
                    return current.year() !== currentYear;
                  }}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="date"
                label="Attendance Date"
                rules={[{ required: true }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  disabledDate={(current) => {
                    const today = new Date();
                    return (
                      current.year() !== today.getFullYear() ||
                      current.month() !== today.getMonth() ||
                      current.date() !== today.getDate()
                    );
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* SEM & SUBJECT */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="semester"
                label="Semester"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="Select Semester"
                  onChange={handleSemesterChange}
                >
                  {semesters.map((sem) => (
                    <Option key={sem} value={sem}>
                      SEM {sem}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="subject"
                label="Subject"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder="Select Subject"
                  onChange={handleSubjectChange}
                >
                  {filteredSubjects.map((sub) => (
                    <Option key={sub.code} value={sub.code}>
                      {sub.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="timing"
                label="Class Timing"
                rules={[{ required: true, message: "Select class timing" }]}
              >
                <Select placeholder="Select Timing">
                  {availableTimings.map((time) => (
                    <Option key={time} value={time}>
                      {time}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={12}>
              <Form.Item label=" ">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  style={{ height: 40 }}
                >
                  Load Students
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* ATTENDANCE MODAL */}
      <Modal
        open={attendanceModalOpen}
        onCancel={() => setAttendanceModalOpen(false)}
        width={1000}
        footer={null}
        title={<span style={{ color: "#cf1322" }}>Attendance Sheet</span>}
      >
        {/* HEADER INFO */}
        <Row style={{ marginBottom: 8 }}>
          <Col span={24}>
            <strong>Faculty Name:</strong> {loggedInFaculty || "Faculty"} &nbsp;&nbsp;
            <strong>Subject:</strong> {assignedSubjectName} &nbsp;&nbsp;
            <strong>Class Timing:</strong> {form.getFieldValue("timing")} &nbsp;&nbsp;
            <strong>Session Year:</strong>{" "}
            {form.getFieldValue("sessionStart")?.format("YYYY")} &nbsp;&nbsp;
            <strong>Date:</strong>{" "}
            {form.getFieldValue("date")?.format("YYYY-MM-DD")}
          </Col>
        </Row>

        {/* ACTION BUTTONS */}
        <Row style={{ marginBottom: 16 }}>
          <Col span={24} style={{ textAlign: "right" }}>
            <Button
              type="primary"
              size="small"
              style={{ marginRight: 8 }}
              onClick={() => {
                const all = {};
                attendanceStudents.forEach((s) => (all[s.appId] = "Present"));
                setAttendance(all);
              }}
            >
              All Present
            </Button>

            <Button
              danger
              size="small"
              onClick={() => {
                const all = {};
                attendanceStudents.forEach((s) => (all[s.appId] = "Absent"));
                setAttendance(all);
              }}
            >
              All Absent
            </Button>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[16, 16]}>
          {attendanceStudents.map((student) => {
            const status = attendance[student.appId] || "Present";

            return (
              <Col key={student.appId} xs={8} sm={6} md={4}>
                <div
                  onClick={() =>
                    handleAttendanceChange(
                      student.appId,
                      status === "Present" ? "Absent" : "Present"
                    )
                  }
                  style={{ textAlign: "center", cursor: "pointer" }}
                >
                  <Avatar
                    size={44}
                    icon={<UserOutlined />}
                    style={{
                      backgroundColor:
                        status === "Present" ? "#52c41a" : "#ff4d4f",
                      marginBottom: 4,
                    }}
                  />

                  <div style={{ marginTop: 4 }}>
                    {/* Student Name */}
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#262626",
                        lineHeight: "14px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={student.fullName}
                    >
                      {student.fullName}
                    </div>

                    {/* Applicant ID */}
                    <div
                      style={{
                        fontSize: 11,
                        color: status === "Present" ? "#389e0d" : "#cf1322",
                        fontWeight: 500,
                      }}
                    >
                      {student.appId}
                    </div>
                  </div>

                </div>
              </Col>
            );
          })}
        </Row>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Button type="primary" size="large" onClick={handleSubmitAttendance}>
            Submit
          </Button>
        </div>
      </Modal>
    </div>
  );
}
