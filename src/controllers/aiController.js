import { getRecommendations } from "../services/aiService.js";

export const recommendBooks = async (req, res) => {
  const { message } = req.body;

  const result = await getRecommendations(message);

  res.status(200).json(result);
};
