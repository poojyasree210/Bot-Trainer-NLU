import axios from "axios";

export const getWorkspaces = async () => {
  const res = await axios.get("/admin/workspaces");
  return res.data;
};

export const deleteWorkspace = async (workspaceId: string) => {
  const res = await axios.delete(`/admin/workspace/${workspaceId}`);
  return res.data;
};

export const downloadModel = async (workspaceId: string) => {
  const res = await axios.get(`/admin/workspace/${workspaceId}/model/download`, {
    responseType: "blob",
  });
  return res.data;
};
