import React, { useState, useEffect } from "react";
import { Card, Select, Typography, Row, Col, Button, message } from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { Title, Text } = Typography;

export default function FacultyAttendanceSheet() {
  const [facultyList, setFacultyList] = useState([]);
  const [facultyEmail, setFacultyEmail] = useState(null);
  const [month, setMonth] = useState(dayjs().month() + 1);
  const [year, setYear] = useState(dayjs().year());
  const [attendanceMap, setAttendanceMap] = useState({});
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem("users")) || {};
    const teachers = Object.values(users).filter(u => u.role === "teacher");
    setFacultyList(teachers);
  }, []);

  const handleSearch = () => {
    if (!facultyEmail || !month || !year) {
      message.error("Select faculty, month and year");
      return;
    }

    const attendance = JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth();
    const map = {};

    for (let d = 1; d <= daysInMonth; d++) {
      const date = dayjs(`${year}-${month}-${d}`).format("YYYY-MM-DD");
      map[date] = "Absent"; // Default Absent
    }

    attendance.forEach(a => {
      const date = dayjs(a.date).format("YYYY-MM-DD");
      const d = dayjs(date);
      if (a.email === facultyEmail && d.month() + 1 === month && d.year() === year) {
        map[date] = a.status; // Present / Late / Half Day / Absent
      }
    });

    setAttendanceMap(map);
    setShowCalendar(true);
  };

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

    if (week.length > 0) weeks.push(week);
    return weeks;
  };

  const weeks = generateCalendarSheet();

  // Updated colors
  const colors = {
    Present: "#d6f5d6",   // Green background
    Late: "#cce0ff",      // Blue background
    "Half Day": "#fffbe6", // Yellow
    Absent: "#ffe6e6",     // Red background
  };

  const textColor = {
    Present: "#237804", // Dark green
    Late: "#0050b3",    // Dark blue
    "Half Day": "#ad8b00",
    Absent: "#a8071a",  // Dark red
  };

  return (
    <div style={{ padding: 24, background: "#f9fafb" }}>
      <Title level={3}>Faculty Attendance Sheet</Title>

      {/* Filter */}
      <Card style={{ marginBottom: 20, borderRadius: 12 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Text strong>Faculty</Text>
            <Select
              style={{ width: "100%", marginTop: 6 }}
              placeholder="Select Faculty"
              onChange={setFacultyEmail}
            >
              {facultyList.map(f => (
                <Option key={f.email} value={f.email}>{f.name}</Option>
              ))}
            </Select>
          </Col>

          <Col xs={12} md={6}>
            <Text strong>Month</Text>
            <Select style={{ width: "100%", marginTop: 6 }} value={month} onChange={setMonth}>
              {dayjs.months().map((m, i) => (
                <Option key={i + 1} value={i + 1}>{m}</Option>
              ))}
            </Select>
          </Col>

          <Col xs={12} md={6}>
            <Text strong>Year</Text>
            <Select style={{ width: "100%", marginTop: 6 }} value={year} onChange={setYear}>
              {[2024, 2025, 2026].map(y => <Option key={y} value={y}>{y}</Option>)}
            </Select>
          </Col>

          <Col xs={24} md={4} style={{ display: "flex", alignItems: "end" }}>
            <Button type="primary" block onClick={handleSearch}>View</Button>
          </Col>
        </Row>
      </Card>

      {/* Calendar Sheet */}
      {showCalendar && (
        <Card style={{ borderRadius: 12, overflow: "hidden" }}>
          {/* Days header */}
          <Row gutter={[0, 8]} style={{ textAlign: "center" }}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <Col span={24 / 7} key={d}>
                <Text strong>{d}</Text>
              </Col>
            ))}
          </Row>

          {/* Dates */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
            {weeks.flat().map((day, idx) => {
              if (!day) return <div key={idx} />;

              const dateKey = dayjs(`${year}-${month}-${day}`).format("YYYY-MM-DD");
              const status = attendanceMap[dateKey];

              return (
                <div
                  key={dateKey}
                  style={{
                    height: 90,
                    borderRadius: 8,
                    border: "1px solid #e6e6e6",
                    background: colors[status],
                    textAlign: "center",
                    padding: 6,
                  }}
                >
                  <Text strong>{day}</Text>
                  <div style={{ marginTop: 20, fontSize: 12, color: textColor[status] }}>
                    {status}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
