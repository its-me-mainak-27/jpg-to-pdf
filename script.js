let mode = "jpgToPdf"; // Default mode

document.getElementById("jpgToPdfBtn").addEventListener("click", () => {
    mode = "jpgToPdf";
    document.getElementById("jpgToPdfBtn").classList.add("active");
    document.getElementById("pdfToJpgBtn").classList.remove("active");
});

document.getElementById("pdfToJpgBtn").addEventListener("click", () => {
    mode = "pdfToJpg";
    document.getElementById("pdfToJpgBtn").classList.add("active");
    document.getElementById("jpgToPdfBtn").classList.remove("active");
});

// Show file list
document.getElementById("fileInput").addEventListener("change", () => {
    const fileList = document.getElementById("file-list");
    fileList.innerHTML = "";
    Array.from(document.getElementById("fileInput").files).forEach(file => {
        const div = document.createElement("div");
        div.classList.add("file-item");
        div.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        fileList.appendChild(div);
    });
});

document.getElementById("convertBtn").addEventListener("click", async () => {
    const files = document.getElementById("fileInput").files;
    if (files.length === 0) {
        alert("Please select files first!");
        return;
    }

    if (mode === "jpgToPdf") {
        await convertJpgToPdf(files);
    } else {
        await convertPdfToJpg(files[0]);
    }
});

// JPG → PDF
async function convertJpgToPdf(files) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    for (let i = 0; i < files.length; i++) {
        const imgData = await fileToBase64(files[i]);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 10, 10, 180, 160);
    }

    pdf.save("converted.pdf");
}

// PDF → JPG
async function convertPdfToJpg(file) {
    const pdfData = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
    const zip = new JSZip();

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport: viewport }).promise;
        const imgData = canvas.toDataURL("image/jpeg");
        zip.file(`page_${pageNum}.jpg`, imgData.split(',')[1], { base64: true });
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(zipBlob);
    link.download = "pdf_to_jpg.zip";
    link.click();
}

// Helper: File → Base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}
