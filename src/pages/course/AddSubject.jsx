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
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";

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
  const [courseValue, setCourseValue] = useState();
  const [branchValue, setBranchValue] = useState();
  const [selectedCourse] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState({});
  const [selectedSemester, setSelectedSemester] = useState({});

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
          Object.entries(c.semesters).filter(
            ([sem]) => sem === String(v.semester),
          ),
        ),
      }));
    }
    setFilteredCourses(data);
  };

  /* ===== ADD HANDLERS ===== */
  const handleAdd = (v) => {
    if (addType === "course") {
      if (courses.find((c) => c.branch === v.branch))
        return message.error("Branch exists");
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

      const addList = [
        ...(v.subjectNames
          ?.split("\n")
          .map((s) => ({ name: s.trim(), type: "General" })) || []),
        ...(v.coreSubjects
          ?.split("\n")
          .map((s) => ({ name: s.trim(), type: "Core" })) || []),
        ...(v.electiveSubjects
          ?.split("\n")
          .map((s) => ({ name: s.trim(), type: "Elective" })) || []),
        ...(v.practicalSubjects
          ?.split("\n")
          .map((s) => ({ name: s.trim(), type: "Practical" })) || []),
      ];

      addList
        .filter((s) => s.name)
        .forEach((sub) =>
          list.push({
            code: generateSubjectCode(v.branch, v.semester, list),
            name: sub.name,
            subjectType: sub.type, // ✅ Add type
          }),
        );

      saveData(updated);
      subjectForm.resetFields();
      message.success("Subjects added successfully!");
    }
  };

  /* ===== DELETE SUBJECT ===== */
  const deleteSubject = ({ courseName, branch, semester }) => {
    let updated = [...courses];

    // 1️⃣ Find course
    const courseIndex = updated.findIndex(
      (c) => c.courseName === courseName && c.branch === branch,
    );

    if (courseIndex === -1) return;

    // 2️⃣ Delete semester
    const course = updated[courseIndex];
    delete course.semesters[semester];

    // 3️⃣ If no semesters left → remove branch
    if (Object.keys(course.semesters).length === 0) {
      updated.splice(courseIndex, 1);
    }

    // 4️⃣ If no branches left for course → remove course rows
    const remainingSameCourse = updated.filter(
      (c) => c.courseName === courseName,
    );

    if (remainingSameCourse.length === 0) {
      updated = updated.filter((c) => c.courseName !== courseName);
    }

    saveData(updated);
    message.success("Row deleted successfully");
  };

  /* ===== UPDATE SUBJECT ===== */
  const updateSubject = (v) => {
    const updated = [...courses];

    // old branch & semester
    const oldCourse = updated.find((c) => c.branch === selectedRecord.branch);

    oldCourse.semesters[selectedRecord.semester] = oldCourse.semesters[
      selectedRecord.semester
    ].filter((s) => s.code !== selectedRecord.subject.code);

    // new branch & semester
    const newCourse = updated.find((c) => c.branch === v.branch);
    if (!newCourse.semesters[v.semester]) {
      newCourse.semesters[v.semester] = [];
    }

    // const newList = newCourse.semesters[v.semester];

    newCourse.semesters[v.semester].push({
      code: v.code,
      name: v.name,
      subjectType: selectedRecord.subject.subjectType,
    });

    saveData(updated);
    setUpdateModalOpen(false);
    message.success("Subject updated successfully");
  };

  /* ===== TABLE DATA ===== */
  const tableData = filteredCourses.reduce((acc, c) => {
    let row = acc.find((r) => r.course === c.courseName);

    if (!row) {
      row = {
        key: c.courseName,
        course: c.courseName,
        branches: {},
      };
      acc.push(row);
    }

    row.branches[c.branch] = c.semesters;
    return acc;
  }, []);

  /* ===== TABLE COLUMNS ===== */
  const columns = [
    { title: "Course", dataIndex: "course" },
    {
      title: "Branch",
      render: (_, r) => {
        const branches = Object.keys(r.branches);
        const branch = selectedBranch[r.key] || branches[0];

        return (
          <Select
            value={branch}
            style={{ width: 130 }}
            onChange={(v) => setSelectedBranch((p) => ({ ...p, [r.key]: v }))}
          >
            {branches.map((b) => (
              <Option key={b} value={b}>
                {b}
              </Option>
            ))}
          </Select>
        );
      },
    },

    {
      title: "Semester",
      render: (_, r) => {
        const branch = selectedBranch[r.key] || Object.keys(r.branches)[0];
        const semesters = Object.keys(r.branches[branch] || {});
        const sem = selectedSemester[r.key] || semesters[0];

        return (
          <Select
            value={sem}
            style={{ width: 120 }}
            onChange={(v) => setSelectedSemester((p) => ({ ...p, [r.key]: v }))}
          >
            {semesters.map((s) => (
              <Option key={s} value={s}>
                {s}
              </Option>
            ))}
          </Select>
        );
      },
    },

    {
      title: "Subjects",
      render: (_, r) => {
        const branch = selectedBranch[r.key] || Object.keys(r.branches)[0];
        const semester =
          selectedSemester[r.key] || Object.keys(r.branches[branch] || {})[0];

        const subjects = r.branches?.[branch]?.[semester] || [];

        if (!subjects.length) return "No subjects";

        const coreSubjects = subjects.filter((s) => s.subjectType === "Core");
        const electiveSubjects = subjects.filter(
          (s) => s.subjectType === "Elective",
        );
        const practicalSubjects = subjects.filter(
          (s) => s.subjectType === "Practical",
        );
        const generalSubjects = subjects.filter(
          (s) => s.subjectType === "General",
        );

        return (
          <Select
            className="w-100"
            value={selectedSubjects[r.key] || subjects[0].code}
            onChange={(v) => setSelectedSubjects((p) => ({ ...p, [r.key]: v }))}
          >
            {coreSubjects.length > 0 && (
              <Select.OptGroup label="Core Subjects">
                {coreSubjects.map((s) => (
                  <Option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </Option>
                ))}
              </Select.OptGroup>
            )}

            {electiveSubjects.length > 0 && (
              <Select.OptGroup label="Elective Subjects">
                {electiveSubjects.map((s) => (
                  <Option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </Option>
                ))}
              </Select.OptGroup>
            )}

            {practicalSubjects.length > 0 && (
              <Select.OptGroup label="Practical Subjects">
                {practicalSubjects.map((s) => (
                  <Option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </Option>
                ))}
              </Select.OptGroup>
            )}

            {generalSubjects.length > 0 && (
              <Select.OptGroup label="General Subjects">
                {generalSubjects.map((s) => (
                  <Option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </Option>
                ))}
              </Select.OptGroup>
            )}
          </Select>
        );
      },
    },

    {
      title: "Action",
      render: (_, r) => {
        const branch = selectedBranch[r.key] || Object.keys(r.branches)[0];
        const semester =
          selectedSemester[r.key] || Object.keys(r.branches[branch])[0];
        const subjects = r.branches[branch][semester] || [];
        const subject =
          subjects.find((s) => s.code === selectedSubjects[r.key]) ||
          subjects[0];

        if (!subject) return null;

        return (
          <>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedRecord({
                  courseName: r.course,
                  branch,
                  semester,
                  subject,
                });

                updateForm.setFieldsValue({
                  name: subject.name,
                  semester,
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
                  courseName: r.course,
                  branch,
                  semester,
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
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddModalOpen(true)}
            >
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
            {/* COURSE */}
            <Form.Item
              label="Course"
              name="courseName"
              rules={[{ required: true, message: "Select course" }]}
            >
              <Select
                placeholder="Select Course"
                onChange={(value) => {
                  setCourseValue(value);
                  setBranchValue(undefined);
                  subjectForm.setFieldsValue({
                    branch: undefined,
                    semester: undefined,
                  });
                }}
              >
                {[...new Set(courses.map((c) => c.courseName))].map(
                  (course) => (
                    <Option key={course} value={course}>
                      {course}
                    </Option>
                  ),
                )}
              </Select>
            </Form.Item>

            {/* BRANCH */}
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Select branch" }]}
            >
              <Select
                placeholder="Select Branch"
                disabled={!courseValue}
                onChange={(value) => {
                  setBranchValue(value);
                  subjectForm.setFieldsValue({ semester: undefined });
                }}
              >
                {courses
                  .filter((c) => c.courseName === courseValue)
                  .map((c) => (
                    <Option key={c.branch} value={c.branch}>
                      {c.branch}
                    </Option>
                  ))}
              </Select>
            </Form.Item>

            {/* SEMESTER */}
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true, message: "Select semester" }]}
            >
              <Select placeholder="Select Semester" disabled={!branchValue}>
                {Object.keys(
                  courses.find((c) => c.branch === branchValue)?.semesters ||
                    {},
                ).map((sem) => (
                  <Option key={sem} value={sem}>
                    {sem}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            {/* BRANCH */}
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Select branch" }]}
            >
              <Select
                placeholder="Select Branch"
                disabled={!selectedCourse}
                onChange={(value) => {
                  setSelectedBranch(value);
                  subjectForm.setFieldsValue({ semester: undefined });
                }}
              >
                {courses
                  .filter((c) => c.courseName === selectedCourse)
                  .map((c) => (
                    <Option key={c.branch} value={c.branch}>
                      {c.branch}
                    </Option>
                  ))}
              </Select>
            </Form.Item>

            {/* SEMESTER */}
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true, message: "Select semester" }]}
            >
              <Select placeholder="Select Semester" disabled={!selectedBranch}>
                {Object.keys(
                  courses.find((c) => c.branch === selectedBranch)?.semesters ||
                    {},
                ).map((sem) => (
                  <Option key={sem} value={sem}>
                    {sem}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item label="Core Subjects (one per line)" name="coreSubjects">
              <Input.TextArea
                rows={2}
                placeholder="Enter core subjects, one per line"
              />
            </Form.Item>

            <Form.Item
              label="Elective Subjects (one per line)"
              name="electiveSubjects"
            >
              <Input.TextArea
                rows={2}
                placeholder="Enter elective subjects, one per line"
              />
            </Form.Item>

            <Form.Item
              label="Practical Subjects (one per line)"
              name="practicalSubjects"
            >
              <Input.TextArea
                rows={2}
                placeholder="Enter practical subjects, one per line"
              />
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
        <Form
          layout="vertical"
          form={updateForm}
          onFinish={updateSubject}
          initialValues={{
            courseName: selectedRecord?.courseName,
            branch: selectedRecord?.branch,
            semester: selectedRecord?.semester,
            name: selectedRecord?.subject?.name,
          }}
        >
          {/* COURSE */}
          <Form.Item
            label="Course"
            name="courseName"
            rules={[{ required: true }]}
          >
            <Select mode="combobox" placeholder="Select or type course">
              {[...new Set(courses.map((c) => c.courseName))].map((course) => (
                <Option key={course} value={course}>
                  {course}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* BRANCH */}
          <Form.Item label="Branch" name="branch" rules={[{ required: true }]}>
            <Select mode="combobox" placeholder="Select or type branch">
              {courses
                .filter(
                  (c) =>
                    c.courseName === updateForm.getFieldValue("courseName"),
                )
                .map((c) => (
                  <Option key={c.branch} value={c.branch}>
                    {c.branch}
                  </Option>
                ))}
            </Select>
          </Form.Item>

          {/* SEMESTER */}
          <Form.Item
            label="Semester"
            name="semester"
            rules={[{ required: true }]}
          >
            <Select mode="combobox" placeholder="Select or type semester">
              {Object.keys(
                courses.find(
                  (c) => c.branch === updateForm.getFieldValue("branch"),
                )?.semesters || {},
              ).map((sem) => (
                <Option key={sem} value={sem}>
                  {sem}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* SUBJECT CODE */}
          <Form.Item
            name="code"
            label="Subject Code"
            rules={[{ required: true, message: "Enter subject code" }]}
          >
            <Input placeholder="Enter or edit subject code" />
          </Form.Item>

          {/* SUBJECT NAME */}
          <Form.Item
            name="name"
            label="Subject Name"
            rules={[{ required: true }]}
          >
            <Input />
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
