const chalk = require("chalk");

const handleError = (res, status, message) => {
  // בדיקת null safety
  if (!res) {
    console.error("No response object provided to handleError");
    return;
  }

  // אם קיבלנו אובייקט error במקום status
  if (typeof status === 'object' && status !== null) {
    const error = status;
    return res.status(error.status || 500).json({
      error: error.message || 'Internal server error'
    });
  }

  // אם קיבלנו status ו-message
  return res.status(status || 500).json({
    error: message || 'Internal server error'
  });
};
const handleBadRequest = async (validation, error) => {
  const status = error.status || 400;
  let errorMassage = `${validation}: ${error.message} ${status}`;
  error.message = errorMassage;
  return Promise.reject(error);
}

const handleJoiError = async ({ error }) => {
  const joiError = new Error(error.details[0].message);
  return handleBadRequest("Joi validation error", joiError);
}

module.exports = {
  handleError,
  handleJoiError,
  handleBadRequest
}