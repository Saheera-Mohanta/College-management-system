import React, { useEffect, useState } from "react";
import {
  Card,
  Typography,
  Radio,
  Table,
  Tag,
  Button,
  message,
  Modal,
  Form,
  Input,
  Upload,
  Checkbox,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import "./StudentPayment.css";

const { Title } = Typography;

const PAYMENT_PLAN = {
  MONTHLY: "MONTHLY",
  SIX_MONTHS: "SIX_MONTHS",
};

const STATUS = {
  PAID: "PAID",
  PENDING: "PENDING",
};

const StudentInstallmentPaymentPage = () => {
  const [student, setStudent] = useState(null);
  const [plan, setPlan] = useState(PAYMENT_PLAN.MONTHLY);
  const [schedule, setSchedule] = useState([]);
  const [open, setOpen] = useState(false);
  const [payingIndex, setPayingIndex] = useState(null);
  const [form] = Form.useForm();

  // ================= LOAD STUDENT =================
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const found = applications.find((a) => a.email === currentUser?.email);
    setStudent(found || null);
  }, []);

  // ================= GENERATE SCHEDULE =================
  useEffect(() => {
    if (!student) return;

    const hostelPerMonth = Math.ceil(Number(student.hostelFee || 0) / 12);
    const messPerMonth = Math.ceil(Number(student.messFee || 0) / 12);
    const paidData = student.installments || [];

    const startDate = student.allocationDate
      ? dayjs(student.allocationDate, "DD/MM/YYYY")
      : dayjs();

    const list = Array.from({ length: 12 }).map((_, i) => {
      const monthDate = startDate.add(i, "month");
      const paid = paidData.find((p) => p.index === i);

      return {
        key: i,
        index: i,
        month: monthDate.format("MMM YYYY"),
        semester: student.semester || "-",
        hostelAmount: hostelPerMonth,
        messAmount: messPerMonth,
        totalAmount: hostelPerMonth + messPerMonth,
        status: paid ? STATUS.PAID : STATUS.PENDING,
        transactionId: paid?.transactionId,
        disabled: monthDate.isBefore(startDate, "month"),
      };
    });

    setSchedule(list);
  }, [student]);

  if (!student) return null;

  // ================= NEXT PAYABLE =================
  const nextPendingIndex = schedule.findIndex(
    (s) => s.status === STATUS.PENDING && !s.disabled
  );

  // ================= PAY AMOUNT =================
  let payAmount = 0;
  if (nextPendingIndex !== -1) {
    if (plan === PAYMENT_PLAN.SIX_MONTHS) {
      payAmount = schedule
        .slice(nextPendingIndex, nextPendingIndex + 6)
        .reduce((sum, r) => sum + r.totalAmount, 0);
    } else {
      payAmount = schedule[nextPendingIndex].totalAmount;
    }
  }

  // ================= PAYMENT =================
  const submitPayment = (values) => {
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const monthsToPay = plan === PAYMENT_PLAN.SIX_MONTHS ? 6 : 1;

    const newInstallments = Array.from({ length: monthsToPay }).map((_, i) => ({
      index: payingIndex + i,
      transactionId: values.transactionId,
      paidAt: new Date().toLocaleString(),
    }));

    const updated = applications.map((a) =>
      a.email === student.email
        ? {
            ...a,
            installments: [...(a.installments || []), ...newInstallments],
          }
        : a
    );

    localStorage.setItem("applications", JSON.stringify(updated));
    setStudent(updated.find((a) => a.email === student.email));
    message.success("Payment successful");
    setOpen(false);
    form.resetFields();
  };

  // ================= TABLE =================
  const columns = [
    {
      title: "Paid",
      render: (_, r) => <Checkbox checked={r.status === STATUS.PAID} disabled />,
    },
    { title: "Month", dataIndex: "month" },
    { title: "Semester", dataIndex: "semester" },
    { title: "Hostel Fee", render: (_, r) => `₹${r.hostelAmount}` },
    { title: "Mess Fee", render: (_, r) => `₹${r.messAmount}` },
    { title: "Total", render: (_, r) => `₹${r.totalAmount}` },
    {
      title: "Status",
      render: (_, r) =>
        r.status === STATUS.PAID ? (
          <Tag color="green">PAID</Tag>
        ) : r.disabled ? (
          <Tag>DISABLED</Tag>
        ) : (
          <Tag color="red">PENDING</Tag>
        ),
    },
  ];

  // ================= ROW HIGHLIGHT =================
  const rowClassName = (record) => {
    if (record.status === STATUS.PAID) return "table-success";
    if (record.disabled) return "table-secondary";

    if (
      plan === PAYMENT_PLAN.SIX_MONTHS &&
      record.index >= nextPendingIndex &&
      record.index < nextPendingIndex + 6
    ) {
      return "table-info fw-bold";
    }

    return "";
  };

  return (
    <div className="container my-4">
      <Card className="shadow-lg rounded-4 p-3">
        <Title level={3} className="text-center mb-4">
          Student Installment Payment
        </Title>

        {/* STUDENT INFO */}
        <div className="row mb-3">
          <div className="col-md-4"><b>Name:</b> {student.fullName}</div>
          <div className="col-md-4"><b>Hostel:</b> {student.hostelName}</div>
          <div className="col-md-4"><b>Room:</b> {student.roomNo}</div>
          <div className="col-md-4"><b>Semester:</b> {student.semester}</div>
          <div className="col-md-4"><b>From:</b> {student.allocationDate}</div>
          <div className="col-md-4">
            <b>Total Fee:</b> ₹{Number(student.hostelFee) + Number(student.messFee)}
          </div>
        </div>

        {/* PLAN */}
        <Radio.Group
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          className="mb-3"
        >
          <Radio value={PAYMENT_PLAN.MONTHLY}>Monthly</Radio>
          <Radio value={PAYMENT_PLAN.SIX_MONTHS}>6 Months</Radio>
        </Radio.Group>

        <Table
          columns={columns}
          dataSource={schedule}
          pagination={false}
          bordered
          rowClassName={rowClassName}
        />

        {nextPendingIndex !== -1 && (
          <Button
            type="primary"
            size="large"
            block
            className="mt-3"
            onClick={() => {
              setPayingIndex(nextPendingIndex);
              setOpen(true);
            }}
          >
            {plan === PAYMENT_PLAN.SIX_MONTHS
              ? `Pay 6 Months – ₹${payAmount}`
              : `Pay ${schedule[nextPendingIndex].month} – ₹${payAmount}`}
          </Button>
        )}

        {/* MODAL */}
        <Modal open={open} footer={null} onCancel={() => setOpen(false)}>
          <Form layout="vertical" form={form} onFinish={submitPayment}>
            <Form.Item label="Transaction ID" name="transactionId" required>
              <Input />
            </Form.Item>
            <Form.Item label="Screenshot" name="screenshot" required>
              <Upload beforeUpload={() => false}>
                <Button icon={<UploadOutlined />}>Upload</Button>
              </Upload>
            </Form.Item>
            <Button type="primary" htmlType="submit" block>
              Confirm Payment
            </Button>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default StudentInstallmentPaymentPage;