
import { FileUp, FileText, Trash2, ShieldCheck } from "lucide-react";

function DocumentUpload({ employee, setEmployee }) {

  const documents = [
    {
      name: "identityProof",
      label: "Identity Proof - Front",
      required: true
    },
    {
      name: "identityBack",
      label: "Identity Proof - Back",
      required: false
    },
    {
      name: "panCard",
      label: "PAN Card",
      required: true
    },
    {
      name: "bankPassbook",
      label: "Bank Passbook",
      required: true
    },
    {
      name: "educationCertificate",
      label: "Education Certificate",
      required: false
    },
    {
      name: "experienceCertificate",
      label: "Experience Certificate",
      required: false
    },
    {
      name: "drivingLicence",
      label: "Driving Licence",
      required: false
    },
    {
      name: "resume",
      label: "Resume",
      required: false
    }
  ];

  // File Upload

  const handleUpload = (e, name) => {

    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf"
    ];

    if (!allowedTypes.includes(file.type)) {

      alert("Only JPG, PNG and PDF files are allowed");

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {

      alert("File size must not exceed 5 MB");

      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      setEmployee(prev => ({
        ...prev,
        [name]: {
          file: file,
          fileName: file.name,
          fileType: file.type,
          preview: reader.result
        }
      }));

    };

    reader.readAsDataURL(file);

    e.target.value = "";
  };


  // Remove Document

  const removeDocument = (name) => {

    setEmployee(prev => ({
      ...prev,
      [name]: null
    }));

  };


  // Preview Document

  const previewDocument = (document) => {

    const url = URL.createObjectURL(document.file);

    window.open(url, "_blank", "noopener,noreferrer");

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);

  };


  return (

    <div className="document-upload">

      <h3>Employee Document Upload</h3>

      <p>
        Upload employee documents for verification.
      </p>

      <div className="document-grid">

        {documents.map(doc => (

          <div className="document-card" key={doc.name}>

            <h4>{doc.label}</h4>

            <span className="document-required">
              {doc.required ? "Required" : "Optional"}
            </span>

            {employee[doc.name] ? (

              <div className="uploaded-document">

                {employee[doc.name].fileType.startsWith("image/") ? (

                  <img
                    src={employee[doc.name].preview}
                    alt={doc.label}
                    className="document-preview"
                  />

                ) : (

                  <FileText size={50} color="#2563eb" />

                )}

                <p>{employee[doc.name].fileName}</p>

                <span className="upload-success">
                  File selected
                </span>

                <div className="document-actions">

                  <button
                    type="button"
                    className="document-view-btn"
                    onClick={() =>
                      previewDocument(employee[doc.name])
                    }
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="document-remove-btn"
                    onClick={() => removeDocument(doc.name)}
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>

                </div>

              </div>

            ) : (

              <div className="document-empty">

                <FileUp size={38} color="#2563eb" />

                <label className="document-upload-btn">

                  Choose File

                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) =>
                      handleUpload(e, doc.name)
                    }
                    hidden
                  />

                </label>

                <small>JPG, PNG, PDF - Max 5 MB</small>

              </div>

            )}

          </div>

        ))}

      </div>

      <div className="bank-security-note">

        <ShieldCheck size={22} />

        <span>
          Use dummy documents during development.
          Files are not yet stored on a secure server.
        </span>

      </div>

    </div>

  );
}

export default DocumentUpload;
