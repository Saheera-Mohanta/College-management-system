import React, { useEffect, useState } from "react";
import { Card, Button, Row, Col, Select, message, Tag } from "antd";

const { Option } = Select;

/* ================= TIME RULES ================= */
const CHECK_IN_LIMIT = "09:10";
const CHECK_OUT_TIME = "16:00";

export default function FacultyAttendance() {
  const [facultyList, setFacultyList] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [todayRecord, setTodayRecord] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  /* ================= HELPERS ================= */
  const getCurrentTime24 = () =>
    new Date().toTimeString().slice(0, 5); // HH:mm

  /* ================= LOAD FACULTY ================= */
  useEffect(() => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const teachers = Array.isArray(users)
      ? users.filter((u) => u.role === "teacher")
      : Object.values(users).filter((u) => u.role === "teacher");

    setFacultyList(teachers);
  }, []);

  /* ================= FACULTY CHANGE ================= */
  const handleFacultyChange = (email) => {
    const faculty = facultyList.find((f) => f.email === email);
    setSelectedFaculty(faculty);

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const record = attendance.find(
      (a) => a.email === email && a.date === today
    );

    setTodayRecord(record || null);
  };

  /* ================= CHECK IN ================= */
  const handleCheckIn = () => {
    if (!selectedFaculty) {
      message.error("Please select faculty");
      return;
    }

    if (todayRecord?.checkIn) {
      message.warning("Already checked in");
      return;
    }

    const currentTime = getCurrentTime24();
    const status =
      currentTime > CHECK_IN_LIMIT ? "Late" : "Present";

    const time = new Date().toLocaleTimeString();

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const record = {
      name: selectedFaculty.name,
      email: selectedFaculty.email,
      date: today,
      checkIn: time,
      checkOut: null,
      status,
    };

    attendance.push(record);
    localStorage.setItem(
      "FACULTY_ATTENDANCE",
      JSON.stringify(attendance)
    );

    setTodayRecord(record);

    message.success(
      status === "Late"
        ? "Checked in (Late)"
        : "Checked in successfully"
    );
  };

  /* ================= CHECK OUT ================= */
  const handleCheckOut = () => {
    if (!todayRecord?.checkIn) {
      message.error("Please check in first");
      return;
    }

    if (todayRecord.checkOut) {
      message.warning("Already checked out");
      return;
    }

    const currentTime = getCurrentTime24();
    let finalStatus = todayRecord.status;

    if (currentTime < CHECK_OUT_TIME) {
      finalStatus = "Half Day";
    }

    const time = new Date().toLocaleTimeString();

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const updated = attendance.map((a) =>
      a.email === selectedFaculty.email && a.date === today
        ? { ...a, checkOut: time, status: finalStatus }
        : a
    );

    localStorage.setItem(
      "FACULTY_ATTENDANCE",
      JSON.stringify(updated)
    );

    setTodayRecord({
      ...todayRecord,
      checkOut: time,
      status: finalStatus,
    });

    message.success(
      finalStatus === "Half Day"
        ? "Checked out (Half Day)"
        : "Checked out successfully"
    );
  };

  /* ================= STATUS CALC ================= */
  const getStatusTag = () => {
    if (!selectedFaculty)
      return <Tag>—</Tag>;

    if (!todayRecord)
      return <Tag color="red">Absent</Tag>;

    if (todayRecord.status === "Half Day")
      return <Tag color="gold">Half Day</Tag>;

    if (todayRecord.status === "Late")
      return <Tag color="orange">Late</Tag>;

    if (todayRecord.checkIn)
      return <Tag color="green">Present</Tag>;

    return <Tag color="red">Absent</Tag>;
  };

  return (
    <Card
      title="Faculty Attendance"
      style={{ maxWidth: 600, margin: "40px auto" }}
    >
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <strong>Select Faculty</strong>
          <Select
            style={{ width: "100%", marginTop: 8 }}
            placeholder="Select Teacher"
            onChange={handleFacultyChange}
          >
            {facultyList.map((f) => (
              <Option key={f.email} value={f.email}>
                {f.name}
              </Option>
            ))}
          </Select>
        </Col>

        {selectedFaculty && (
          <>
            <Col span={24}>
              <strong>Date:</strong> {today}
            </Col>

            <Col span={24}>
              <strong>Status:</strong> {getStatusTag()}
            </Col>

            <Col span={24}>
              <strong>Check In:</strong>{" "}
              {todayRecord?.checkIn || "--"}
            </Col>

            <Col span={24}>
              <strong>Check Out:</strong>{" "}
              {todayRecord?.checkOut || "--"}
            </Col>

            <Col span={12}>
              <Button
                type="primary"
                block
                disabled={!!todayRecord?.checkIn}
                onClick={handleCheckIn}
              >
                Check In
              </Button>
            </Col>

            <Col span={12}>
              <Button
                danger
                block
                disabled={!todayRecord?.checkIn || !!todayRecord?.checkOut}
                onClick={handleCheckOut}
              >
                Check Out
              </Button>
            </Col>
          </>
        )}
      </Row>
    </Card>
  );
}
