# Islamic Prayer & Library – Autonomous Agent Guidelines

## 1. Global PDF Storage & Book Import Protocol
All current and future books, volumes, and PDF assets provided by the user must follow the strict local-first protocol:

1. **Zero PC Runtime Dependencies**: Never reference `C:\Users\...`, `Downloads\`, `file:///`, or any host filesystem path in runtime code.
2. **Permanent Project Import**: Always copy the PDF file into `frontend/public/pdf/` and pre-render high-DPI first-page cover previews in `frontend/public/library/<book-id>/covers/`.
3. **Total Independence**: The book must remain 100% functional even if the user deletes or moves the original file from their PC.
4. **Git LFS for Large Files**: Track all `.pdf` assets with Git LFS (`.gitattributes`). Never remove or omit project PDFs to bypass Git limits.
5. **Mandatory Independence Check**: Run `npx vitest run src/tests/pdfIndependence.test.ts` before concluding any PDF import task.

---

## 2. Standard Structure & Complete Book Guarantee
- **Standard Navigation Flow**:
  `Library` → `Main Book Card` → `Jild/Volume Cards` → `Actual Complete Book Reader`
- **Zero Placeholders**:
  - Every card must load the **ACTUAL complete book**.
  - Strictly **NO** fake cards, empty readers, placeholder PDFs, broken PDFs, or external iframe readers.
  - Strictly **NO** runtime dependencies on Google Drive, Telegram, Archive.org, Scribd, or host PC paths.

---

## 3. General Reader Standards & Features
- **Actual PDF Rendering**: High-DPI canvas-based authentic page rendering.
- **Printed Page Number Mapping**:
  - PDF internal page index is **NOT** necessarily the printed book page number.
  - Always inspect scanned pages and create verified mappings: `PDF internal index → Printed Book Page Number`.
  - When a user searches for Page 100, the scanned page containing printed page 100 must open.
  - Never blindly use `+1`, `-1`, or `+2` offsets unless explicitly verified against the scanned physical pages.
- **Page Search & Zoom**: Accurate jump to printed pages and responsive zoom controls.
- **Previous / Next Navigation**: Smooth page-by-page and section-by-section navigation.
- **Continue Reading System**:
  - Automatically save reading position without manual save buttons.
  - Restore reading position after refresh or reopening.
  - Separate progress tracking for each `Book + Jild`.
  - Store and restore the exact printed page number.
- **Direct URL**: Deep link support directly into specific books, volumes, and pages.
- **Responsive Layout**: Flawless experience across desktop, tablet, and mobile.

---

## 4. Book-Specific Specifications & Status

### Sahih Bukhari
- Complete local Hadith and authentic volume reader integration.

### Sahih Muslim & Sharah Sahih Muslim
- Complete authentic text, Urdu translation, and Sharh integrations.

### Jamia Tirmizi Sharif
- Multi-volume authentic Hadith reader and indexing.

### Fatawa-e-Razviya
- **31 Volume Cards**: 30 Jilds + Jild 1.1 and Jild 1.2.
- Local content, high-DPI first-page previews, complete reader, and Continue Reading.

### Bahaar-e-Shariat
- **3 Jilds**: Verified printed page mapping, PDF reader, zoom, search, Continue Reading, and direct URL.
- Auto-scroll/jumping issue resolved with smooth position synchronization.

### Sunan Abu Dawood Sharif
- **Matn (2 Jilds)**: Local PDFs, clean reader, Jild 1 + Jild 2.
- **Sharh (3 Jilds)**: Complete authentic commentary (Allama Muhammad Liaqat Ali Rizvi), 3 clean Jild cards (`Jild 1`, `Jild 2`, `Jild 3`), verified physical page mappings, high-DPI first-page previews, Page Search, Zoom, and Continue Reading.

### Kanzul Iman
- **Urdu Reading + English Reading + Audio Recitation Engine**:
  - English PDF imported locally with verified printed page mapping.

### Matali' al-Masarrat Sharh Dala'il al-Khayrat
- **Main Card**: دلائل الخیرات (Dala'il al-Khayrat)
- **Inside Card / Reader**: مطالع المسرات شرح دلائل الخیرات (781-page authentic local book).
- Clean interface without clutter; opens the complete local book.

### Fatawa-e-Alamgiri (Al-Fatawa al-Hindiyyah)
- **10 Volumes (Jild 1 to Jild 10)**:
  - Clean Jild cards displaying only `Jild 1`, `Jild 2`, ..., `Jild 10` (no page numbers on cards).
  - Page numbers fully preserved and verified inside the actual scanned PDF reader.
