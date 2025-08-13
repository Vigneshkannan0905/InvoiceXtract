import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import Tesseract from "tesseract.js";
import CustomerTable from './CustomerTable';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export default function ScannedPdfExtractor() {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [invoiceList, setInvoiceList] = useState([])

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file");
      return;
    }

    const fileUrl = URL.createObjectURL(file);
    setPdfUrl(fileUrl);

    const fileReader = new FileReader();
    fileReader.onload = async () => {
      const typedArray = new Uint8Array(fileReader.result);
      const pdf = await pdfjsLib.getDocument(typedArray).promise;

      let allText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;

        const imgData = canvas.toDataURL("image/png");
        const result = await Tesseract.recognize(imgData, "eng", {
          logger: (m) => console.log(m),
        });

        allText += result.data.text + "\n";
      }
       console.log(allText)
       console.log(parseInvoiceText(allText));
       setInvoiceList([...invoiceList,parseInvoiceText(allText)])
    };

    fileReader.readAsArrayBuffer(file);
  };

  function parseInvoiceText(ocrText) {
    let data = {};
    const invoiceMatch = ocrText.match(/\b(S\d{2})\b/) 
    data.InvoiceNumber = invoiceMatch ? invoiceMatch[0] : null;
  
    // Date
    const dateMatch = ocrText.match(/(\d{1,2}\s+\w+\s+\d{4})/);
    data.Date = dateMatch ? dateMatch[1] : null;
  
    // Customer Name
    const customerMatch = ocrText.match(/BILLTO\s*(.+?)\s*\d{2,}/i);
    data.CustomerName = customerMatch ? customerMatch[1].trim() : null;
  
    // Customer Address
    const customerAddressMatch = ocrText.match(
      new RegExp(data.CustomerName + "[\\s\\S]*?\\b\\d{6}\\b", "i")
    );
    
    if (customerAddressMatch) {
      data.CustomerAddress = customerAddressMatch[0]
        .replace(new RegExp("^" + data.CustomerName, "i"), "")
        .replace(/Phone:.*/i, "")
        .trim();
    } else {
      data.CustomerAddress = null;}
    
  
    // Place of Supply
    const supplyMatch = ocrText.match(/Place of Supply[:;]?\s*(.+)/i);
    data.PlaceOfSupply = supplyMatch ? supplyMatch[1].trim() : null;
  
    // Discount
    const discountMatch = ocrText.match(/Discount\s*Rs\.\s*([\d.]+)/i);
    data.Discount = discountMatch ? parseFloat(discountMatch[1]) : 0;
  
    // Items
    data.Items = [];
    let totalGST = 0;
   
    const itemRegex = /^\s*\d+\s+(.+?)\s+(\d+)\s*(?:KG|kg|Kg)?\s*Rs\.?\s*([\d.]+)\s+Rs\.?\s*([\d.]+)\s*\((\d+)%\)\s*\|?\s*Rs\.?\s*([\d.]+)/gmi;
    let itemMatch;

    while ((itemMatch = itemRegex.exec(ocrText)) !== null) {
      const quantity = parseInt(itemMatch[2], 10);
      const price = parseFloat(itemMatch[3]);
      const gstAmount = parseFloat(itemMatch[4]);
      const gstPercent = parseFloat(itemMatch[5]);
      const total = parseFloat(itemMatch[6]);

      data.Items.push({
        Name: itemMatch[1].trim(),
        Quantity: quantity,
        Price: price,
        GSTAmount: gstAmount,
        GSTPercent: gstPercent,
        Total: total
      });

      totalGST += (gstAmount*quantity);
      console.log(totalGST)
    }

    console.log(data.Items);
    console.log("Total GST:", totalGST.toFixed(2));


    //Total
    let i=0;
    data.Total=0
    while(i<data.Items.length){
      data.Total+=data.Items[i].Price
      i+=1
    }
    data.Total+=totalGST
    data.Total-=data.Discount
  
    return data;
  }
  

  return (
    <div>
      <input type="file" accept="application/pdf"  style={{padding:'20px'}} onChange={handleFileChange} />
      {pdfUrl && (
        <iframe
          src={pdfUrl}
          width="100%"
          height="600px"
          style={{ border: "none" }}
          title="PDF Preview"
        />
      )}
    <CustomerTable
      invoiceList={invoiceList}
    />
    </div>
  );
}
