import request, { API_URL } from "~/api/_request";
import { AuditorProfile } from "~/src/types/models";

export const useGetAuditorProfile = request({
  method: "GET",
  url: `${API_URL}/api/auditor/profile`,
  returnData: (data: AuditorProfile) => data,
});