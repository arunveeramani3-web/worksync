
import { UserRound, Upload } from "lucide-react";

function PersonalDetails({
  employee,
  setEmployee,
  handleChange
}) {

  const handlePhoto = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG or PNG image");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Photo size must be less than 2 MB");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      setEmployee(prev => ({
        ...prev,
        photo: file,
        photoPreview: reader.result
      }));

    };

    reader.readAsDataURL(file);

  };

  return (

    <div className="personal-details">

      <h3>Personal Details</h3>

      {/* Profile Photo */}

      <div className="photo-upload-section">

        <div className="profile-photo-preview">

          {employee.photoPreview ? (

            <img
              src={employee.photoPreview}
              alt="Profile preview"
            />

          ) : (

            <UserRound size={50} />

          )}

        </div>

        <label className="photo-upload-btn">

          <Upload size={18} />

          Upload Profile Photo

          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={handlePhoto}
            hidden
          />

        </label>

        <p>JPG or PNG · Maximum 2 MB</p>

      </div>


      {/* Personal Details Form */}

      <div className="employee-form-grid">

        <div className="employee-field">

          <label>Full Name</label>

          <input
            type="text"
            name="name"
            value={employee.name}
            onChange={handleChange}
            placeholder="Enter full name"
            required
          />

        </div>

        <div className="employee-field">

          <label>Date of Birth</label>

          <input
  type="date"
  name="dob"
  value={employee.dob}
  onChange={handleChange}
  min="1900-01-01"
  max={new Date().toLocaleDateString("en-CA")}
  required
/>

        </div>

        <div className="employee-field">

          <label>Gender</label>

          <select
            name="gender"
            value={employee.gender}
            onChange={handleChange}
          >
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
            <option>Prefer not to say</option>
          </select>

        </div>

        <div className="employee-field">

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            value={employee.email}
            onChange={handleChange}
            placeholder="Enter email"
            required
          />

        </div>

        <div className="employee-field">

          <label>Mobile Number</label>

          <input
            type="tel"
            name="phone"
            value={employee.phone}
            onChange={handleChange}
            placeholder="Enter mobile number"
            pattern="[0-9]{10}"
            maxLength={10}
            required
          />

        </div>

        <div className="employee-field">

          <label>Address</label>

          <textarea
            name="address"
            value={employee.address}
            onChange={handleChange}
            placeholder="Enter residential address"
            rows={3}
            required
          />

        </div>

      </div>

    </div>

  );
}

export default PersonalDetails;
