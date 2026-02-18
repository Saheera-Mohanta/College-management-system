import React, { useState } from "react";
import {
  Card,
  Form,
  Select,
  Input,
  Button,
  Table,
  Row,
  Col,
  Divider,
  message,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

const { Option } = Select;

const ExamTimetable = () => {
  const courses = JSON.parse(localStorage.getItem("courses")) || [];
  const [form] = Form.useForm();

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(null);

  const [tableData, setTableData] = useState(
    JSON.parse(localStorage.getItem("timetable")) || []
  );

  /* ---------------- Course Change ---------------- */
  const handleCourseChange = (value) => {
    const course = courses.find((c) => c.courseName === value);
    setSelectedCourse(course);
    setSelectedSemester(null);
    form.setFieldsValue({
      semester: undefined,
      examSubjects: [],
    });
  };

  /* ---------------- Semester Change ---------------- */
  const handleSemesterChange = (value) => {
    setSelectedSemester(value);
    form.setFieldsValue({ examSubjects: [] });
  };

  /* ---------------- Submit ---------------- */
  const onFinish = (values) => {
    const newRows = values.examSubjects.map((item) => {
      const subject =
        selectedCourse.semesters[selectedSemester].find(
          (s) => s.code === item.subjectCode
        );

      return {
        course: selectedCourse.courseName,
        branch: selectedCourse.branch,
        semester: selectedSemester,
        subjectName: subject.name,
        paperCode: subject.code,
        examDate: item.examDate,
        examTime: item.examTime,
        examCenter: values.examCenter,
      };
    });

    const updated = [...tableData, ...newRows];
    setTableData(updated);
    localStorage.setItem("timetable", JSON.stringify(updated));

    message.success("Exam timetable saved successfully");
    form.resetFields();
    setSelectedCourse(null);
    setSelectedSemester(null);
  };

  /* ---------------- Table ---------------- */
  const columns = [
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branch" },
    { title: "Semester", dataIndex: "semester" },
    { title: "Subject", dataIndex: "subjectName" },
    { title: "Paper Code", dataIndex: "paperCode" },
    { title: "Exam Date", dataIndex: "examDate" },
    { title: "Exam Time", dataIndex: "examTime" },
  ];

  /* ---------------- UI ---------------- */
  return (
    <Card
      title="📅 Exam Time-Table Management"
      bordered={false}
      style={{ maxWidth: 1100, margin: "auto" }}
    >
      <Form layout="vertical" form={form} onFinish={onFinish}>
        {/* Course & Semester */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Course"
              name="course"
              rules={[{ required: true }]}
            >
              <Select
                placeholder="Select Course"
                onChange={handleCourseChange}
              >
                {courses.map((c, i) => (
                  <Option key={i} value={c.courseName}>
                    {c.courseName} - {c.branch}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true }]}
            >
              <Select
                placeholder="Select Semester"
                disabled={!selectedCourse}
                onChange={handleSemesterChange}
              >
                {selectedCourse &&
                  Object.keys(selectedCourse.semesters).map(
                    (sem) => (
                      <Option key={sem} value={sem}>
                        Semester {sem}
                      </Option>
                    )
                  )}
              </Select>
            </Form.Item>
          </Col>
           <Form.Item
  label="Exam Center"
  name="examCenter"
  rules={[{ required: true, message: "Please enter exam center" }]}
>
  <Input placeholder="Enter Exam Center for all subjects" />
</Form.Item>

        </Row>

        <Divider orientation="left">
          Exam Subjects & Schedule
        </Divider>

        {/* Dynamic Subjects */}
        <Form.List name="examSubjects">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }) => (
                <Card
                  key={key}
                  size="small"
                  style={{
                    marginBottom: 16,
                    background: "#fafafa",
                  }}
                >
                  <Row gutter={16}>
                    <Col span={8}>
                      <Form.Item
                        label="Subject"
                        name={[name, "subjectCode"]}
                        rules={[{ required: true }]}
                      >
                        <Select
                          placeholder="Select Subject"
                          disabled={!selectedSemester}
                        >
                          {selectedSemester &&
                            selectedCourse.semesters[
                              selectedSemester
                            ].map((sub) => (
                              <Option
                                key={sub.code}
                                value={sub.code}
                              >
                                {sub.code} - {sub.name}
                              </Option>
                            ))}
                        </Select>
                      </Form.Item>
                    </Col>

                    <Col span={6}>
                      <Form.Item
                        label="Exam Date"
                        name={[name, "examDate"]}
                        rules={[{ required: true }]}
                      >
                        <Input type="date" />
                      </Form.Item>
                    </Col>

                    <Col span={6}>
                      <Form.Item
                        label="Exam Time"
                        name={[name, "examTime"]}
                        rules={[{ required: true }]}
                      >
                        <Input placeholder="10:00 AM – 1:00 PM" />
                      </Form.Item>
                    </Col>

                    <Col span={4}>
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        style={{ marginTop: 30 }}
                        onClick={() => remove(name)}
                      >
                        Remove
                      </Button>
                    </Col>
                  </Row>
                </Card>
              ))}

              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add()}
                block
              >
                Add Another Subject
              </Button>
            </>
          )}
        </Form.List>

        <Divider />

        <Button type="primary" htmlType="submit" block>
          Save Exam Time-Table
        </Button>
      </Form>

      {/* Table */}
      <Divider orientation="left">
        Scheduled Exams
      </Divider>

      <Table
        columns={columns}
        dataSource={tableData}
        rowKey={(r, i) => i}
          scroll={{ x: 900 }}
      />
    </Card>
  );
};

export default ExamTimetable;
