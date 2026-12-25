
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/v1",
});

interface AIResponse {
  success: boolean;
  answer: string;
}

export const sendMessage = async (
  message: string
): Promise<AIResponse> => {
  const response = await api.post<AIResponse>(
    "/ai/chat",
    { message }
  );
 
  return response.data;
};
