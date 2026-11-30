import * as bookRepository from "../repositories/bookRepository.js";

const getBooks = async (filters) => {
  return bookRepository.findBooks(filters);
};

const createBook = async (bookData) => {
  return bookRepository.createBook(bookData);
};

const getBookById = async (id) => {
  return bookRepository.findBookById(id);
};

const updateBook = async (id, bookData) => {
  return bookRepository.updateBook(id, bookData);
};

const patchBook = async (id, bookData) => {
  return bookRepository.patchBook(id, bookData);
};

const deleteBook = async (id) => {
  return bookRepository.deleteBook(id);
};

export { getBooks, createBook, getBookById, updateBook, patchBook, deleteBook };
