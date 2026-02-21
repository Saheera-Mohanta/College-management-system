import React, { useState, useEffect } from "react";
import { Card, Select, Typography, Row, Col, Button, message, Tag, DatePicker, Divider, Modal } from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { Title, Text } = Typography;

export default function FacultyAttendanceSheet() {
  const [faculty, setFaculty] = useState(null);
  const [month, setMonth] = useState(dayjs().month() + 1);
  const [year] = useState(dayjs().year());
  const [attendanceMap, setAttendanceMap] = useState({});
  const [showCalendar, setShowCalendar] = useState(false);
  const [sessionYear, setSessionYear] = useState(null);
  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);



  /* ================= LOAD LOGGED-IN FACULTY ================= */
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser || currentUser.role !== "teacher") {
      message.error("Unauthorized access");
      return;
    }

    setFaculty(currentUser);
  }, []);

  /* ================= SEARCH ================= */
  const handleSearch = () => {
    if (!faculty) {
      message.error("Missing faculty");
      return;
    }

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth();
    const today = dayjs();
    const map = {};

    // 🔥 CORRECT LOGIC FOR ALL MONTHS
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = dayjs(`${year}-${month}-${d}`);
      const date = dateObj.format("YYYY-MM-DD");

      if (dateObj.day() === 0) {
        map[date] = "Holiday";
      } else if (dateObj.isAfter(today, "day")) {
        map[date] = "Not Recorded";
      } else {
        map[date] = "Absent";
      }
    }


    // overwrite with actual attendance
    attendance.forEach((a) => {
      const date = dayjs(a.date).format("YYYY-MM-DD");
      const d = dayjs(date);

      if (
        a.email === faculty.email &&
        d.month() + 1 === month &&
        d.year() === year
      ) {
        map[date] = a.status;
      }
    });

    setAttendanceMap(map);
    setShowCalendar(true);
  };

  /* ================= CALENDAR ================= */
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

  const calculateWorkingHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "In Progress";

    const inTime = dayjs(checkIn, "h:mm:ss A");
    const outTime = dayjs(checkOut, "h:mm:ss A");

    if (!inTime.isValid() || !outTime.isValid()) return "0 hrs";

    const diffMinutes = outTime.diff(inTime, "minute");

    if (diffMinutes <= 0) return "0 hrs";

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    return `${hours}h ${minutes}m`;
  };


  const handleDateClick = (dateKey) => {
    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const record = attendance.find(
      (a) =>
        a.email === faculty.email &&
        dayjs(a.date).format("YYYY-MM-DD") === dateKey
    );

    if (record) {
      setSelectedAttendance({
        ...record,
        totalHours: calculateWorkingHours(record.checkIn, record.checkOut),
      });
    } else {
      setSelectedAttendance({
        date: dateKey,
        status: attendanceMap[dateKey],
        checkIn: "-",
        checkOut: "-",
        totalHours:
          attendanceMap[dateKey] === "Holiday"
            ? "Holiday"
            : "0 hrs",
      });
    }

    setDetailVisible(true);
  };



  /* ================= COLORS ================= */
  const colors = {
    Present: "#d6f5d6",
    Late: "#cce0ff",
    "Half Day": "#fffbe6",
    Absent: "#ffe6e6",
    "Not Recorded": "#f0f0f0",
    Holiday: "#f3e8ff",
  };

  const textColor = {
    Present: "#237804",
    Late: "#0050b3",
    "Half Day": "#ad8b00",
    Absent: "#a8071a",
    "Not Recorded": "#595959",
    Holiday: "#531dab",

  };

  return (
    <div style={{ padding: 24, background: "#f9fafb" }}>
      <Title level={3}> Attendance Sheet</Title>

      {!faculty ? (
        <Tag color="red">Unauthorized</Tag>
      ) : (
        <>
          {/* FILTER */}
          <Card style={{ marginBottom: 20, borderRadius: 12 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Text strong>Faculty</Text>
                <div style={{ marginTop: 6 }}>
                  <Tag color="blue">{faculty.name}</Tag>
                </div>
              </Col>

              <Col xs={12} md={6}>
                <Text strong>Month</Text>
                <Select
                  style={{ width: "100%", marginTop: 6 }}
                  value={month}
                  onChange={setMonth}
                >
                  {dayjs.months().map((m, i) => (
                    <Option key={i + 1} value={i + 1}>
                      {m}
                    </Option>
                  ))}
                </Select>
              </Col>
              
              <Col xs={12} md={6}>
                <Text strong>Session Year</Text>
                <DatePicker
                  picker="year"
                  style={{ width: "100%", marginTop: 6 }}
                  placeholder="Select Session Year"
                  value={sessionYear}
                  onChange={(value) => setSessionYear(value)}
                  disabledDate={(current) =>
                    current && current.year() > dayjs().year()
                  }
                />
              </Col>
              <Col xs={24} md={4} style={{ display: "flex", alignItems: "end" }}>
                <Button type="primary" block onClick={handleSearch}>
                  View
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

                  const dateKey = dayjs(
                    `${year}-${month}-${day}`
                  ).format("YYYY-MM-DD");

                  const status = attendanceMap[dateKey];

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
                        transition: "all 0.2s ease",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{day}</div>
                      <Tag
                        color={
                          status === "Present"
                            ? "green"
                            : status === "Absent"
                              ? "red"
                              : status === "Late"
                                ? "blue"
                                : status === "Half Day"
                                  ? "gold"
                                  : status === "Holiday"
                                    ? "purple"
                                    : "default"
                        }
                        style={{ fontSize: 11 }}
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
                {Object.keys(colors).map((key) => (
                  <Col key={key}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: 4,
                          backgroundColor: colors[key],
                          border: "1px solid #d9d9d9",
                        }}
                      />
                      <Text style={{ color: textColor[key], fontWeight: 500 }}>
                        {key}
                      </Text>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          )}

          {/* ATTENDANCE DETAIL MODAL */}
          <Modal
            open={detailVisible}
            centered
            width={520}
            title="📅 Attendance Details"
            footer={null}
            onCancel={() => setDetailVisible(false)}
          >
            {selectedAttendance && (
              <Card bordered={false}>
                <Row gutter={[12, 16]}>
                  <Col span={12}><Text type="secondary">Date</Text></Col>
                  <Col span={12}>
                    <Text strong>
                      {dayjs(selectedAttendance.date).format("DD MMM YYYY")}
                    </Text>
                  </Col>

                  <Col span={12}><Text type="secondary">Status</Text></Col>
                  <Col span={12}>
                    <Tag color="green">{selectedAttendance.status}</Tag>
                  </Col>

                  <Col span={12}><Text type="secondary">Check In</Text></Col>
                  <Col span={12}>{selectedAttendance.checkIn}</Col>

                  <Col span={12}><Text type="secondary">Check Out</Text></Col>
                  <Col span={12}>{selectedAttendance.checkOut}</Col>

                  <Col span={12}><Text type="secondary">Total Working Hours</Text></Col>
                  <Col span={12}>
                    <Text strong>{selectedAttendance.totalHours}</Text>
                  </Col>
                </Row>
              </Card>
            )}
          </Modal>

        </>
      )}
    </div>
  );
}
