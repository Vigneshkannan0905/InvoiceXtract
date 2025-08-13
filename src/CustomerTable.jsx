import React from "react";

export default function InvoiceTable({ invoiceList }) {
  return (
    <div style={{ padding: "20px" }}>   
        <table
            style={{
            width: "100%",
            borderCollapse: "collapse",
            fontFamily: "Arial, sans-serif"
            }}
        >
            <thead>
            <tr style={{ backgroundColor: "#f4f4f4" }}>
                <th style={thStyle}>Invoice No.</th>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Address</th>
                <th style={thStyle}>Items</th>
                <th style={thStyle}>Total</th>
            </tr>
            </thead>
            {invoiceList.length >0 ?
            <tbody>
            {invoiceList.map((invoice, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={tdStyle}>{invoice.InvoiceNumber}</td>
                <td style={tdStyle}>{invoice.Date}</td>
                <td style={tdStyle}>{invoice.CustomerName}</td>
                <td style={tdStyle}>{invoice.CustomerAddress}</td>
                <td style={tdStyle}>
                    {invoice.Items && invoice.Items.length > 0 ? (
                    <ul style={{ margin: 0, paddingLeft: "20px" }}>
                        {invoice.Items.map((item, i) => (
                        <li key={i}>
                            {item.Name} - ₹{item.Total}
                        </li>
                        ))}
                    </ul>
                    ) : (
                    "No items"
                    )}
                </td>
                <td style={tdStyle}>₹{invoice.Total}</td>
                </tr>
            ))}
            </tbody>
            :<tbody><tr style={tdStyle}><td>No Data</td></tr></tbody>}
        </table>
    </div>
  );
}

const thStyle = {
  padding: "8px",
  border: "1px solid #ddd",
  textAlign: "left",
  fontWeight: "bold"
};

const tdStyle = {
  padding: "8px",
  border: "1px solid #ddd"
};
