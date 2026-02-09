import React, { useEffect, useState } from "react";

const BankReconciliation = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const data =
      JSON.parse(localStorage.getItem("examFeePayments")) || [];
    setPayments(data);
  }, []);

  return (
    <div className="container mt-4">
      <h4>🏦 Bank Reconciliation</h4>

      <table className="table table-striped mt-3">
        <thead>
          <tr>
            <th>Txn ID</th>
            <th>Student</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p, i) => (
            <tr key={i}>
              <td>{p.transactionId}</td>
              <td>{p.fullName}</td>
              <td>₹ {p.amount}</td>
              <td>
                <span className="badge bg-success">Matched</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BankReconciliation;
