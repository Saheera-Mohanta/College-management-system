import React, { useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Select,
  Button,
  Table,
  TimePicker,
  Tag,
  message,
  Divider,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const STORAGE_KEYS = { TIME_SLOTS: "TIME_SLOTS", TIMETABLE: "TIMETABLE" };


export default function AdminTimetable() {
  /* ================= UPDATE TIME SLOT ================= */
  const updateTimeSlot = () => {
    if (!selectedSlot || slotRange.length !== 2) {
      message.error("Select slot and new time range");
      return;
    }

    const newSlot = `${slotRange[0].format("hh:mm A")} - ${slotRange[1].format(
      "hh:mm A"
    )}`;

    if (newSlot !== selectedSlot && timeSlots.includes(newSlot)) {
      message.warning("Slot already exists");
      return;
    }


    const updatedSlots = timeSlots.map(s =>
      s === selectedSlot ? newSlot : s
    );

    const updatedTimetable = timetable.map(t =>
      t.timeSlot === selectedSlot ? { ...t, timeSlot: newSlot } : t
    );

    setTimeSlots(updatedSlots);
    setTimetable(updatedTimetable);

    localStorage.setItem(
      STORAGE_KEYS.TIME_SLOTS,
      JSON.stringify(updatedSlots)
    );
    localStorage.setItem(
      STORAGE_KEYS.TIMETABLE,
      JSON.stringify(updatedTimetable)
    );

    setSelectedSlot(newSlot);
    setSlotRange([]);

    message.success("Time slot updated");
  };

  /* ================= DELETE TIME SLOT ================= */
  const deleteTimeSlot = () => {
    if (!selectedSlot) {
      message.error("Select time slot to delete");
      return;
    }

    const updatedSlots = timeSlots.filter(s => s !== selectedSlot);
    const updatedTimetable = timetable.filter(
      t => t.timeSlot !== selectedSlot
    );

    setTimeSlots(updatedSlots);
    setTimetable(updatedTimetable);

    localStorage.setItem(
      STORAGE_KEYS.TIME_SLOTS,
      JSON.stringify(updatedSlots)
    );
    localStorage.setItem(
      STORAGE_KEYS.TIMETABLE,
      JSON.stringify(updatedTimetable)
    );

    setSelectedSlot(undefined);

    message.success("Time slot deleted");
  };

  const courseMaster = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("courses")) || [];
    } catch {
      return [];
    }
  }, []);
  const teachers = useMemo(() => {
    try {
      const usersObj = JSON.parse(localStorage.getItem("users")) || {};

      return Object.values(usersObj).filter(
        u =>
          u.role &&
          String(u.role).toLowerCase() === "teacher"
      );
    } catch {
      return [];
    }
  }, []);




  /* ================= STATE ================= */
  const [course, setCourse] = useState();
  const [branch, setBranch] = useState();
  const [semester, setSemester] = useState();
  const [day, setDay] = useState();
  const [subject, setSubject] = useState();
  const [teacher, setTeacher] = useState();


  const [slotRange, setSlotRange] = useState([]);
  const [timeSlots, setTimeSlots] = useState(
    JSON.parse(localStorage.getItem(STORAGE_KEYS.TIME_SLOTS)) || []
  );

  const [selectedSlot, setSelectedSlot] = useState();

  const [timetable, setTimetable] = useState(
    JSON.parse(localStorage.getItem(STORAGE_KEYS.TIMETABLE)) || []
  );

  /* ================= DERIVED ================= */
  const courses = useMemo(
    () => [...new Set(courseMaster.map(c => c.courseName))],
    [courseMaster]
  );

  const branches = useMemo(() => {
    if (!course) return [];
    return courseMaster
      .filter(c => c.courseName === course)
      .map(c => c.branch);
  }, [course, courseMaster]);

  const semesters = useMemo(() => {
    if (!course || !branch) return [];
    const record = courseMaster.find(
      c => c.courseName === course && c.branch === branch
    );
    return record ? Object.keys(record.semesters) : [];
  }, [course, branch, courseMaster]);

  const subjects = useMemo(() => {
    if (!course || !branch || !semester) return [];
    const record = courseMaster.find(
      c => c.courseName === course && c.branch === branch
    );
    return record?.semesters?.[semester] || [];
  }, [course, branch, semester, courseMaster]);

  /* ================= ADD TIME SLOT ================= */
  const addTimeSlot = () => {
    if (slotRange.length !== 2) {
      message.error("Select time range");
      return;
    }

    const slot = `${slotRange[0].format("hh:mm A")} - ${slotRange[1].format(
      "hh:mm A"
    )}`;

    if (timeSlots.includes(slot)) {
      message.warning("Slot already exists");
      return;
    }

    const updated = [...timeSlots, slot];
    setTimeSlots(updated);
    localStorage.setItem(STORAGE_KEYS.TIME_SLOTS, JSON.stringify(updated));
    setSlotRange([]);
    message.success("Time slot added");
  };

  /* ================= ADD PERIOD / LUNCH ================= */
  const addPeriod = () => {
    if (!course || !branch || !semester || !day || !subject || !selectedSlot || !teacher) {
      message.error("Please fill all fields");
      return;
    }

    const newPeriod = {
      key: Date.now(),
      course,
      branch,
      semester,
      day,
      timeSlot: selectedSlot,
      subjectCode: subject.code,
      subjectName: subject.name,
      teacherName: teacher,
      isLunch: subject.code === "LUNCH",
    };
    const filtered = timetable.filter(
      t =>
        !(
          t.course === course &&
          t.branch === branch &&
          t.semester === semester &&
          t.day === day &&
          t.timeSlot === selectedSlot
        )
    );

    const updated = [...filtered, newPeriod];
    setTimetable(updated);
    localStorage.setItem(STORAGE_KEYS.TIMETABLE, JSON.stringify(updated));
    message.success("Timetable updated");
  };

  /* ================= FILTER TIMETABLE (KEY FIX) ================= */
  const filteredTimetable = useMemo(() => {
    return timetable.filter(
      t =>
        t.course === course &&
        t.branch === branch &&
        t.semester === semester
    );
  }, [timetable, course, branch, semester]);

  /* ================= GRID LOGIC ================= */
  const timetableGrid = useMemo(() => {
    const grid = {};

    timeSlots.forEach(slot => {
      grid[slot] = {};
      DAYS.forEach(day => {
        grid[slot][day] = null;
      });
    });

    filteredTimetable.forEach(entry => {
      if (grid[entry.timeSlot]) {
        grid[entry.timeSlot][entry.day] = entry;
      }
    });

    return grid;
  }, [timeSlots, filteredTimetable]);

  /* ================= TABLE ================= */
  const columns = [
    { title: "Time", dataIndex: "time" },
    ...DAYS.map(day => ({
      title: day,
      dataIndex: day,
      render: v =>
        v ? (
          v.isLunch ? (
            <Tag color="orange">🍽 Lunch</Tag>
          ) : (
            <Tag color="green">
              {v.subjectCode} – {v.subjectName}
              <br />
              <small>{v.teacherName}</small>
            </Tag>

          )
        ) : (
          "—"
        ),
    })),
  ];

  const dataSource = timeSlots.map(slot => {
    const row = { key: slot, time: slot };
    DAYS.forEach(day => {
      row[day] = timetableGrid[slot]?.[day] || null;
    });
    return row;
  });

  return (
    <Card
      title="Admin – Timetable Management"
      style={{
        width: "100%",
        maxWidth: 1400,
        margin: "20px auto",
        padding: "0 10px",
      }}
    >
      {/* TIME SLOT */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <TimePicker.RangePicker
            use12Hours
            format="hh:mm A"
            style={{ width: "100%" }}
            value={slotRange}
            onChange={setSlotRange}
          />
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Button type="dashed" block onClick={addTimeSlot}>
            Add Time Slot
          </Button>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Button type="primary" block onClick={updateTimeSlot}>
            Update Time Slot
          </Button>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Button danger block onClick={deleteTimeSlot}>
            Delete Time Slot
          </Button>
        </Col>
      </Row>
      <Divider />

      {/* SELECTION */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={4}>
          <Select value={course} onChange={setCourse} placeholder="Course" style={{ width: "100%" }}>
            {courses.map(c => <Option key={c} value={c}>{c}</Option>)}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Select value={branch} onChange={setBranch} placeholder="Branch" style={{ width: "100%" }}>
            {branches.map(b => <Option key={b} value={b}>{b}</Option>)}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Select value={semester} onChange={setSemester} placeholder="Semester" style={{ width: "100%" }}>
            {semesters.map(s => <Option key={s} value={s}>Sem {s}</Option>)}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Select value={day} onChange={setDay} placeholder="Day" style={{ width: "100%" }}>
            {DAYS.map(d => <Option key={d} value={d}>{d}</Option>)}
          </Select>
        </Col>
        <Col xs={24} sm={12} md={4}>
          <Select value={teacher} onChange={setTeacher} placeholder="Teacher" style={{ width: "100%" }}>
            {teachers.map(t => (<Option key={t.email} value={t.name}>{t.name}</Option>
            ))}
          </Select>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }} align="middle">

        <Col xs={24} sm={12} md={7}>
          <Select
            placeholder="Subject"
            value={subject?.code}
            onChange={code =>
              code === "LUNCH"
                ? setSubject({ code: "LUNCH", name: "Lunch Break" })
                : setSubject(subjects.find(s => s.code === code))
            }
            style={{ width: "100%" }}
          >
            <Option value="LUNCH">🍽 Lunch Break</Option>
            {subjects.map(s => (
              <Option key={s.code} value={s.code}>
                {s.code} – {s.name}
              </Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={12} md={7}>
          <Select
            placeholder="Time Slot"
            value={selectedSlot}
            onChange={slot => {
              setSelectedSlot(slot);
              const [start, end] = slot.split(" - ");
              setSlotRange([
                dayjs(start, "hh:mm A"),
                dayjs(end, "hh:mm A"),
              ]);
            }}
            style={{ width: "100%" }}
          >
            {timeSlots.map(slot => (
              <Option key={slot} value={slot}>{slot}</Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={24} md={4}>
          <Button
            type="primary"
            block
            onClick={addPeriod}
            style={{ height: "40px" }}
          >
            Add & Update Period
          </Button>
        </Col>

      </Row>

      <Divider />

      {course && branch && semester && (
        <>
          <Tag color="blue">{course}</Tag>
          <Tag color="purple">{branch}</Tag>
          <Tag color="cyan">Semester {semester}</Tag>

          <Table
            bordered
            pagination={false}
            columns={columns}
            dataSource={dataSource}
            scroll={{ x: "max-content" }}
          />
        </>
      )}
    </Card>
  );
}
