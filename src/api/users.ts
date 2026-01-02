import axios from "axios";

export const getUsers = async () => {
  const res = await axios.get("/admin/users"); // your FastAPI admin endpoint
  return res.data;
};

export const deleteUser = async (userId: string) => {
  const res = await axios.delete(`/admin/users/${userId}`);
  return res.data;
};
