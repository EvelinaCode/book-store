import * as cartRepository from "../repositories/cartRepository.js";
import { findBookById } from "../repositories/bookRepository.js";
import AppError from "../errors/AppError.js";

const addItemToCart = async (userId, bookId, quantity) => {
  // 1. Find the book
  const book = await findBookById(bookId);

  if (!book) {
    throw new AppError("Book not found", 404);
  }

  // 2. Check available stock
  if (quantity > book.stock) {
    throw new AppError("Not enough stock available", 400);
  }

  // 3. Find or create user's cart
  let cart = await cartRepository.findCartByUserId(userId);

  if (!cart) {
    cart = await cartRepository.createCart(userId);
  }

  // 4. Check if the book already exists in the cart
  const existingItem = await cartRepository.findCartItem(cart.id, bookId);

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > book.stock) {
      throw new AppError("Not enough stock available", 400);
    }

    return cartRepository.updateCartItemQuantity(existingItem.id, newQuantity);
  }

  // 5. Create a new cart item
  return cartRepository.createCartItem(cart.id, bookId, quantity);
};
const getCart = async (userId) => {
  const cart = await cartRepository.findCartByUserId(userId);

  if (!cart) {
    return {
      items: [],
    };
  }

  return cart;
};

const updateCartItem = async (userId, bookId, quantity) => {
  // 1. Find the item in the user's cart
  const cartItem = await cartRepository.findCartItemByUserId(userId, bookId);

  if (!cartItem) {
    throw new AppError("Cart item not found", 404);
  }

  // 2. Check available stock
  const book = await findBookById(bookId);

  if (!book) {
    throw new AppError("Book not found", 404);
  }

  if (quantity > book.stock) {
    throw new AppError("Not enough stock available", 400);
  }

  // 3. Update the item's quantity
  return cartRepository.updateCartItemQuantity(cartItem.id, quantity);
};

const removeCartItem = async (userId, bookId) => {
  // 1. Find the item in the user's cart
  const cartItem = await cartRepository.findCartItemByUserId(userId, bookId);

  if (!cartItem) {
    throw new AppError("Cart item not found", 404);
  }

  // 2. Remove the item
  return cartRepository.deleteCartItem(cartItem.id);
};
const clearCart = async (userId) => {
  await cartRepository.deleteCartItemsByUserId(userId);
};

export { addItemToCart, getCart, updateCartItem, removeCartItem, clearCart };
