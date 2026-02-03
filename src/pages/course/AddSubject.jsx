import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Select,
  Button,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Row,
  Col,
  Radio,
} from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";

const { Option } = Select;

const generateSubjectCode = (branch, sem, subjects) =>
  `${branch}${sem}${String(subjects.length + 1).padStart(2, "0")}`;

const CourseSemesterSubjectMaster = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedSubjects, setSelectedSubjects] = useState({});
  const [addType, setAddType] = useState("course");

  const [filterForm] = Form.useForm();
  const [courseForm] = Form.useForm();
  const [semesterForm] = Form.useForm();
  const [subjectForm] = Form.useForm();
  const [updateForm] = Form.useForm();

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("courses")) || [];
    setCourses(data);
    setFilteredCourses(data);
  }, []);

  const saveData = (data) => {
    setCourses(data);
    setFilteredCourses(data);
    localStorage.setItem("courses", JSON.stringify(data));
  };

  /* ===== SEARCH ===== */
  const handleSearch = (v) => {
    let data = [...courses];
    if (v.branch) data = data.filter((c) => c.branch === v.branch);
    if (v.semester) {
      data = data.map((c) => ({
        ...c,
        semesters: Object.fromEntries(
          Object.entries(c.semesters).filter(([sem]) => sem === String(v.semester))
        ),
      }));
    }
    setFilteredCourses(data);
  };

  /* ===== ADD HANDLERS ===== */
  const handleAdd = (v) => {
    if (addType === "course") {
      if (courses.find((c) => c.branch === v.branch)) return message.error("Branch exists");
      saveData([...courses, { ...v, semesters: {} }]);
      courseForm.resetFields();
    } else if (addType === "semester") {
      const updated = [...courses];
      const c = updated.find((x) => x.branch === v.branch);
      if (!c) return message.error("Select a valid branch");
      if (c.semesters[v.semester]) return message.error("Semester exists");
      c.semesters[v.semester] = [];
      saveData(updated);
      semesterForm.resetFields();
    } else if (addType === "subject") {
      const updated = [...courses];
      const c = updated.find((x) => x.branch === v.branch);
      if (!c) return message.error("Select a valid branch");
      if (!c.semesters[v.semester]) c.semesters[v.semester] = [];
      const list = c.semesters[v.semester];

      v.subjectNames
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((name) =>
          list.push({
            code: generateSubjectCode(v.branch, v.semester, list),
            name,
          })
        );

      saveData(updated);
      subjectForm.resetFields();
      message.success("Subjects added successfully!");
    }
  };

  /* ===== DELETE SUBJECT ===== */
const deleteSubject = ({ branch, semester }) => {
  const updated = courses
    .map((c) => {
      if (c.branch !== branch) return c;

      // clone semesters
      const newSemesters = { ...c.semesters };

      // 🔑 DELETE FULL SEMESTER (all subjects)
      delete newSemesters[semester];

      return {
        ...c,
        semesters: newSemesters,
      };
    })
    // 🔑 remove course if no semesters left
    .filter((c) => Object.keys(c.semesters).length > 0);

  saveData(updated);
  message.success("Course / Branch / Semester deleted successfully");
};


  /* ===== UPDATE SUBJECT ===== */
  const updateSubject = (v) => {
    const updated = [...courses];
    const c = updated.find((x) => x.branch === selectedRecord.branch);

    // remove from old semester
    c.semesters[selectedRecord.semester] = c.semesters[selectedRecord.semester].filter(
      (s) => s.code !== selectedRecord.subject.code
    );

    // add to new semester
    c.semesters[v.semester].push({
      ...selectedRecord.subject,
      name: v.name,
    });

    saveData(updated);
    setUpdateModalOpen(false);
  };

  /* ===== TABLE DATA ===== */
  const tableData = [];
  filteredCourses.forEach((c) => {
    const courseName = c.courseName || c.branch;
    Object.keys(c.semesters).forEach((sem) => {
      const subjects = Array.isArray(c.semesters[sem]) ? c.semesters[sem] : [];
      tableData.push({
        key: `${c.branch}-${sem}`,
        course: courseName,
        branch: c.branch,
        semester: sem,
        subjects,
      });
    });
  });

  /* ===== TABLE COLUMNS ===== */
  const columns = [
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branch" },
    { title: "Semester", dataIndex: "semester" },
    {
      title: "Subjects",
      render: (_, r) => (
        <Select
          className="w-100"
          value={selectedSubjects[r.key] || r.subjects[0]?.code}
          onChange={(v) => setSelectedSubjects((p) => ({ ...p, [r.key]: v }))}
        >
          {r.subjects.map((s) => (
            <Option key={s.code} value={s.code}>
              {s.code} - {s.name}
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: "Action",
      render: (_, r) => {
        const code = selectedSubjects[r.key] || r.subjects[0]?.code;
        const subject = r.subjects.find((s) => s.code === code);

        return (
          <>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedRecord({
                  branch: r.branch,
                  semester: r.semester,
                  subject,
                });
                updateForm.setFieldsValue({
                  name: subject.name,
                  semester: r.semester,
                });
                setUpdateModalOpen(true);
              }}
            >
              Update
            </Button>

            <Popconfirm
              title="Delete?"
              onConfirm={() =>
                deleteSubject({
                  branch: r.branch,
                  semester: r.semester,
                  subject,
                })
              }
            >
              <Button danger size="small" icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
          </>
        );
      },
    },
  ];

  return (
    <Card
      title="Course → Semester → Subject Master"
      extra={
        <Row gutter={8}>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalOpen(true)}>
              Add
            </Button>
          </Col>
          <Col>
            <Form layout="inline" form={filterForm} onFinish={handleSearch}>
              <Form.Item name="branch">
                <Select placeholder="Branch" style={{ width: 120 }}>
                  {courses.map((c) => (
                    <Option key={c.branch}>{c.branch}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="semester">
                <Select placeholder="Semester" style={{ width: 120 }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <Option key={s}>{s}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Button htmlType="submit" icon={<SearchOutlined />}>
                Search
              </Button>
            </Form>
          </Col>
        </Row>
      }
    >
      <Table bordered columns={columns} dataSource={tableData} />

      {/* ADD MODAL */}
      <Modal
        open={addModalOpen}
        footer={null}
        onCancel={() => setAddModalOpen(false)}
      >
        <Radio.Group
          onChange={(e) => setAddType(e.target.value)}
          value={addType}
          style={{ marginBottom: 16 }}
        >
          <Radio value="course">Add Course</Radio>
          <Radio value="semester">Add Semester</Radio>
          <Radio value="subject">Add Subject</Radio>
        </Radio.Group>

        {addType === "course" && (
          <Form layout="vertical" form={courseForm} onFinish={handleAdd}>
            <Form.Item
              
              label="Course Name"
              name="courseName"
              rules={[{ required: true, message: "Please enter course   " }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Please enter branch" }]}
            >
              <Input />
            </Form.Item>
            <Button block type="primary" htmlType="submit">
              Add Course
            </Button>
          </Form>
        )}

        {addType === "semester" && (
          <Form layout="vertical" form={semesterForm} onFinish={handleAdd}>
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Select branch" }]}
            >
              <Select>
                {courses.map((c) => (
                  <Option key={c.branch}>{c.branch}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true, message: "Enter semester" }]}
            >
              <Select>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <Option key={s}>{s}</Option>
                ))}
              </Select>
            </Form.Item>
            <Button block type="primary" htmlType="submit">
              Add Semester
            </Button>
          </Form>
        )}

        {addType === "subject" && (
          <Form layout="vertical" form={subjectForm} onFinish={handleAdd}>
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Select branch" }]}
            >
              <Select>
                {courses.map((c) => (
                  <Option key={c.branch}>{c.branch}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true, message: "Select semester" }]}
            >
              <Select>
                {[1, 2, 3, 4, 5, 6, 7,8].map((s) => (
                  <Option key={s}>{s}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Subject Names (one per line)"
              name="subjectNames"
              rules={[{ required: true, message: "Enter at least one subject" }]}
            >
              <Input.TextArea rows={4} />
            </Form.Item>
            <Button block type="primary" htmlType="submit">
              Add Subjects
            </Button>
          </Form>
        )}
      </Modal>

      {/* UPDATE MODAL */}
      <Modal
        open={updateModalOpen}
        footer={null}
        onCancel={() => setUpdateModalOpen(false)}
      >
        <Form layout="vertical" form={updateForm} onFinish={updateSubject}>
          <Form.Item label="Subject Code">
            <Input value={selectedRecord?.subject?.code} disabled />
          </Form.Item>
          <Form.Item
            name="name"
            label="Subject Name"
            rules={[{ required: true, message: "Please enter subject name" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="semester" label="Change Semester">
            <Select>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <Option key={s}>{s}</Option>
              ))}
            </Select>
          </Form.Item>
          <Button block type="primary" htmlType="submit">
            Update Subject
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default CourseSemesterSubjectMaster;
