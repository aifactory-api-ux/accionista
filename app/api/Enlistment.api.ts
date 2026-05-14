import request, { API_URL } from "./_request";

export const useGetUserEnlistments = request({
  method: "GET",
  url: `${API_URL}/users/get-users-enlistments`,
});

export const useGetAllUserEnlistments = request({
  method: "GET",
  url: `${API_URL}/users/get-users-enlistments`,
});

export const useGetSLUserEnlistments = request({
  method: "GET",
  url: `${API_URL}/users/sl-get-enlistment`,
});

export const useGetEnlistment = request({
  method: "GET",
  url: `${API_URL}/users/get-enlistment`,
});

export const useUpdateEnlistmentState = request({
  method: "POST",
  url: `${API_URL}/users/update-status-enlistment`,
});
