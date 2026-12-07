
import { Landmark, ShieldCheck } from "lucide-react";

function BankDetails({ employee, handleChange }) {

  const accountMismatch =
    employee.confirmAccountNumber &&
    employee.accountNumber !== employee.confirmAccountNumber;

  return (
    <div className="bank-details">

      <div className="bank-heading">
        <Landmark size={25} />
        <h3>Bank Account Details</h3>
      </div>

      <p>
        Enter employee bank information for salary processing.
      </p>

      <div className="employee-form-grid">

        {/* Account Holder Name */}

        <div className="employee-field">
          <label>Account Holder Name</label>

          <input
            type="text"
            name="accountHolder"
            value={employee.accountHolder}
            onChange={handleChange}
            placeholder="Enter account holder name"
            required
          />
        </div>

        {/* Bank Name */}

        <div className="employee-field">
          <label>Bank Name</label>

          <input
            type="text"
            name="bankName"
            value={employee.bankName}
            onChange={handleChange}
            placeholder="Enter bank name"
            required
          />
        </div>

        {/* Account Number */}

        <div className="employee-field">
          <label>Account Number</label>

          <input
            type="text"
            name="accountNumber"
            value={employee.accountNumber}
            onChange={handleChange}
            placeholder="Enter account number"
            inputMode="numeric"
            pattern="[0-9]{6,18}"
            maxLength={18}
            required
          />
        </div>

        {/* Confirm Account Number */}

        <div className="employee-field">
          <label>Confirm Account Number</label>

          <input
            type="text"
            name="confirmAccountNumber"
            value={employee.confirmAccountNumber}
            onChange={handleChange}
            placeholder="Re-enter account number"
            inputMode="numeric"
            pattern="[0-9]{6,18}"
            maxLength={18}
            className={accountMismatch ? "invalid-input" : ""}
            required
          />

          {accountMismatch && (
            <small className="bank-error">
              Account numbers do not match!
            </small>
          )}

          {employee.confirmAccountNumber &&
            employee.accountNumber ===
            employee.confirmAccountNumber && (

              <small className="bank-success">
                Account numbers matched
              </small>

          )}
        </div>

        {/* IFSC Code */}

        <div className="employee-field">
          <label>IFSC Code</label>

          <input
            type="text"
            name="ifscCode"
            value={employee.ifscCode}
            onChange={(e) => {
              handleChange({
                target: {
                  name: "ifscCode",
                  value: e.target.value.toUpperCase()
                }
              });
            }}
            placeholder="Enter IFSC code"
            pattern="[A-Z]{4}0[A-Z0-9]{6}"
            maxLength={11}
            required
          />
        </div>

        {/* Branch Name */}

        <div className="employee-field">
          <label>Branch Name</label>

          <input
            type="text"
            name="branchName"
            value={employee.branchName}
            onChange={handleChange}
            placeholder="Enter branch name"
            required
          />
        </div>

        {/* Account Type */}

        <div className="employee-field">
          <label>Account Type</label>

          <select
            name="accountType"
            value={employee.accountType}
            onChange={handleChange}
            required
          >
            <option value="">Select Account Type</option>
            <option>Savings Account</option>
            <option>Current Account</option>
            <option>Salary Account</option>
          </select>
        </div>

      </div>

      <div className="bank-security-note">

        <ShieldCheck size={22} />

        <span>
          Bank proof will be collected in the Documents section.
        </span>

      </div>

    </div>
  );
}

export default BankDetails;
