import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

const BarcodeLabel = ({ code }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (svgRef.current) {
      JsBarcode(svgRef.current, code, {
        format: "CODE128",
        width: 2,
        height: 50,
        displayValue: true,
        fontSize: 12,
        margin: 5
      });
    }
  }, [code]);

  return (
    <div
      style={{
        width: "180px",
        border: "1px dashed #000",
        padding: "6px",
        textAlign: "center",
        background: "#fff"
      }}
    >
      <svg ref={svgRef} />
      <div style={{ fontSize: 11, marginTop: 4 }}>
        Answer Script
      </div>
    </div>
  );
};

export default BarcodeLabel;
