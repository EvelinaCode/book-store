import prisma from "../config/prisma.js";

// Find a user's cart
const findCartByUserId = async (userId) => {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          book: true,
        },
      },
    },
  });
};

// Create a new cart
const createCart = async (userId) => {
  return prisma.cart.create({
    data: { userId },
  });
};

// Find an item in a cart
const findCartItem = async (cartId, bookId) => {
  return prisma.cartItem.findUnique({
    where: {
      cartId_bookId: {
        cartId,
        bookId,
      },
    },
  });
};

// Add a new item to the cart
const createCartItem = async (cartId, bookId, quantity) => {
  return prisma.cartItem.create({
    data: {
      cartId,
      bookId,
      quantity,
    },
  });
};

// Update an existing cart item's quantity
const updateCartItemQuantity = async (itemId, quantity) => {
  return prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });
};

const findCartItemByUserId = async (userId, bookId) => {
  return prisma.cartItem.findFirst({
    where: {
      bookId,
      cart: {
        userId,
      },
    },
  });
};

const deleteCartItem = async (itemId) => {
  return prisma.cartItem.delete({
    where: { id: itemId },
  });
};
const deleteCartItemsByUserId = async (userId) => {
  return prisma.cartItem.deleteMany({
    where: {
      cart: { userId },
    },
  });
};

export {
  findCartByUserId,
  createCart,
  findCartItem,
  findCartItemByUserId,
  createCartItem,
  updateCartItemQuantity,
  deleteCartItem,
  deleteCartItemsByUserId,
};
