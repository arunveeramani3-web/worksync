import { useState, useEffect } from "react";

import {
  FileUp,
  FileText,
  Trash2,
  ShieldCheck
} from "lucide-react";

// Image Preview Component

function DocumentImagePreview({ file, label }) {

  const [preview, setPreview] = useState("");

  useEffect(() => {

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => URL.revokeObjectURL(url);

  }, [file]);

  return (
    <img
      src={preview || undefined}
      alt={label}
      className="document-preview"
    />
  );
}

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
      required: true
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

    const validExtension =
      /\.(jpg|jpeg|png|pdf)$/i.test(file.name);

    // File Format Validation

    if (
      !validExtension ||
      (file.type && !allowedTypes.includes(file.type))
    ) {

      alert("Only JPG, PNG and PDF files are allowed");

      e.target.value = "";
      return;

    }

    // Empty File Validation

    if (file.size === 0) {

      alert("Please select a non-empty file");

      e.target.value = "";
      return;

    }

    // File Size Validation

    if (file.size > 5 * 1024 * 1024) {

      alert("File size must not exceed 5 MB");

      e.target.value = "";
      return;

    }

    // Store Actual File Object
    // Compatible with Spring Boot multipart upload

    setEmployee(prev => ({
      ...prev,
      [name]: file
    }));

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

  const previewDocument = (file) => {

    if (!(file instanceof File)) {

      alert("Please select the document again");
      return;

    }

    const url = URL.createObjectURL(file);

    window.open(url, "_blank", "noopener,noreferrer");

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 60000);

  };

  // Check Image Format

  const isImage = (file) => {

    return (
      file.type.startsWith("image/") ||
      /\.(jpg|jpeg|png)$/i.test(file.name)
    );

  };

  return (

    <div className="document-upload">

      <h3>Employee Document Upload</h3>

      <p>
        Upload employee documents for verification.
      </p>

      <div className="document-grid">

        {documents.map(doc => {

          const file = employee[doc.name];

          const selected = file instanceof File;

          return (

            <div
              className="document-card"
              key={doc.name}
            >

              <h4>{doc.label}</h4>

              <span className="document-required">

                {doc.required ? "Required" : "Optional"}

              </span>

              {selected ? (

                <div className="uploaded-document">

                  {isImage(file) ? (

                    <DocumentImagePreview
                      file={file}
                      label={doc.label}
                    />

                  ) : (

                    <FileText
                      size={50}
                      color="#2563eb"
                    />

                  )}

                  <p>{file.name}</p>

                  <span className="upload-success">
                    File selected
                  </span>

                  <div className="document-actions">

                    <button
                      type="button"
                      className="document-view-btn"
                      onClick={() =>
                        previewDocument(file)
                      }
                    >
                      View
                    </button>

                    <button
                      type="button"
                      className="document-remove-btn"
                      onClick={() =>
                        removeDocument(doc.name)
                      }
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>

                  </div>

                </div>

              ) : (

                <div className="document-empty">

                  <FileUp
                    size={38}
                    color="#2563eb"
                  />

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

                  <small>
                    JPG, PNG, PDF - Max 5 MB
                  </small>

                </div>

              )}

            </div>

          );

        })}

      </div>

      <div className="bank-security-note">

        <ShieldCheck size={22} />

        <span>
          Use dummy documents during development.
          Selected files will be uploaded when
          employee registration is submitted.
        </span>

      </div>

    </div>

  );

}

export default DocumentUpload;