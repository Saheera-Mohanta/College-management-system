import React, { useState, useEffect } from "react";
import {
  Card,
  Select,
  Typography,
  Row,
  Col,
  Button,
  message,
  Tag,
  DatePicker,
  Modal,
  Divider,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { Title, Text } = Typography;

export default function StudentAttendanceSheet() {
  const [student, setStudent] = useState(null);
  const [month, setMonth] = useState(dayjs().month() + 1);
  const [year, setYear] = useState(dayjs().year());
  const [attendanceMap, setAttendanceMap] = useState({});
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);

  // Dynamic filters
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [detailVisible, setDetailVisible] = useState(false);

  // ===== Load Logged-in Student =====
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    console.log("Logged Student:", currentUser);
    if (!currentUser || currentUser.role !== "student") {
      message.error("Unauthorized access");
      return;
    }
    setStudent(currentUser);
  }, []);

  // ===== Load Filter Options =====
  useEffect(() => {
    const attendance = JSON.parse(localStorage.getItem("STUDENT_ATTENDANCE")) || [];

    // Courses
    const courseSet = new Set(attendance.map(a => a.course));
    setCourses([...courseSet]);

    // Branches
    if (selectedCourse) {
      const branchSet = new Set(
        attendance.filter(a => a.course === selectedCourse).map(a => a.branch)
      );
      setBranches([...branchSet]);
    } else setBranches([]);

    // Semesters
    if (selectedCourse && selectedBranch) {
      const semesterSet = new Set(
        attendance
          .filter(a => a.course === selectedCourse && a.branch === selectedBranch)
          .map(a => a.semester)
      );
      setSemesters([...semesterSet]);
    } else setSemesters([]);

    // Subjects
    if (selectedCourse && selectedBranch && selectedSemester) {
      const subjectSet = new Set(
        attendance
          .filter(
            a =>
              a.course === selectedCourse &&
              a.branch === selectedBranch &&
              String(a.semester) === String(selectedSemester)
          )
          .map(a => a.subjectName)
      );
      setSubjects([...subjectSet]);
    } else setSubjects([]);
  }, [selectedCourse, selectedBranch, selectedSemester]);

  // ===== Search Attendance =====
  const handleSearch = () => {

    if (!student) return;

    const attendance =
      JSON.parse(localStorage.getItem("STUDENT_ATTENDANCE")) || [];

    const filtered = attendance.filter(a =>
      String(a.course) === String(selectedCourse) &&
      String(a.branch) === String(selectedBranch) &&
      String(a.semester) === String(selectedSemester) &&
      (!selectedSubject || String(a.subjectName) === String(selectedSubject)) &&
      a.students?.some(
        s => String(s.appId) === String(student.appId)
      )
    );


    const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth();
    const today = dayjs();
    const map = {};

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = dayjs(`${year}-${month}-${d}`);
      const dateKey = dateObj.format("YYYY-MM-DD");

      if (dateObj.day() === 0) {
        map[dateKey] = { dayStatus: "Holiday", subjects: [] };
        continue;
      }

      if (dateObj.isAfter(today, "day")) {
        map[dateKey] = { dayStatus: "Not Recorded", subjects: [] };
        continue;
      }

      const dayRecords = filtered.filter(
        a => dayjs(a.date).format("YYYY-MM-DD") === dateKey
      );

      if (!dayRecords.length) {
        map[dateKey] = { dayStatus: "Absent", subjects: [] };
        continue;
      }

      const subjects = dayRecords.map(rec => {
        const stu = rec.students?.find(
          s => s.appId === student.appId
        );

        return {
          subjectName: rec.subjectName,
          timing: rec.timing,
          status: stu?.status || "Absent",
        };
      });

      const dayStatus = subjects.some(s => s.status === "Present")
        ? "Present"
        : "Absent";

      map[dateKey] = { dayStatus, subjects };
    }

    setAttendanceMap(map);
    setShowCalendar(true);
  };

  // ===== Generate Calendar =====
  const generateCalendarSheet = () => {
    const firstDay = dayjs(`${year}-${month}-01`).day();
    const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth();
    const weeks = [];
    let week = [];

    for (let i = 0; i < firstDay; i++) week.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      week.push(d);
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }

    if (week.length) weeks.push(week);
    return weeks;
  };

  const weeks = generateCalendarSheet();

  const handleDateClick = dateKey => {
    const data = attendanceMap[dateKey];
    if (!data) return;

    setSelectedAttendance({
      date: dateKey,
      ...data,
    });

    setDetailVisible(true);
  };


  // ===== Colors =====
  const colors = {
    Present: "#d6f5d6",
    Absent: "#ffe6e6",
    Holiday: "#f3e8ff",
    "Not Recorded": "#f2f2f2",
  };

  return (
    <div style={{ padding: 24, background: "#f9fafb" }}>
      <Title level={3}>Student Attendance Sheet</Title>

      {!student ? (
        <Tag color="red">Unauthorized</Tag>
      ) : (
        <>
          {/* Student Header */}
          <Card style={{ marginBottom: 20, borderRadius: 12 }}>
            <Row align="middle" gutter={16}>
              <Col>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#1677ff",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 600,
                    fontSize: 18,
                  }}
                >
                  {(student.fullName || student.name || "S")[0]}
                </div>
              </Col>
              <Col>
                <Text strong style={{ fontSize: 16 }}>
                  {student.fullName || student.name}
                </Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {student.email}
                </Text>
              </Col>
            </Row>
          </Card>

          {/* Filters */}
          <Card style={{ marginBottom: 20, borderRadius: 12 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Text strong>Course</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Select Course"
                  value={selectedCourse}
                  onChange={value => {
                    setSelectedCourse(value);
                    setSelectedBranch(null);
                    setSelectedSemester(null);
                    setSelectedSubject(null);
                  }}
                >
                  {courses.map(c => (
                    <Option key={c} value={c}>{c}</Option>
                  ))}
                </Select>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong>Branch</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Select Branch"
                  value={selectedBranch}
                  onChange={value => {
                    setSelectedBranch(value);
                    setSelectedSemester(null);
                    setSelectedSubject(null);
                  }}
                >
                  {branches.map(b => (
                    <Option key={b} value={b}>{b}</Option>
                  ))}
                </Select>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong>Semester</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Select Semester"
                  value={selectedSemester}
                  onChange={value => {
                    setSelectedSemester(value);
                    setSelectedSubject(null);
                  }}
                >
                  {semesters.map(s => (
                    <Option key={s} value={s}>{s}</Option>
                  ))}
                </Select>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong>Subject</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Select Subject"
                  value={selectedSubject}
                  onChange={setSelectedSubject}
                >
                  {subjects.map(s => (
                    <Option key={s} value={s}>{s}</Option>
                  ))}
                </Select>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong>Month</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  value={month}
                  onChange={setMonth}
                >
                  {dayjs.months().map((m, i) => (
                    <Option key={i + 1} value={i + 1}>{m}</Option>
                  ))}
                </Select>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong>Year</Text>
                <DatePicker
                  picker="year"
                  style={{ width: "100%", marginTop: 6 }}
                  value={dayjs(`${year}`)}
                  onChange={date => setYear(date.year())}
                />
              </Col>

              <Col xs={24} sm={12} md={4} style={{ display: "flex", alignItems: "end" }}>
                <Button type="primary" block onClick={handleSearch}>
                  View Attendance
                </Button>
              </Col>
            </Row>
          </Card>

          {/* CALENDAR */}
          {showCalendar && (
            <Card style={{ borderRadius: 12 }}>
              {/* WEEKDAYS */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  textAlign: "center",
                  marginBottom: 8,
                }}
              >
                {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
                  .map((day) => (
                    <div
                      key={day}
                      style={{
                        fontWeight: 600,
                        padding: "8px 0",
                        borderBottom: "1px solid #e6e6e6",
                      }}
                    >
                      {day}
                    </div>
                  ))}
              </div>

              {/* DATES */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 8,
                }}
              >
                {weeks.flat().map((day, idx) => {
                  if (!day) return <div key={idx} />;

                  const dateKey = dayjs(`${year}-${month}-${day}`).format("YYYY-MM-DD");
                  const status = attendanceMap[dateKey]?.dayStatus;

                  return (
                    <div
                      key={dateKey}
                      onClick={() => handleDateClick(dateKey)}
                      style={{
                        height: 95,
                        borderRadius: 12,
                        border: "1px solid #e6e6e6",
                        background: colors[status],
                        padding: 10,
                        cursor: "pointer",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{day}</div>

                      <Tag
                        style={{
                          background: "#fff",
                          color: "#000",
                          fontSize: 11,
                        }}
                      >
                        {status}
                      </Tag>
                    </div>
                  );
                })}
              </div>

              {/* LEGEND */}
              <Divider />
              <Row gutter={[16, 12]} justify="center">
                <Col>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 16, height: 16, background: "#d6f5d6", borderRadius: 4 }} />
                    <Text strong>Present</Text>
                  </div>
                </Col>

                <Col>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 16, height: 16, background: "#ffe6e6", borderRadius: 4 }} />
                    <Text strong>Absent</Text>
                  </div>
                </Col>

                <Col>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 16, height: 16, background: "#f3e8ff", borderRadius: 4 }} />
                    <Text strong>Holiday</Text>
                  </div>
                </Col>

                <Col>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 16, height: 16, background: "#e0e0e0", borderRadius: 4 }} />
                    <Text strong>Not Recorded</Text>
                  </div>
                </Col>
              </Row>
            </Card>
          )}



          {/* Detail Modal */}
          <Modal
            open={detailVisible}
            centered
            footer={null}
            onCancel={() => setDetailVisible(false)}
            title="Attendance Details"
          >
            {selectedAttendance && (
              <>
                <Text strong>
                  Date: {dayjs(selectedAttendance.date).format("DD MMM YYYY")}
                </Text>

                <div style={{ marginTop: 16 }}>
                  {selectedAttendance.subjects.length ? (
                    selectedAttendance.subjects.map((sub, idx) => (
                      <Card
                        key={idx}
                        size="small"
                        style={{ marginBottom: 12, borderRadius: 8 }}
                      >
                        <Row justify="space-between">
                          <Col>
                            <Text strong>{sub.subjectName}</Text>
                            <br />
                            <Text type="secondary">{sub.timing}</Text>
                          </Col>
                          <Col>
                            <Tag color={sub.status === "Present" ? "green" : "red"}>
                              {sub.status}
                            </Tag>
                          </Col>
                        </Row>
                      </Card>
                    ))
                  ) : (
                    <Text type="secondary">No subject records</Text>
                  )}
                </div>
              </>
            )}
          </Modal>

        </>
      )}
    </div>
  );
}
