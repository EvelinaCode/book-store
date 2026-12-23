import {
  addItemToCart as addItemToCartService,
  getCart as getCartService,
  updateCartItem as updateCartItemService,
} from "../services/cartService.js";

const addItemToCart = async (req, res) => {
  const userId = req.user.id;
  const { bookId, quantity } = req.body;

  const cartItem = await addItemToCartService(userId, bookId, quantity);

  res.status(201).json(cartItem);
};

const getCart = async (req, res) => {
  const userId = req.user.id;

  const cart = await getCartService(userId);

  res.status(200).json(cart);
};
const updateCartItem = async (req, res) => {
  const userId = req.user.id;
  const bookId = Number(req.params.bookId);
  const { quantity } = req.body;

  const cartItem = await updateCartItemService(userId, bookId, quantity);

  res.status(200).json(cartItem);
};
export { addItemToCart, getCart, updateCartItem };
