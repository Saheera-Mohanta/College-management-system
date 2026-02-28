import React, { useState } from "react";
import {
  Card,
  Typography,
  Form,
  Select,
  Upload,
  Button,
  Switch,
  message,
  Row,
  Col,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";

const { Title } = Typography;
const { Option } = Select;

export default function CourseWiseSyllabus() {
  const [form] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]); // <-- manage files here

  // ===== DATA =====
  const branches = [
    { id: "BTech", name: "B.Tech" },
    { id: "Bsc", name: "B.Sc" },
    { id: "MBA", name: "MBA" },
  ];

  const semesters = {
    BTech: ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"],
    Bsc: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
    MBA: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
  };

  const coursesByBranch = {
    BTech: [
      { value: "CSE", label: "Computer Science and Engineering" },
      { value: "AI_DS", label: "Artificial Intelligence and Data Science" },
      { value: "IT", label: "Information Technology" },
      { value: "ECE", label: "Electronics and Communication Engineering" },
      { value: "MECH", label: "Mechanical Engineering" },
      { value: "CE", label: "Civil Engineering" },
      { value: "EC", label: "Electrical Engineering" },
      { value: "CHEM", label: "Chemical Engineering" },
    ],
    Bsc: [
      { value: "CS", label: "B.Sc Computer Science" },
      { value: "IT", label: "B.Sc Information Technology" },
      { value: "MATH", label: "B.Sc Mathematics" },
      { value: "PHY", label: "B.Sc Physics" },
      { value: "CHEM", label: "B.Sc Chemistry" },
      { value: "BOT", label: "B.Sc Botany" },
      { value: "ZOO", label: "B.Sc Zoology" },
      { value: "BIOTECH", label: "B.Sc Biotechnology" },
    ],
    MBA: [
      { value: "HRM", label: "Human Resource Management" },
      { value: "FIN", label: "Finance" },
      { value: "MKT", label: "Marketing" },
      { value: "OM", label: "Operations Management" },
      { value: "BA", label: "Business Analytics" },
      { value: "IT", label: "Information Technology" },
      { value: "SM", label: "Strategic Management" },
      { value: "E", label: "Entrepreneurship" },
    ],
  };

  const selectedBranch = Form.useWatch("branch", form);
  const selectedSemester = Form.useWatch("semester", form);

  // ===== HANDLE SUBMIT =====
  const handleSubmit = (values) => {
    if (fileList.length === 0) {
      message.error("Please upload syllabus file");
      return;
    }

    setUploading(true);

    const existingData =
      JSON.parse(localStorage.getItem("syllabusData")) || [];

    const uploadedFile = fileList[0].originFileObj;
    const fileUrl = URL.createObjectURL(uploadedFile);
    const selectedCourse = coursesByBranch[values.branch]?.find(
      (c) => c.value === values.course
    );

    const courseLabel = selectedCourse ? selectedCourse.label : values.course;

    const newSyllabus = {
      id: Date.now(), // ✅ REQUIRED
      branch: values.branch,
      semester: values.semester,
      course: values.course,
      courseLabel: courseLabel,
      fileName: uploadedFile.name,
      fileUrl,
      publish: values.publish ?? true,
    };


    localStorage.setItem(
      "syllabusData",
      JSON.stringify([...existingData, newSyllabus])
    );

    setUploading(false);
    message.success("Syllabus uploaded successfully");
    form.resetFields();
    setFileList([]);
  };

  return (
    <Card
      title={<Title level={4}>Branch & Course-wise Syllabus Upload</Title>}
      style={{
        width: "100%",
        maxWidth: 800,
        margin: "20px auto",
        borderRadius: 10,
        padding: "0 10px",
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Branch"
              name="branch"
              rules={[{ required: true, message: "Please select branch" }]}
            >
              <Select placeholder="Select Branch">
                {branches.map((b) => (
                  <Option key={b.id} value={b.id}>
                    {b.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Semester"
              name="semester"
              rules={[{ required: true, message: "Please select semester" }]}
            >
              <Select placeholder="Select Semester" disabled={!selectedBranch}>
                {selectedBranch &&
                  semesters[selectedBranch].map((sem) => (
                    <Option key={sem} value={sem}>
                      {sem}
                    </Option>
                  ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Course / Program"
          name="course"
          rules={[{ required: true, message: "Please select course" }]}
        >
          <Select
            placeholder="Select Course"
            disabled={!selectedBranch || !selectedSemester}
          >
            {selectedBranch &&
              coursesByBranch[selectedBranch].map((c) => (
                <Option key={c.value} value={c.value}>
                  {c.label}
                </Option>
              ))}
          </Select>
        </Form.Item>

        {/* ✅ Updated Upload with remove & re-upload */}
        <Form.Item
          label="Upload Syllabus (PDF/DOC)"
          rules={[{ required: true, message: "Please upload syllabus file" }]}
        >
          <Upload
            fileList={fileList}
            beforeUpload={() => false} // prevent auto upload
            onRemove={(file) => {
              setFileList([]); // allow remove
            }}
            onChange={({ fileList }) => setFileList(fileList)}
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>
              {fileList.length ? "Replace File" : "Upload File"}
            </Button>
          </Upload>
        </Form.Item>

        <Form.Item label="Publish" name="publish" valuePropName="checked" initialValue={true}>
          <Switch />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={uploading} style={{ width: "100%" }}>
            Upload Syllabus
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
