export const sendResponse = (res, params) => {

  if (!res || typeof res.status !== "function" || typeof res.json !== "function") {
    throw new Error("Invalid res params. it must be of type function");
  }

  const { message = "", status, data = null, success = "true" } = params;

  if (!status) {
    throw new Error("Missing status code");
  }

  if (status < 100 || status > 599) {
    throw new Error("Invalid status code. it must be in range of 100 to 599");
  }

  return res.status(status).json({ message, success, data });
};
