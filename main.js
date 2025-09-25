
const STORAGE_KEY = "BOOKSHELF_APPS_V1";
const RENDER_EVENT = "render-books";

let books = []; 


let currentQuery = ""; 

let isEditing = false;
let editingId = null;


function generateId() {
  return Date.now(); 
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function loadBooks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  books = raw ? JSON.parse(raw) : [];
}

function findBookIndex(id) {
  return books.findIndex((b) => b.id === id);
}

function findBook(id) {
  return books.find((b) => b.id === id);
}


function buildBookItemElement(book) {
  
  const container = document.createElement("div");
  container.setAttribute("data-bookid", String(book.id));
  container.setAttribute("data-testid", "bookItem");
  container.classList.add("book-card");

  
  const titleEl = document.createElement("h3");
  titleEl.setAttribute("data-testid", "bookItemTitle");
  titleEl.textContent = book.title;

  
  const authorEl = document.createElement("p");
  authorEl.setAttribute("data-testid", "bookItemAuthor");
  authorEl.textContent = `Penulis: ${book.author}`;

  
  const yearEl = document.createElement("p");
  yearEl.setAttribute("data-testid", "bookItemYear");
  yearEl.textContent = `Tahun: ${book.year}`;

  
  const actions = document.createElement("div");

  const toggleBtn = document.createElement("button");
  toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
  toggleBtn.textContent = book.isComplete ? "Belum selesai dibaca" : "Selesai dibaca";

  const deleteBtn = document.createElement("button");
  deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
  deleteBtn.textContent = "Hapus Buku";

  const editBtn = document.createElement("button");
  editBtn.setAttribute("data-testid", "bookItemEditButton");
  editBtn.textContent = "Edit Buku";

  actions.append(toggleBtn, deleteBtn, editBtn);
  container.append(titleEl, authorEl, yearEl, actions);
  return container;
}


function render() {
  const incompleteList = document.getElementById("incompleteBookList");
  const completeList = document.getElementById("completeBookList");
  if (!incompleteList || !completeList) return;

  incompleteList.innerHTML = "";
  completeList.innerHTML = "";

  const fragIncomplete = document.createDocumentFragment();
  const fragComplete = document.createDocumentFragment();

  
  const normalizedQuery = currentQuery.trim().toLowerCase();
  const source = normalizedQuery
    ? books.filter((b) => b.title.toLowerCase().includes(normalizedQuery))
    : books;

  for (const book of source) {
    const itemEl = buildBookItemElement(book);
    if (book.isComplete) fragComplete.appendChild(itemEl);
    else fragIncomplete.appendChild(itemEl);
  }

  incompleteList.appendChild(fragIncomplete);
  completeList.appendChild(fragComplete);
}

document.addEventListener(RENDER_EVENT, render);


function addBookFromForm(form) {
  const title = document.getElementById("bookFormTitle").value.trim();
  const author = document.getElementById("bookFormAuthor").value.trim();
  const yearVal = document.getElementById("bookFormYear").value;
  const year = parseInt(yearVal, 10);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  if (!title || !author || Number.isNaN(year)) {
    alert("Mohon isi judul, penulis, dan tahun dengan benar.");
    return;
  }

  
  if (isEditing && editingId !== null) {
    const idx = findBookIndex(editingId);
    if (idx !== -1) {
      books[idx].title = title;
      books[idx].author = author;
      books[idx].year = year;
      books[idx].isComplete = isComplete;
      saveBooks();
      document.dispatchEvent(new Event(RENDER_EVENT));
      exitEditMode(form);
      return;
    }
  }

  
  const book = {
    id: generateId(),
    title,
    author,
    year,
    isComplete,
  };

  books.push(book);
  saveBooks();
  document.dispatchEvent(new Event(RENDER_EVENT));


  form.reset();
  const submitSpan = document.querySelector("#bookFormSubmit span");
  if (submitSpan) submitSpan.textContent = "Belum selesai dibaca";
}


function toggleBookCompleteById(id) {
  const book = findBook(id);
  if (!book) return;
  book.isComplete = !book.isComplete;
  saveBooks();
  document.dispatchEvent(new Event(RENDER_EVENT));
}


function deleteBookById(id) {
  const idx = findBookIndex(id);
  if (idx === -1) return;
  books.splice(idx, 1);
  saveBooks();
  document.dispatchEvent(new Event(RENDER_EVENT));

  
  if (isEditing && editingId === id) {
    const form = document.getElementById("bookForm");
    exitEditMode(form);
  }
}


function enterEditMode(book) {
  const form = document.getElementById("bookForm");
  const titleInput = document.getElementById("bookFormTitle");
  const authorInput = document.getElementById("bookFormAuthor");
  const yearInput = document.getElementById("bookFormYear");
  const isCompleteInput = document.getElementById("bookFormIsComplete");
  const submitBtn = document.getElementById("bookFormSubmit");
  const submitSpan = submitBtn.querySelector("span");

  
  isEditing = true;
  editingId = book.id;

  
  titleInput.value = book.title;
  authorInput.value = book.author;
  yearInput.value = book.year;
  isCompleteInput.checked = book.isComplete;
  if (submitSpan) submitSpan.textContent = book.isComplete ? "Selesai dibaca" : "Belum selesai dibaca";
  submitBtn.firstChild.textContent = "Simpan perubahan ke rak ";

  
  let cancelBtn = document.getElementById("cancelEditBtn");
  if (!cancelBtn) {
    cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.id = "cancelEditBtn";
    cancelBtn.textContent = "Batal Edit";
    cancelBtn.style.marginLeft = "8px";
    submitBtn.insertAdjacentElement("afterend", cancelBtn);
    cancelBtn.addEventListener("click", () => exitEditMode(form));
  }

  
  titleInput.focus();
}

function exitEditMode(form) {
  isEditing = false;
  editingId = null;

  
  form.reset();
  const submitBtn = document.getElementById("bookFormSubmit");
  const submitSpan = submitBtn.querySelector("span");
  submitBtn.firstChild.textContent = "Masukkan Buku ke rak ";
  if (submitSpan) submitSpan.textContent = "Belum selesai dibaca";

  
  const cancelBtn = document.getElementById("cancelEditBtn");
  if (cancelBtn) cancelBtn.remove();
}


function handleListClick(e) {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  const item = target.closest('[data-testid="bookItem"]');
  if (!item) return;

  const idStr = item.getAttribute("data-bookid");
  const id = idStr ? Number(idStr) : null;
  if (!id) return;

  const testid = target.getAttribute("data-testid");

  if (testid === "bookItemIsCompleteButton") {
    toggleBookCompleteById(id);
  } else if (testid === "bookItemDeleteButton") {
    if (confirm("Yakin mau menghapus buku ini?")) {
      deleteBookById(id);
    }
  } else if (testid === "bookItemEditButton") {
    const book = findBook(id);
    if (book) enterEditMode(book);
  }
}


function handleSearchSubmit(e) {
  e.preventDefault();
  const q = document.getElementById("searchBookTitle").value || "";
  currentQuery = q;
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function handleSearchTyping() {
  const q = document.getElementById("searchBookTitle").value || "";
  currentQuery = q;
  document.dispatchEvent(new Event(RENDER_EVENT));
}


document.addEventListener("DOMContentLoaded", () => {
  
  loadBooks();
  document.dispatchEvent(new Event(RENDER_EVENT));

  
  const form = document.getElementById("bookForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addBookFromForm(form);
  });

  
  const isCompleteInput = document.getElementById("bookFormIsComplete");
  const submitSpan = document.querySelector("#bookFormSubmit span");
  isCompleteInput.addEventListener("change", () => {
    if (submitSpan) {
      submitSpan.textContent = isCompleteInput.checked
        ? "Selesai dibaca"
        : "Belum selesai dibaca";
    }
  });

  
  document
    .getElementById("incompleteBookList")
    .addEventListener("click", handleListClick);
  document
    .getElementById("completeBookList")
    .addEventListener("click", handleListClick);

  
  const searchForm = document.getElementById("searchBook");
  const searchInput = document.getElementById("searchBookTitle");
  searchForm.addEventListener("submit", handleSearchSubmit);
  
  searchInput.addEventListener("input", handleSearchTyping);

  // Dark mode
  document.getElementById("toggleMode")?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
  });
});
