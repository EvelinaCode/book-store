import { addItemToCart as addItemToCartService } from "../services/cartService.js";

const addItemToCart = async (req, res) => {
  const userId = req.user.id;
  const { bookId, quantity } = req.body;

  const cartItem = await addItemToCartService(userId, bookId, quantity);

  res.status(201).json(cartItem);
};

export { addItemToCart };
