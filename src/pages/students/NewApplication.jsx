import React, { useState, useEffect } from "react";
import "./NewApplication.css";

const QualificationBlock = ({
  title,
  school,
  board,
  year,
  percentage,
  formData,
  handleChange,
}) => {
  return (
    <div
      className="mb-4 p-4 rounded shadow-sm"
      style={{ backgroundColor: "#112636" }}
    >
      <h6 className="text-primary mb-3 fw-bold">{title}</h6>

      <div className="row g-3">
        <div className="col-md-6">
          <input
            className="form-control"
            name={school}
            value={formData[school] || ""}
            placeholder="School / College"
            onChange={handleChange}
          />
        </div>

        <div className="col-md-6">
          <input
            className="form-control"
            name={board}
            value={formData[board] || ""}
            placeholder="Board / University"
            onChange={handleChange}
          />
        </div>

        <div className="col-md-6">
          <select
            name={year}
            value={formData[year]}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">Select Year</option>
            {Array.from({ length: 40 }, (_, i) => {
              const currentYear = new Date().getFullYear();
              const yearValue = currentYear - i;
              return (
                <option key={yearValue} value={yearValue}>
                  {yearValue}
                </option>
              );
            })}
          </select>
        </div>

        <div className="col-md-6">
          <input
            type="number"
            className="form-control"
            name={percentage}
            value={formData[percentage] || ""}
            placeholder="Percentage"
            onChange={handleChange}
          />
        </div>
      </div>
    </div>
  );
};

export default function NewApplication({ isLoggedIn = false }) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [appId, setAppId] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: "",
    fatherName: "",
    motherName: "",
    gender: "",
    dob: "",
    nationality: "Indian",
    religion: "",
    category: "",
    aadhaar: "",
    bloodGroup: "",
    physicallyHandicapped: "No",
    // Step 2: Contact
    mobile: "",
    altMobile: "",
    email: "",
    permHouse: "",
    permPost: "",
    permPS: "",
    permDistrict: "",
    permState: "",
    permPin: "",
    corrSame: true,
    corrHouse: "",
    corrPost: "",
    corrPS: "",
    corrDistrict: "",
    corrState: "",
    corrPin: "",
    copyAddress: false,
    // Step 3: Academic
    lastQualification: "",

    // 10th
    matricSchool: "",
    matricBoard: "",
    matricPassingYear: "",
    matricPercentage: "",

    // 12th
    interSchool: "",
    interBoard: "",
    interPassingYear: "",
    interPercentage: "",

    // Graduation
    gradCollege: "",
    gradUniversity: "",
    gradPassingYear: "",
    gradPercentage: "",

    // Post Graduation
    pgCollege: "",
    pgUniversity: "",
    pgPassingYear: "",
    pgPercentage: "",

    // Step 4: Course
    sessionStart: "", // new
    sessionEnd: "", // new
    course: "",
    branch: "",
    admissionMode: "",
    reservation: "",
    hostel: "No",
    transport: "No",
    // Step 5: Documents
    // Step 5: Documents
    photo: null,
    signature: null,
    aadhaarFile: null,
    markSheet10: null,
    markSheet12: null,
    markSheetGrad: null,
    markSheetPG: null,

    // Step 6: Declaration
    studentDeclaration: false,
    parentDeclaration: false,
    place: "",
    date: "",
  });

  const [coursesData, setCoursesData] = useState([]);
  const [courseList, setCourseList] = useState([]);
  const [branchList, setBranchList] = useState([]);

  useEffect(() => {
    if (formData.course) {
      // find the selected course object
      const selectedCourse = coursesData.find(
        (c) => c.courseName === formData.course,
      );

      if (selectedCourse) {
        setBranchList([selectedCourse.branch]);
      } else {
        setBranchList([]);
        setFormData((prev) => ({ ...prev, branch: "" }));
      }
    } else {
      setBranchList([]);
      setFormData((prev) => ({ ...prev, branch: "" }));
    }
  }, [formData.course, coursesData]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("courses")) || [];

    // ✅ yahin use ho raha hai setter
    setCoursesData(data);

    // ✅ unique course names
    const uniqueCourses = [...new Set(data.map((c) => c.courseName))];
    setCourseList(uniqueCourses);
  }, []);

  useEffect(() => {
    const sessions = JSON.parse(localStorage.getItem("sessions")) || [];

    // 🔹 active / current session find karo
    const currentSession = sessions.find((s) => s.admissionOpen === false);

    if (currentSession) {

      // ✅ formData me bhi save karo
      setFormData((prev) => ({
        ...prev,
        session: currentSession.session,
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    let newValue = value;

    // 🔹 File handling
    if (type === "file") {
      newValue = files[0];
    }

    // ✅ Copy Address Logic
    if (name === "copyAddress") {
      if (checked) {
        setFormData((prev) => ({
          ...prev,
          copyAddress: true,
          permHouse: prev.currHouse,
          permStreet: prev.currStreet,
          permCity: prev.currCity,
          permState: prev.currState,
          permPin: prev.currPin,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          copyAddress: false,
          permHouse: "",
          permStreet: "",
          permCity: "",
          permState: "",
          permPin: "",
        }));
      }
      return;
    }

    // 🔹 Mobile only digits
    if (name === "mobile" || name === "altMobile") {
      if (!/^\d*$/.test(value)) return;
    }

    // 🔹 Aadhaar only digits
    if (name === "aadhaar") {
      if (!/^\d*$/.test(value)) return;
    }

    // 🔹 PIN only digits
    if (name.includes("Pin")) {
      if (!/^\d*$/.test(value)) return;
    }

    // 🔹 Percentage limit 0–100
    if (name.toLowerCase().includes("percentage")) {
      if (value > 100) return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : newValue,
    }));

    // 🔹 Remove error on typing
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const nextStep = () => {
    setStep(step + 1);
    window.scrollTo(0, 0);
  };
  const prevStep = () => {
    setStep(step - 1);
    window.scrollTo(0, 0);
  };

 const submitForm = () => {
  const id =
    "APP" +
    new Date().getFullYear() +
    Math.floor(1000 + Math.random() * 9000);

  setAppId(id);

  const apps = JSON.parse(localStorage.getItem("applications")) || [];

  // ✅ session automatically included (kyunki formData me hai)
  apps.push({
    ...formData,
    appId: id,
  });

  localStorage.setItem("applications", JSON.stringify(apps));
  setSubmitted(true);
};

  // ✅ YAHAN ADD KARO (return se pehle)
  const validateStep = () => {
    let newErrors = {};

    // STEP 1
    if (step === 1) {
      if (!formData.fullName) newErrors.fullName = "First name required";
      if (!formData.lastName) newErrors.lastName = "Last name required";
      if (!formData.fatherName) newErrors.fatherName = "Father name required";
      if (!formData.motherName) newErrors.motherName = "Mother name required";
      if (!formData.gender) newErrors.gender = "Select gender";
      if (!formData.dob) newErrors.dob = "Select DOB";
      if (!formData.category) newErrors.category = "Select category";
    }

    // STEP 2
    if (step === 2) {
      if (!/^\d{10}$/.test(formData.mobile))
        newErrors.mobile = "Enter valid 10 digit mobile";

      if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(formData.email))
        newErrors.email = "Enter valid Gmail";

      if (!/^\d{12}$/.test(formData.aadhaar))
        newErrors.aadhaar = "Enter valid 12 digit Aadhaar";

      if (!/^\d{6}$/.test(formData.currPin))
        newErrors.currPin = "Enter valid 6 digit PIN";

      if (!formData.currHouse) newErrors.currHouse = "Required";
      if (!formData.currStreet) newErrors.currStreet = "Required";
      if (!formData.currCity) newErrors.currCity = "Required";
      if (!formData.currState) newErrors.currState = "Required";
    }

    // STEP 3 Percentage validation
    if (step === 3) {
      const percentageFields = [
        "matricPercentage",
        "interPercentage",
        "gradPercentage",
        "pgPercentage",
      ];

      percentageFields.forEach((field) => {
        if (formData[field] && (formData[field] < 0 || formData[field] > 100)) {
          newErrors[field] = "Enter valid percentage (0-100)";
        }
      });
    }

    // STEP 4
    if (step === 4) {
      if (!formData.course) newErrors.course = "Select course";
      if (!formData.branch) newErrors.branch = "Select branch";
    }

    // STEP 5
    if (step === 5) {
      if (!formData.photo) newErrors.photo = "Upload photo";
      if (!formData.signature) newErrors.signature = "Upload signature";
      if (!formData.markSheet10)
        newErrors.markSheet10 = "Upload 10th marksheet";
    }

    // STEP 6
    if (step === 6) {
      if (!formData.studentDeclaration)
        newErrors.studentDeclaration = "Accept declaration";
      if (!formData.place) newErrors.place = "Enter place";
      if (!formData.date) newErrors.date = "Select date";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="admission-container py-5">
      <div className="container">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-dark text-white text-center py-4">
            <h3 className="mb-0">ADMISSION APPLICATION FORM</h3>
            <small>Session: {formData.session}</small>
          </div>

          <div className="card-body p-4 p-md-5">
            {/* Step Progress */}
            {!submitted && (
              <div className="d-flex justify-content-center gap-3">
                <div className="d-flex justify-content-between">
                  {[1, 2, 3, 4, 5, 6].map((s) => (
                    <div
                      key={s}
                      className={`step-box ${step === s ? "active" : step > s ? "completed" : ""}`}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!submitted ? (
              <div className="form-steps-content">
                {/* STEP 1: Personal */}
                {step === 1 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 1: Personal Details
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label>First Name</label>
                        <input
                          className="form-control"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-4">
                        <label>Middle Name</label>
                        <input
                          className="form-control"
                          name="middleName"
                          value={formData.middleName || ""}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-4">
                        <label>Last Name</label>
                        <input
                          className="form-control"
                          name="lastName"
                          value={formData.lastName || ""}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Father's Name</label>
                        <input
                          className="form-control"
                          name="fatherName"
                          value={formData.fatherName}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Mother's Name</label>
                        <input
                          className="form-control"
                          name="motherName"
                          value={formData.motherName}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Gender</label>
                        <select
                          className="form-select"
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                        >
                          <option value="">Select</option>
                          <option>Male</option>
                          <option>Female</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label>DOB</label>
                        <input
                          type="date"
                          className="form-control"
                          name="dob"
                          value={formData.dob}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Category</label>
                        <select
                          className="form-select"
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                        >
                          <option value="">Select</option>
                          <option>GEN</option>
                          <option>OBC</option>
                          <option>SC/ST</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Address */}
                {step === 2 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-">
                      Step 2: Contact & Address
                    </h5>

                    {/* Contact Details */}
                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <label className="form-label">Mobile No.*</label>
                        <input
                          className={`form-control ${errors.mobile ? "is-invalid" : ""}`}
                          name="mobile"
                          value={formData.mobile}
                          onChange={handleChange}
                        />
                        <div className="invalid-feedback">{errors.mobile}</div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Email ID*</label>
                        <input
                          className={`form-control ${errors.email ? "is-invalid" : ""}`}
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                        />
                        <div className="invalid-feedback">{errors.email}</div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Land Line No.</label>
                        <input
                          className="form-control"
                          name="landline"
                          placeholder="0123 1234567"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Aadhar Card No.*</label>
                        <input
                          className={`form-control ${errors.aadhaar ? "is-invalid" : ""}`}
                          name="aadhaar"
                          value={formData.aadhaar}
                          maxLength={12}
                          placeholder="Only 12 digit number"
                          onChange={handleChange}
                        />
                        <div className="invalid-feedback">{errors.aadhaar}</div>
                      </div>
                    </div>

                    {/* Address Section */}
                    <div className="row">
                      {/* CURRENT ADDRESS */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">CURRENT ADDRESS</h6>

                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="H.No / Qr No.*"
                            name="currHouse"
                            value={formData.currHouse}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="Street / Road No.*"
                            name="currStreet"
                            value={formData.currStreet}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="City / Village / District*"
                            name="currCity"
                            value={formData.currCity}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="State / Union Territory*"
                            name="currState"
                            value={formData.currState}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="Pin*"
                            name="currPin"
                            value={formData.currPin}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* PERMANENT ADDRESS */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">PERMANENT ADDRESS</h6>

                        <div className="form-check mb-3">
                          <input
                            className="form-check-input "
                            type="checkbox"
                            name="copyAddress"
                            value={formData.copyAddress}
                            checked={formData.copyAddress || false}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            Copy Current Address to Permanent Address
                          </label>
                        </div>

                        <input
                          className="form-control mb-2"
                          name="permHouse"
                          value={formData.permHouse || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control mb-2"
                          name="permStreet"
                          value={formData.permStreet || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control mb-2"
                          name="permCity"
                          value={formData.permCity || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control mb-2"
                          name="permState"
                          value={formData.permState || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control mb-2"
                          name="permPin"
                          value={formData.permPin || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 3: Academic Qualification
                    </h5>

                    {/* Highest Qualification Select */}
                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        Highest Qualification *
                      </label>
                      <select
                        className="form-select"
                        name="lastQualification"
                        value={formData.lastQualification}
                        onChange={handleChange}
                      >
                        <option value="">Select Qualification</option>
                        <option value="10th">10th</option>
                        <option value="12th">12th</option>
                        <option value="Graduation">Graduation</option>
                        <option value="Post Graduation">Post Graduation</option>
                      </select>
                    </div>

                    {/* POST GRADUATION */}
                    {formData.lastQualification === "Post Graduation" && (
                      <QualificationBlock
                        title="Post Graduation Details"
                        school="pgCollege"
                        board="pgUniversity"
                        year="pgPassingYear"
                        percentage="pgPercentage"
                        formData={formData}
                        handleChange={handleChange}
                      />
                    )}

                    {/* GRADUATION */}
                    {(formData.lastQualification === "Graduation" ||
                      formData.lastQualification === "Post Graduation") && (
                      <QualificationBlock
                        title="Graduation Details"
                        school="gradCollege"
                        board="gradUniversity"
                        year="gradPassingYear"
                        percentage="gradPercentage"
                        formData={formData}
                        handleChange={handleChange}
                      />
                    )}

                    {/* 12th */}
                    {(formData.lastQualification === "12th" ||
                      formData.lastQualification === "Graduation" ||
                      formData.lastQualification === "Post Graduation") && (
                      <QualificationBlock
                        title="12th Details"
                        school="interSchool"
                        board="interBoard"
                        year="interPassingYear"
                        percentage="interPercentage"
                        formData={formData}
                        handleChange={handleChange}
                      />
                    )}

                    {/* 10th */}
                    {formData.lastQualification && (
                      <QualificationBlock
                        title="10th Details"
                        school="matricSchool"
                        board="matricBoard"
                        year="matricPassingYear"
                        percentage="matricPercentage"
                        formData={formData}
                        handleChange={handleChange}
                      />
                    )}
                  </div>
                )}

                {/* STEP 4: Course */}
                {step === 4 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 4: Course Choice
                    </h5>

                    <div className="row g-3">
                      {/* COURSE */}
                      <div className="col-md-6">
                        <label>Select Course</label>
                        <select
                          className="form-select"
                          name="course"
                          value={formData.course || ""}
                          onChange={handleChange}
                        >
                          <option value="">Select Course</option>
                          {courseList.map((course) => (
                            <option key={course} value={course}>
                              {course}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* BRANCH */}
                      <div className="col-md-6">
                        <label>Branch</label>
                        <select
                          className="form-select"
                          name="branch"
                          value={formData.branch || ""}
                          onChange={handleChange}
                          disabled={!branchList.length}
                        >
                          <option value="">Select Branch</option>
                          {branchList.map((branch) => (
                            <option key={branch} value={branch}>
                              {branch}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* HOSTEL */}
                      <div className="col-md-6">
                        <label>Hostel Required?</label>
                        <select
                          className="form-select"
                          name="hostel"
                          value={formData.hostel || "No"}
                          onChange={handleChange}
                        >
                          <option>No</option>
                          <option>Yes</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: Documents */}
                {step === 5 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 5: Document Upload
                    </h5>

                    <div className="row g-3">
                      {/* Always Required */}
                      <div className="col-md-6">
                        <label>Passport Photo</label>
                        <input
                          type="file"
                          className="form-control"
                          name="photo"
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label>Signature</label>
                        <input
                          type="file"
                          className="form-control"
                          name="signature"
                          onChange={handleChange}
                        />
                      </div>

                      {/* 10th always */}
                      <div className="col-md-6">
                        <label>10th Marksheet</label>
                        <input
                          type="file"
                          className="form-control"
                          name="markSheet10"
                          onChange={handleChange}
                        />
                      </div>

                      {/* 12th */}
                      {(formData.lastQualification === "12th" ||
                        formData.lastQualification === "Graduation" ||
                        formData.lastQualification === "Post Graduation") && (
                        <div className="col-md-6">
                          <label>12th Marksheet</label>
                          <input
                            type="file"
                            className="form-control"
                            name="markSheet12"
                            onChange={handleChange}
                          />
                        </div>
                      )}

                      {/* Graduation */}
                      {(formData.lastQualification === "Graduation" ||
                        formData.lastQualification === "Post Graduation") && (
                        <div className="col-md-6">
                          <label>Graduation Marksheet</label>
                          <input
                            type="file"
                            className="form-control"
                            name="markSheetGrad"
                            onChange={handleChange}
                          />
                        </div>
                      )}

                      {/* PG */}
                      {formData.lastQualification === "Post Graduation" && (
                        <div className="col-md-6">
                          <label>Post Graduation Marksheet</label>
                          <input
                            type="file"
                            className="form-control"
                            name="markSheetPG"
                            onChange={handleChange}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 7: Declaration */}
                {step === 6 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 7: Declaration
                    </h5>
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="studentDeclaration"
                        onChange={handleChange}
                      />
                      <label className="form-check-label">
                        I declare that all information provided is correct.
                      </label>
                    </div>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <input
                          className="form-control"
                          placeholder="Place"
                          name="place"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="date"
                          className="form-control"
                          name="date"
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation */}
                <div className="mt-5 d-flex justify-content-between">
                  <button
                    className="btn btn-secondary px-4"
                    onClick={prevStep}
                    disabled={step === 1}
                  >
                    Back
                  </button>
                  {step < 6 ? (
                    <button
                      className="btn btn-primary px-4"
                      onClick={() => {
                        if (validateStep()) nextStep();
                      }}
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      className="btn btn-success px-5"
                      onClick={() => {
                        if (validateStep()) submitForm();
                      }}
                    >
                      Submit Application
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-5">
                <h2 className="text-success">✔ Submission Successful!</h2>

                <p className="mt-3">
                  Registration ID: <strong>{appId}</strong>
                </p>

                <p className="text-primary fw-semibold mt-3">
                  👉 Application status check karne ke liye{" "}
                  <strong>Login</strong> karein.
                </p>

                <div className="mt-4">
                  <button
                    className="btn btn-primary me-3"
                    onClick={() => (window.location.href = "/login")}
                  >
                    Login
                  </button>

                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => window.location.reload()}
                  >
                    New Application
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
