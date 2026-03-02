import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";

/* PAGES */
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ResetPassword from "./pages/auth/ResetPassword";

import StudentDashboard from "./pages/dashboard/student/StudentDashboard";
import AdminDashboard from "./pages/dashboard/admin/AdminDashboard";

import SessionManagement from "./pages/administration/SessionManagement";
import Applications from "./pages/administration/Applications";
import DocumentVerification from "./pages/administration/DocumentVerification";
import InterviewSchedule from "./pages/administration/InterviewSchedule";
import MeritListSeatAllocation from "./pages/administration/MeritListSeatAllocation";
import StudentPayment from "./pages/administration/StudentPayment";
import BranchChange from "./pages/administration/BranchChange";
import AdmissionConfirm from "./pages/administration/AdmissionConfirm";
import Notifications from "./pages/administration/Notifications";
import NewApplication from "./pages/students/NewApplication";
import HostelStudentList from "./pages/hostel/HostelStudentList"
import HostelRoomManagement from "./pages/hostel/HostelRoomManagement";
import RoomAllotmentManagement from "./pages/hostel/RoomAllotmentManagement";
import AttendanceRecords from "./pages/attendancemanagement/AttendanceRecords";
import StudentPaymentPage from "./pages/hostel/StudentPaymentPage";
import MessManagement from "./pages/hostel/MessManagement";
import BillingRefundManagement from "./pages/hostel/BillingRefundManagement";
import OverduePaymentNotification from "./pages/hostel/OverduePaymentNotification";
import Registration from "./pages/pre-examination/RegistrationFormApproval";
import ExamFormApproval from "./pages/pre-examination/ExamFormApproval";
import AddSubject from "./pages/course/AddSubject";
import AdminExamPayments from "./pages/pre-examination/AdminExamPayments";
import ExamTimeTable from "./pages/pre-examination/ExamTimeTable";
import CreateQuestionPaper from "./pages/pre-examination/CreateQuestionPaper";
import QuestionPaperDashboard from "./pages/pre-examination/QuestionPaperDashboard";
import BarcodeScriptMapping from "./pages/pre-examination/BarcodeScriptMapping";
import CentreQuestionPaperRequirement from "./pages/pre-examination/CentreQuestionPaperRequirement";
import SeatingDashboard from "./pages/pre-examination/SeatingDashboard";  
import CentreAllocation from "./pages/pre-examination/CentreAllocation";
import SeatingArrangement from "./pages/pre-examination/SeatingArrangement";
import SeatingPreview from "./pages/pre-examination/SeatingPreview";
import IDCardApplication from "./pages/idenrollmentmanagement/IDCardApplication";
import IDCardVerification from "./pages/idenrollmentmanagement/IDCardVerification";
import ApplicationStatus from "./pages/students/ApplicationStatus";
import BranchAllotment from "./pages/students/BranchAllotment";
import Notification from "./pages/students/Notifications";

import CourseWiseSyllabus from "./pages/syllabusmanagement/CourseWiseSyllabus";
import SyllabusDownload from "./pages/syllabusmanagement/SyllabusDownload";
import ViewUpdateSyllabus from "./pages/syllabusmanagement/ViewUpdateSyllabus";
import FeeReconciliationDashboard from "./pages/pre-examination/FeeReconciliationDashboard";
import ExamFeeCollection from "./pages/pre-examination/ExamFeeCollection";
import BankReconciliation from "./pages/pre-examination/BankReconciliation";
import ReportsDashboard from "./pages/pre-examination/ReportsDashboard";
import RegistrationReports from "./pages/pre-examination/RegistrationReports";
import CentreReports from "./pages/pre-examination/CentreReports";
import AnswerScriptReceipt from "./pages/postexamination/AnswerScriptReceipt";
import StudentAttendance from "./pages/attendancemanagement/StudentAttendance";
import FacultyAttendance from "./pages/attendancemanagement/FacultyAttendance";
import AttendanceReport from "./pages/attendancemanagement/AttendanceReport";
import Timetable from "./pages/attendancemanagement/Timetable";
import TeacherDashboard from "./pages/dashboard/teacher/TeacherDashboard";
import ScriptCoding from "./pages/postexamination/ScriptCoding";
import PostExamDashboard from "./pages/postexamination/PostExamDashboard";
import BarcodeLabel from "./pages/postexamination/BarcodeLabel";
import PacketPreparation from "./pages/postexamination/PacketPreparation";
import StudentScriptMapping from "./pages/postexamination/StudentScriptMapping";
import ResultProcessing from "./pages/resultprocessing/ResultProcessing";
import TRSheet from "./pages/resultprocessing/TRSheet";
import MarkSheet from "./pages/resultprocessing/MarkSheet";
import ViewPackets from "./pages/postexamination/ViewPackets";
import OfflineEvaluation from "./pages/postexamination/OfflineEvaluation";
import MarksEntryVerification from "./pages/postexamination/MarksEntryVerification";
import RevaluationApply from "./pages/revaluation/RevaluationApply";
import RevaluationStatus from "./pages/revaluation/RevaluationStatus";
import AdminRevaluation from "./pages/revaluation/AdminRevaluation";


/* LAYOUT & ROUTES */
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import ExamForm from "./pages/pre-examination/ExamForm"; 







function App() {
  /* ================= THEME STATE (GLOBAL) ================= */
  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "dark"
  );

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}
        <Route path="/" element={<Home theme={theme} setTheme={setTheme} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />


        {/* ================= DASHBOARD LAYOUT ================= */}
      
          <Route element={<ProtectedRoute allowedRoles={["admin", "student", "teacher"]} />}>
              <Route element={<AppLayout theme={theme} setTheme={setTheme} />}>

          {/* STUDENT */}
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/student/new-application" element={<NewApplication />} />
          <Route path="/student/studentpayment" element={<StudentPayment />} />
          <Route path="/student/hostel-payment" element={<StudentPaymentPage />} />
          <Route path="/attendance/records" element={<AttendanceRecords />} />
          <Route path="/student/examform" element={<ExamForm />} />
          <Route path="/student/enrollment" element={<IDCardApplication />} />
          <Route path="/student/applicationstatus" element={<ApplicationStatus />} />
          <Route path="/student/branchAllotment" element={<BranchAllotment />} />
          <Route path="/student/notification" element={<Notification />} />
          <Route path="/student/syllabusdownload" element={<SyllabusDownload />} />
          <Route path="/student/revaluation-apply" element={<RevaluationApply />} />
          <Route path="/student/revaluation-status" element={<RevaluationStatus />}/>

          {/* ADMIN */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/sessionmanagement" element={<SessionManagement />} />
          <Route path="/admin/applications" element={<Applications />} />
          <Route path="/admin/documentverification" element={<DocumentVerification />} />
          <Route path="/admin/interviewschedule" element={<InterviewSchedule />} />
          <Route path="/admin/MeritListSeatAllocation" element={<MeritListSeatAllocation />} />
          <Route path="/admin/branchchange" element={<BranchChange />} />
          <Route path="/admin/admissionconfirm" element={<AdmissionConfirm />} />
          <Route path="/admin/notifications" element={<Notifications />} />
          <Route path="/admin/hostel-student-list" element={<HostelStudentList />} />
          <Route path="/admin/hostel-management" element={<HostelRoomManagement />} />
          <Route path="/admin/room-allotment" element={<RoomAllotmentManagement />} />
          <Route path="/student/mess-management" element={<MessManagement />} />
          <Route path="/student/billing-refund" element={<BillingRefundManagement />} />
          <Route path="/student/duepayment" element={<OverduePaymentNotification />} />
          <Route path="/admin/studentreg" element={<Registration />} />
          <Route path="/admin/examformapproval" element={<ExamFormApproval />} />
          <Route path="/admin/addsubject" element={<AddSubject />} />
          <Route path="/admin/exampayments" element={<AdminExamPayments />} />
          <Route path="/admin/examtimetable" element={<ExamTimeTable />} />
          <Route path="/admin/question-paper" element={<QuestionPaperDashboard />} />
          <Route path="/admin/questioncreate" element={<CreateQuestionPaper />} />
          <Route path="/admin/question-paper-barcode" element={<BarcodeScriptMapping />} />
          <Route path="/admin/CentreQuestionPaper" element={<CentreQuestionPaperRequirement />} />
          <Route path="/admin/seatingdashboard" element={<SeatingDashboard />} />
          <Route path="/admin/centerallocation" element={<CentreAllocation />} />
          <Route path="/admin/seatingarrangement" element={<SeatingArrangement />} />
          <Route path="/admin/seatingpreview" element={<SeatingPreview />} />
          <Route path="/admin/id-card-verification" element={<IDCardVerification />} />

          <Route path="/admin/coursewisesyllabus" element={<CourseWiseSyllabus />} />
          <Route path="/admin/viewupdatesyllabus" element={<ViewUpdateSyllabus />} />
          <Route path="/admin/feereconciliation" element={<FeeReconciliationDashboard />} />
          <Route path="/admin/examfeecollection" element={<ExamFeeCollection />} />
          <Route path="/admin/bankreconciliation" element={<BankReconciliation />} />
          <Route path="/admin/reportsdashboard" element={<ReportsDashboard />} />
          <Route path="/admin/RegistrationReports" element={<RegistrationReports />} />
          <Route path="/admin/CentreReports" element={<CentreReports />} />
          <Route path="/admin/answerscriptreceipt" element={<AnswerScriptReceipt />} />
          <Route path="/admin/admin-revaluation" element={<AdminRevaluation />} />
          


          {/* teacher */}
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/scriptcoding" element={<ScriptCoding />} />
          <Route path="/teacher/postexamdashboard" element={<PostExamDashboard />} />
          <Route path="/teacher/studentscriptmapping" element={<StudentScriptMapping />} />
          <Route path="/teacher/barcodelabel" element={<BarcodeLabel />} />
          <Route path="/teacher/packetpreparation" element={<PacketPreparation />} />
          <Route path="/teacher/result-processing" element={<ResultProcessing />}/>
          <Route path="/teacher/tr-sheet" element={<TRSheet />} />
          <Route path="/teacher/marksheet" element={<MarkSheet />} />

          <Route path="/teacher/view-packets" element={<ViewPackets />}/>
          <Route path="/teacher/offline-evaluation" element={<OfflineEvaluation />}/>
          <Route path="/teacher/marksentryverification" element={<MarksEntryVerification />}/>
          
          










          <Route path="/teacher/studentattendance" element={<StudentAttendance />} />
          <Route path="/teacher/facultyattendance" element={<FacultyAttendance />} />
          <Route path="/teacher/attendance/report" element={<AttendanceReport />} />
          <Route path="/teacher/timetable" element={<Timetable />} />


        </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;