# GLOBAL PDF STORAGE & BOOK IMPORT RULES
**Applies to all current and future books, volumes, and PDFs imported into the project.**

---

### 1. Zero Runtime Dependency on User's PC / Downloads
- **NEVER** use the user's local PC file path (e.g., `C:\Users\USER\Downloads\...` or `file:///...`) as a runtime URL or dependency in code.
- The website must **NEVER** attempt to access the user's local filesystem at runtime.

---

### 2. Standardized Import Lifecycle
Whenever the user provides a PDF from their PC:
```text
User PC PDF (e.g. Downloads folder)
      ↓
[Step 1] Permanently copy PDF into project (`frontend/public/pdf/<book_key>.pdf`)
      ↓
[Step 2] Pre-render High-DPI first-page preview (`frontend/public/library/<book_id>/covers/cover_<vol>.webp`)
      ↓
[Step 3] Register metadata, volumes, and page counts in `data/<book>Data.ts` & `data/libraryData.ts`
      ↓
[Step 4] Configure dedicated or universal PDF reader service (`services/<book>PdfService.ts`)
      ↓
[Step 5] Run independence verification & unit tests
      ↓
Website strictly loads from local project asset (`/pdf/...` & `/library/...`)
```

---

### 3. Total Independence Guarantee
- Once imported, the user can safely **delete, rename, or move** the original PDF from their PC without affecting the website.
- The website, cards, previews, page mapping, search, zoom, and reader will continue to work 100% seamlessly.
- **Never ask the user to retain the original PDF on their PC.**

---

### 4. Self-Contained Assets Checklist
Every imported book/volume must contain:
1. **Local PDF Binary**: Stored in `frontend/public/pdf/` (or `frontend/public/pdf/<book_id>/`).
2. **First-Page Cover Thumbnail**: High-DPI WebP rendered in `frontend/public/library/<book_id>/covers/`.
3. **Book Metadata**: Registered in `libraryData.ts` and book-specific data modules.
4. **Volume Mapping**: Accurate 1-indexed PDF page mapping and chapter indexes.
5. **No Broken Links**: Clean fallback states and zero external PC dependencies.

---

### 5. Large File / Git Handling
- Large PDFs must use Git LFS tracking configured in `.gitattributes` (`*.pdf filter=lfs diff=lfs merge=lfs -text`).
- Never delete or discard a book's local PDF asset just to satisfy Git push limits.

---

### 6. Verification & Confirmation Mandate
Before reporting any PDF import as complete:
1. Run `vitest run src/tests/pdfIndependence.test.ts`.
2. Confirm: **“This book no longer depends on the original PC PDF.”**
